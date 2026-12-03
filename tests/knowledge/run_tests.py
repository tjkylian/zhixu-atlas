#!/usr/bin/env python3
"""知序 ATLAS｜长文概念识别与性能自动化验收。

运行前提：dev server 已在 http://127.0.0.1:5180 运行。
脚本使用独立的浏览器上下文（独立 IndexedDB），不会影响用户现有笔记。
结果写入 tests/knowledge/report.json，并打印摘要。
"""

import json
import re
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
TEST_DIR = ROOT / "tests" / "knowledge"
EXPECT_PATH = TEST_DIR / "expectations.json"
MD_PATH = TEST_DIR / "long-note.md"
REPORT_PATH = TEST_DIR / "report.json"
APP_URL = "http://127.0.0.1:5180"

results = []
timings = {}
details = {}


def add(cid, category, title, expected, actual, ok, note=""):
    results.append(
        {
            "id": cid,
            "category": category,
            "title": title,
            "expected": expected,
            "actual": actual,
            "pass": bool(ok),
            "note": note,
        }
    )
    flag = "PASS" if ok else "FAIL"
    print(f"[{flag}] {cid} {title}")
    if not ok:
        print(f"        expected={expected!r} actual={actual!r}")


def esc(text: str) -> str:
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def parse_note(md_text: str):
    blocks = []
    html_parts = []
    in_code = False
    code_lines = []
    list_type = None

    def flush_code():
        nonlocal code_lines
        if code_lines:
            blocks.append("\n".join(code_lines))
            html_parts.append("<p>" + "<br>".join(esc(x) for x in code_lines) + "</p>")
            code_lines = []

    def flush_list():
        nonlocal list_type
        if list_type:
            html_parts.append(f"</{list_type}>")
            list_type = None

    for raw in md_text.splitlines():
        line = raw.rstrip()
        if line.startswith("```"):
            flush_list()
            flush_code()
            in_code = not in_code
            continue
        if in_code:
            if line.strip():
                code_lines.append(line.strip())
            continue
        s = line.strip()
        if not s:
            flush_list()
            continue
        if s.startswith("## "):
            flush_list()
            blocks.append(s[3:].strip())
            html_parts.append(f"<h2>{esc(s[3:].strip())}</h2>")
        elif s.startswith("# "):
            flush_list()
            blocks.append(s[2:].strip())
            html_parts.append(f"<h1>{esc(s[2:].strip())}</h1>")
        elif s.startswith(">"):
            flush_list()
            t = s.lstrip(">").strip()
            blocks.append(t)
            html_parts.append(f"<blockquote><p>{esc(t)}</p></blockquote>")
        elif re.match(r"^[-*]\s+", s):
            if list_type != "ul":
                flush_list()
                html_parts.append("<ul>")
                list_type = "ul"
            t = re.sub(r"^[-*]\s+", "", s)
            blocks.append(t)
            html_parts.append(f"<li><p>{esc(t)}</p></li>")
        elif re.match(r"^\d+\.\s+", s):
            if list_type != "ol":
                flush_list()
                html_parts.append("<ol>")
                list_type = "ol"
            t = re.sub(r"^\d+\.\s+", "", s)
            blocks.append(t)
            html_parts.append(f"<li><p>{esc(t)}</p></li>")
        else:
            flush_list()
            blocks.append(s)
            html_parts.append(f"<p>{esc(s)}</p>")
    flush_list()
    flush_code()
    return blocks, "".join(html_parts), "\n".join(blocks)


JS_DB_GET_ALL = """(store) => new Promise((resolve, reject) => {
  const req = indexedDB.open('zhixu-atlas')
  req.onsuccess = () => {
    const db = req.result
    const tx = db.transaction(store, 'readonly')
    const r = tx.objectStore(store).getAll()
    r.onsuccess = () => { db.close(); resolve(r.result) }
    r.onerror = () => reject(r.error)
  }
  req.onerror = () => reject(req.error)
})"""

JS_DB_PUT_MANY = """([store, rows]) => new Promise((resolve, reject) => {
  const req = indexedDB.open('zhixu-atlas')
  req.onsuccess = () => {
    const db = req.result
    const tx = db.transaction(store, 'readwrite')
    rows.forEach((row) => tx.objectStore(store).put(row))
    tx.oncomplete = () => { db.close(); resolve(true) }
    tx.onerror = () => reject(tx.error)
  }
  req.onerror = () => reject(req.error)
})"""


def mark_ids(page):
    return page.evaluate(
        """() => {
          const out = {}
          document.querySelectorAll('.tiptap .concept-hit').forEach((el) => {
            const id = el.getAttribute('data-concept-id') || '?'
            out[id] = (out[id] || 0) + 1
          })
          return out
        }"""
    )


def mark_count(page):
    return page.evaluate("() => document.querySelectorAll('.tiptap .concept-hit').length")


def mark_texts(page):
    return page.evaluate(
        "() => Array.from(document.querySelectorAll('.tiptap .concept-hit')).map((el) => el.innerText)"
    )


def by_name(ids, id2name):
    out = {}
    for cid, count in ids.items():
        out[id2name.get(cid, cid)] = count
    return out


def block_marks(page, keyword):
    return page.evaluate(
        """(keyword) => {
          const els = Array.from(document.querySelectorAll('.tiptap p, .tiptap h1, .tiptap h2, .tiptap h3'))
          const el = els.find((item) => (item.innerText || '').includes(keyword))
          if (!el) return null
          const out = {}
          el.querySelectorAll('.concept-hit').forEach((hit) => {
            const name = hit.innerText
            out[name] = (out[name] || 0) + 1
          })
          return out
        }""",
        keyword,
    )


def paste_html(page, html, plain):
    page.locator(".tiptap").click()
    page.evaluate(
        """([html, plain]) => {
          const dt = new DataTransfer()
          dt.setData('text/html', html)
          dt.setData('text/plain', plain)
          const el = document.querySelector('.tiptap')
          el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }))
        }""",
        [html, plain],
    )


def wait_saved(page, timeout=8000):
    page.wait_for_function(
        """() => Array.from(document.querySelectorAll('span'))
          .some((el) => (el.textContent || '').trim() === '已保存')""",
        timeout=timeout,
    )


def select_course(page, course_name):
    # 课程名也可能出现在编辑器标题区，点击时限定在侧栏内，避免歧义
    sidebar = page.locator('aside[aria-label="课程与笔记侧栏"]')
    sidebar.get_by_text(course_name, exact=True).first.click()
    page.get_by_label("笔记标题").wait_for(timeout=8000)


def wait_note_title(page, title, timeout=10000):
    page.wait_for_function(
        """(t) => {
          const el = document.querySelector('input[aria-label="笔记标题"]')
          return !!el && el.value === t
        }""",
        arg=title,
        timeout=timeout,
    )


def install_observers(page):
    page.evaluate(
        """() => {
          window.__longTasks = []
          try {
            window.__ltObserver = new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) window.__longTasks.push(Math.round(entry.duration))
            })
            window.__ltObserver.observe({ entryTypes: ['longtask'] })
          } catch (error) { window.__ltObserver = null }
          window.__pmMut = { childList: 0, added: 0, removed: 0 }
          const root = document.querySelector('.tiptap')
          window.__pmObserver = new MutationObserver((muts) => {
            for (const m of muts) {
              if (m.type !== 'childList') continue
              window.__pmMut.childList += 1
              for (const n of m.addedNodes) if (n.nodeType === 1) window.__pmMut.added += 1
              for (const n of m.removedNodes) if (n.nodeType === 1) window.__pmMut.removed += 1
            }
          })
          if (root) window.__pmObserver.observe(root, { childList: true, subtree: true })
        }"""
    )


def read_observers(page):
    data = page.evaluate(
        """() => {
          if (window.__pmObserver) window.__pmObserver.disconnect()
          if (window.__ltObserver) window.__ltObserver.disconnect()
          return { longTasks: window.__longTasks || [], mutations: window.__pmMut || {} }
        }"""
    )
    return data


def main():
    if not MD_PATH.exists():
        raise SystemExit(f"缺少测试资料：{MD_PATH}")
    expect = json.loads(EXPECT_PATH.read_text(encoding="utf-8"))
    md_text = MD_PATH.read_text(encoding="utf-8")
    blocks, html, plain = parse_note(md_text)

    expected_counts = {item["name"]: item["expectedMarks"] for item in expect["concepts"]}
    total_expected = sum(expected_counts.values())
    title = expect["noteTitle"]

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()
        page.goto(APP_URL, wait_until="domcontentloaded")
        # 当前版本默认进入首页，先通过「随手记」进入编辑器
        page.get_by_role("button", name="随手记").click()
        page.locator(".tiptap").wait_for(timeout=15000)

        details["environment"] = {
            "appUrl": APP_URL,
            "browser": browser.version,
            "viewport": "1440x900",
            "headless": True,
            "userAgent": page.evaluate("() => navigator.userAgent"),
        }

        # 1. 新建测试课程与笔记
        page.get_by_role("button", name="新建课程").click()
        page.get_by_label("新课程名称").fill("长文概念识别测试")
        page.get_by_label("新课程名称").press("Enter")
        # 课程写入后 liveQuery 刷新略有延迟，显式点击新课程，确保进入它的笔记
        page.locator('aside[aria-label="课程与笔记侧栏"]').get_by_text(
            "长文概念识别测试", exact=True
        ).wait_for(timeout=8000)
        select_course(page, "长文概念识别测试")
        page.get_by_label("笔记标题").fill(title)
        page.get_by_label("笔记标题").press("Tab")

        # 2. 粘贴长文（此时概念尚未写入）
        paste_html(page, html, plain)
        page.wait_for_function(
            "(n) => (document.querySelector('.tiptap')?.innerText || '').length > n",
            arg=1500,
            timeout=8000,
        )
        wait_saved(page)

        notes = page.evaluate(JS_DB_GET_ALL, "notes")
        test_note = next((n for n in notes if n.get("title") == title), None)
        if test_note is None:
            raise SystemExit("未找到测试笔记，粘贴可能失败")
        details["note"] = {"id": test_note["id"], "courseId": test_note["courseId"]}

        # 3. 通过 IndexedDB 写入概念清单（模拟既有概念库）
        now = int(time.time() * 1000)
        rows = []
        for index, item in enumerate(expect["concepts"]):
            rows.append(
                {
                    "id": f"test-cpt-{index + 1}",
                    "courseId": test_note["courseId"],
                    "name": item["name"],
                    "summary": "",
                    "noteIds": [test_note["id"]],
                    "createdAt": now + index,
                    "updatedAt": now + index,
                }
            )
        page.evaluate(JS_DB_PUT_MANY, ["concepts", rows])

        # 4. 刷新后测量冷加载识别（刷新后回到首页，需重新进入测试笔记）
        cold_start = time.perf_counter()
        page.reload(wait_until="domcontentloaded")
        select_course(page, "长文概念识别测试")
        wait_note_title(page, title)
        page.wait_for_function(
            "(n) => document.querySelectorAll('.tiptap .concept-hit').length >= n",
            arg=total_expected,
            timeout=15000,
        )
        timings["reloadAndOpenMs"] = round((time.perf_counter() - cold_start) * 1000)

        concepts_db = page.evaluate(JS_DB_GET_ALL, "concepts")
        id2name = {c["id"]: c["name"] for c in concepts_db}
        counts = by_name(mark_ids(page), id2name)

        details["marks"] = {
            "expected": expected_counts,
            "actual": counts,
            "totalExpected": total_expected,
            "totalActual": sum(counts.values()),
        }

        for name, expected_count in expected_counts.items():
            actual_count = counts.get(name, 0)
            add(
                f"A-{name}",
                "识别准确率",
                f"概念「{name}」标记数量",
                expected_count,
                actual_count,
                actual_count == expected_count,
            )

        add(
            "A-total",
            "识别准确率",
            "正文标记总数",
            total_expected,
            sum(counts.values()),
            sum(counts.values()) == total_expected,
        )

        actual_text = page.evaluate("() => document.querySelector('.tiptap')?.innerText || ''")
        add(
            "A-text",
            "正文完整性",
            "识别前后正文纯文本一致（忽略空白）",
            len(re.sub(r"\s+", "", plain)),
            len(re.sub(r"\s+", "", actual_text)),
            re.sub(r"\s+", "", plain) == re.sub(r"\s+", "", actual_text),
            "装饰不改写文档内容",
        )

        texts = mark_texts(page)
        bad = sorted({t for t in texts if t in set(expect["negativeTerms"])})
        add(
            "A-negative",
            "误报检查",
            "未收录术语不被标记",
            [],
            bad,
            len(bad) == 0,
        )

        for spot in expect["spotChecks"]:
            actual = block_marks(page, spot["contains"])
            add(
                f"A-spot-{spot['contains'][:6]}",
                "人工标注位置",
                f"段落「{spot['contains']}」标记",
                spot["expected"],
                actual,
                actual == spot["expected"],
                spot.get("note", ""),
            )

        add(
            "A-boundary",
            "相似术语",
            "长名称优先与英文边界（极限 22 / 函数极限 4 / learn 0 / AI 4）",
            "极限22,函数极限4,learn0,AI4",
            f"极限{counts.get('极限', 0)},函数极限{counts.get('函数极限', 0)},learn{counts.get('learn', 0)},AI{counts.get('AI', 0)}",
            counts.get("极限") == 22
            and counts.get("函数极限") == 4
            and counts.get("learn", 0) == 0
            and counts.get("AI") == 4,
        )

        # 5. 点击标记查看概念详情
        page.locator(".concept-hit", has_text="函数极限").first.click()
        popover = page.locator('[role="dialog"][aria-label="概念速览"]')
        popover.wait_for(timeout=5000)
        popover_name = popover.locator("h2").inner_text()
        add(
            "B-click",
            "交互",
            "点击正文标记打开概念速览",
            "函数极限",
            popover_name,
            popover_name == "函数极限",
        )
        page.get_by_label("关闭概念速览").click()

        # 6. 大段粘贴（概念已存在）
        page.locator(".tiptap").click()
        page.keyboard.press("Control+a")
        page.keyboard.press("Delete")
        page.wait_for_function(
            "() => document.querySelectorAll('.tiptap .concept-hit').length === 0", timeout=5000
        )
        install_observers(page)
        paste_start = time.perf_counter()
        paste_html(page, html, plain)
        page.wait_for_function(
            "(n) => document.querySelectorAll('.tiptap .concept-hit').length >= n",
            arg=total_expected,
            timeout=10000,
        )
        timings["pasteToMarksMs"] = round((time.perf_counter() - paste_start) * 1000)
        page.wait_for_timeout(200)
        obs = read_observers(page)
        details["paste"] = {
            "longTasks": obs["longTasks"],
            "mutations": obs["mutations"],
            "ms": timings["pasteToMarksMs"],
        }
        counts2 = by_name(mark_ids(page), id2name)
        add(
            "C-paste",
            "大段粘贴",
            "清空后重新粘贴，标记数量恢复",
            total_expected,
            sum(counts2.values()),
            sum(counts2.values()) == total_expected,
        )
        add(
            "C-paste-per",
            "大段粘贴",
            "粘贴后各概念标记与预期一致",
            expected_counts,
            counts2,
            all(counts2.get(k, 0) == v for k, v in expected_counts.items()),
        )
        wait_saved(page)
        notes2 = page.evaluate(JS_DB_GET_ALL, "notes")
        saved_note = next((n for n in notes2 if n["id"] == test_note["id"]), None)
        add(
            "C-autosave",
            "自动保存",
            "大段粘贴后正文已自动保存",
            len(re.sub(r"\s+", "", plain)),
            len(re.sub(r"\s+", "", saved_note["text"]) if saved_note else 0),
            bool(saved_note) and re.sub(r"\s+", "", saved_note["text"]) == re.sub(r"\s+", "", plain),
        )

        # 7. 删除后标记更新、撤销与重做
        page.locator(".tiptap li").last.click()
        page.keyboard.press("End")
        page.keyboard.press("Shift+Home")
        page.keyboard.press("Delete")
        page.wait_for_timeout(500)
        after_delete = sum(by_name(mark_ids(page), id2name).values())
        add(
            "D-delete",
            "删除更新",
            "删除末尾文字后标记减少",
            f"<{total_expected}",
            after_delete,
            after_delete < total_expected,
        )
        # 单次删除理论上只需一次撤销；如浏览器把选择拆成多步，则最多重试 10 次
        for _ in range(10):
            if sum(by_name(mark_ids(page), id2name).values()) >= total_expected:
                break
            page.keyboard.press("Control+z")
            page.wait_for_timeout(300)
        after_undo = sum(by_name(mark_ids(page), id2name).values())
        add(
            "D-undo",
            "撤销",
            "撤销后标记恢复",
            total_expected,
            after_undo,
            after_undo == total_expected,
        )
        page.keyboard.press("Control+Shift+z")
        page.wait_for_timeout(400)
        after_redo = sum(by_name(mark_ids(page), id2name).values())
        add(
            "D-redo",
            "重做",
            "重做后标记再次减少",
            f"<{total_expected}",
            after_redo,
            after_redo < total_expected,
        )
        page.keyboard.press("Control+z")
        page.wait_for_timeout(600)
        after_undo2 = sum(by_name(mark_ids(page), id2name).values())
        add(
            "D-undo2",
            "撤销",
            "再次撤销后恢复完整标记",
            total_expected,
            after_undo2,
            after_undo2 == total_expected,
        )
        wait_saved(page)

        # 8. 刷新持久化与数据完整性
        reload_start = time.perf_counter()
        page.reload(wait_until="domcontentloaded")
        select_course(page, "长文概念识别测试")
        wait_note_title(page, title)
        page.wait_for_function(
            "(n) => document.querySelectorAll('.tiptap .concept-hit').length >= n",
            arg=total_expected,
            timeout=15000,
        )
        timings["reloadToMarksMs"] = round((time.perf_counter() - reload_start) * 1000)
        counts3 = by_name(mark_ids(page), id2name)
        add(
            "E-reload",
            "刷新",
            "刷新后正文与概念关联保留",
            total_expected,
            sum(counts3.values()),
            sum(counts3.values()) == total_expected,
        )
        concepts_db2 = page.evaluate(JS_DB_GET_ALL, "concepts")
        relations_db = page.evaluate(JS_DB_GET_ALL, "relations")
        names = [c["name"] for c in concepts_db2]
        add(
            "E-duplicate",
            "数据完整性",
            "重复粘贴不产生重复概念/关系",
            {"concepts": len(expect['concepts']), "relations": 0, "uniqueNames": len(expect['concepts'])},
            {"concepts": len(concepts_db2), "relations": len(relations_db), "uniqueNames": len(set(names))},
            len(concepts_db2) == len(expect["concepts"])
            and len(relations_db) == 0
            and len(set(names)) == len(names),
        )

        # 9. 候选新概念推荐
        page.locator('button[title="查看概念"]').last.click()
        panel = page.locator('aside[aria-label="概念面板"]')
        panel.wait_for(timeout=5000)
        section = panel.locator('section[aria-label="候选新概念"]')
        section.wait_for(timeout=5000)
        cand_rows = section.locator("div.flex.items-center.gap-2")
        cand_names = []
        cand_counts = []
        for i in range(cand_rows.count()):
            row = cand_rows.nth(i)
            cand_names.append(row.locator("span").nth(0).inner_text())
            label = row.locator("span").nth(1).inner_text()
            m = re.search(r"(\d+)", label)
            cand_counts.append(int(m.group(1)) if m else 0)
        details["candidates"] = {"names": cand_names, "counts": cand_counts}

        add(
            "F-candidates",
            "候选推荐",
            "候选区出现且不超过 5 条",
            "1..5",
            len(cand_names),
            1 <= len(cand_names) <= min(5, expect["candidateExpectations"]["maxCount"]),
        )
        add(
            "F-must",
            "候选推荐",
            "包含明确术语（机器学习、神经网络）",
            expect["candidateExpectations"]["mustInclude"],
            cand_names,
            all(name in cand_names for name in expect["candidateExpectations"]["mustInclude"]),
        )
        forbid = set(expect["candidateExpectations"]["forbid"])
        add(
            "F-forbid",
            "候选推荐",
            "不把通用高频词当概念",
            [],
            sorted(set(cand_names) & forbid),
            len(set(cand_names) & forbid) == 0,
        )
        add(
            "F-no-auto",
            "候选推荐",
            "点击前不创建任何概念",
            len(expect["concepts"]),
            len(concepts_db2),
            len(concepts_db2) == len(expect["concepts"]),
        )

        first_candidate = cand_names[0]
        panel.get_by_label(f"将「{first_candidate}」设为概念").click()
        page.get_by_text(f"已设为概念「{first_candidate}」").wait_for(timeout=5000)
        concepts_db3 = page.evaluate(JS_DB_GET_ALL, "concepts")
        add(
            "F-create",
            "候选推荐",
            "点击「设为概念」后只新增一条概念",
            len(expect["concepts"]) + 1,
            len(concepts_db3),
            len(concepts_db3) == len(expect["concepts"]) + 1,
        )
        page.wait_for_timeout(400)
        new_concept = next(c for c in concepts_db3 if c["name"] == first_candidate)
        new_count = mark_ids(page).get(new_concept["id"], 0)
        add(
            "F-mark-new",
            "候选推荐",
            "确认后正文立即出现该概念标记",
            f">0（原文出现 {cand_counts[0]} 次）",
            new_count,
            new_count > 0,
        )
        page.get_by_label("关闭概念面板").click()
        id2name[new_concept["id"]] = first_candidate
        baseline_marks = sum(by_name(mark_ids(page), id2name).values())
        details["afterCandidateTotalMarks"] = baseline_marks

        # 10. 输入流畅度：逐字输入并观测文档重建与长任务
        page.locator(".tiptap p, .tiptap li").last.click()
        page.keyboard.press("End")
        extra = "补充练习：极限与导数的关系需要反复推导，矩阵与向量帮助整理数据结构。"
        install_observers(page)
        type_start = time.perf_counter()
        page.keyboard.type(extra)
        type_ms = round((time.perf_counter() - type_start) * 1000)
        page.wait_for_timeout(500)
        obs_type = read_observers(page)
        timings["typeChars"] = len(extra)
        timings["typeTotalMs"] = type_ms
        timings["typePerCharMs"] = round(type_ms / max(1, len(extra)), 2)
        details["typing"] = {"longTasks": obs_type["longTasks"], "mutations": obs_type["mutations"]}
        after_type = sum(by_name(mark_ids(page), id2name).values())
        expected_after_type = baseline_marks + 4
        add(
            "G-type",
            "输入性能",
            f"输入 {len(extra)} 字后新增 4 个标记",
            expected_after_type,
            after_type,
            after_type == expected_after_type,
        )
        add(
            "G-dom",
            "输入性能",
            "输入时没有整篇重建（新增元素节点少）",
            "<20",
            obs_type["mutations"].get("added", 0),
            obs_type["mutations"].get("added", 0) < 20,
            "装饰采用映射更新，仅局部 DOM 变化",
        )
        add(
            "G-longtask",
            "输入性能",
            "逐字输入期间无超过 200ms 的长任务",
            "[]",
            obs_type["longTasks"],
            all(d < 200 for d in obs_type["longTasks"]),
        )
        typed_text_ok = page.evaluate(
            "() => (document.querySelector('.tiptap')?.innerText || '').includes('补充练习')"
        )
        add(
            "G-text",
            "输入性能",
            "输入内容确实写入正文",
            True,
            typed_text_ok,
            bool(typed_text_ok),
        )
        # 逐字输入可能被分组为多个历史步骤：反复撤销直到回到输入前
        for _ in range(80):
            if sum(by_name(mark_ids(page), id2name).values()) <= baseline_marks:
                break
            page.keyboard.press("Control+z")
            page.wait_for_timeout(120)
        page.wait_for_timeout(400)
        after_undo_type = sum(by_name(mark_ids(page), id2name).values())
        add(
            "G-undo",
            "撤销",
            "撤销输入后标记回到输入前（装饰不进入历史）",
            baseline_marks,
            after_undo_type,
            after_undo_type == baseline_marks,
        )
        wait_saved(page)

        details["timings"] = timings
        context.close()
        browser.close()

    passed = sum(1 for r in results if r["pass"])
    report = {
        "generatedAt": time.strftime("%Y-%m-%d %H:%M:%S"),
        "environment": details.get("environment", {}),
        "summary": {
            "total": len(results),
            "passed": passed,
            "failed": len(results) - passed,
        },
        "timings": timings,
        "details": {k: v for k, v in details.items() if k != "environment"},
        "results": results,
    }
    REPORT_PATH.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n通过 {passed}/{len(results)}，报告：{REPORT_PATH}")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
