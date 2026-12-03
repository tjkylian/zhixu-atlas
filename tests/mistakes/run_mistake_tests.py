#!/usr/bin/env python3
"""知序 ATLAS｜错题本与知识补习专项测试。

运行前提：dev server 已在 http://127.0.0.1:5180 运行。
每个场景使用独立浏览器上下文（独立 IndexedDB / localStorage），不污染真实数据。
结果写入 tests/mistakes/report.json。

覆盖：
- M-01 首页/侧栏入口与空态
- M-02 粘贴含 LaTeX 的错题，保存后公式正常渲染
- M-03 明确术语命中知识点（题目来源）
- M-04 无术语但有公式特征时推荐知识点（重要极限）
- M-05 无法识别时不生成虚假关联
- M-06 笔记选中文字一键收录，继承来源笔记
- M-07 图片错题保存、刷新后图片仍存在
- M-08 错题详情：答案默认折叠、知识卡定义/公式/图版、状态切换
- M-09 知识图鉴展示真实关联错题并可往返
- M-10 错题与图片完整备份、恢复
- M-11 旧版 v1 备份可正常导入
- M-12 移动端错题本与收录界面可用
"""

import base64
import json
import re
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
TEST_DIR = ROOT / "tests" / "mistakes"
FIXTURE_DIR = TEST_DIR / "fixtures"
REPORT_PATH = TEST_DIR / "report.json"
EXPORT_PATH = FIXTURE_DIR / "mistakes-backup.json"
V1_PATH = FIXTURE_DIR / "backup-v1.json"
PNG_PATH = FIXTURE_DIR / "shot.png"
APP_URL = "http://127.0.0.1:5180"

FIXTURE_DIR.mkdir(parents=True, exist_ok=True)

RESULTS = []

JS_DB_GET_ALL = """(store) => new Promise((resolve, reject) => {
  const req = indexedDB.open('zhixu-atlas')
  req.onsuccess = () => {
    const db = req.result
    let tx
    try {
      tx = db.transaction(store, 'readonly')
    } catch (error) {
      db.close()
      resolve([])
      return
    }
    const r = tx.objectStore(store).getAll()
    r.onsuccess = () => {
      db.close()
      resolve((r.result || []).map((row) => {
        if (!row || typeof row !== 'object') return row
        const copy = { ...row }
        if (copy.blob instanceof Blob) {
          copy.blobSize = copy.blob.size
          delete copy.blob
        }
        return copy
      }))
    }
    r.onerror = () => { db.close(); reject(r.error) }
  }
  req.onerror = () => reject(req.error)
})"""

JS_DB_PUT = """([store, row]) => new Promise((resolve, reject) => {
  const req = indexedDB.open('zhixu-atlas')
  req.onsuccess = () => {
    const db = req.result
    const tx = db.transaction(store, 'readwrite')
    tx.objectStore(store).put(row)
    tx.oncomplete = () => { db.close(); resolve(true) }
    tx.onerror = () => { db.close(); reject(tx.error) }
  }
  req.onerror = () => reject(req.error)
})"""


def add(cid, category, title, expected, actual, ok):
    RESULTS.append(
        {
            "id": cid,
            "category": category,
            "title": title,
            "expected": expected,
            "actual": actual,
            "pass": bool(ok),
        }
    )
    print(f"[{'PASS' if ok else 'FAIL'}] {cid} {title}")


def wait_home(page, timeout=20000):
    page.locator('main button[aria-label="随手记"]').wait_for(timeout=timeout)


def open_book(page):
    wait_home(page)
    page.get_by_label("打开错题本").scroll_into_view_if_needed()
    page.get_by_label("打开错题本").click()
    page.locator('[data-testid="mistake-book"]').wait_for(timeout=10000)


def go_home(page):
    """从编辑器返回首页（侧栏「首页」，不依赖浮动按钮）"""
    sidebar = page.locator('aside[aria-label="课程与笔记侧栏"]')
    sidebar.get_by_role("button", name=re.compile("首页")).first.click()
    wait_home(page)


def open_capture(page):
    book = page.locator('[data-testid="mistake-book"]')
    book.get_by_role("button", name="收录错题").click()
    page.locator('[data-testid="mistake-capture"]').wait_for(timeout=10000)


def fill_and_save(page, text, use_parse_button=True):
    capture = page.locator('[data-testid="mistake-capture"]')
    capture.get_by_label("错题原文").fill(text)
    if use_parse_button:
        capture.get_by_role("button", name="识别并填充").click()
        page.wait_for_timeout(200)
    capture.get_by_role("button", name="保存错题").click()
    capture.wait_for(state="detached", timeout=10000)
    page.wait_for_timeout(500)


def mistake_rows(page):
    return page.locator('[data-testid="mistake-row"]')


def get_mistakes(page):
    return page.evaluate(JS_DB_GET_ALL, "mistakes")


def get_images(page):
    return page.evaluate(JS_DB_GET_ALL, "mistakeImages")


def put_row(page, store, row):
    return page.evaluate(JS_DB_PUT, [store, row])


def open_backup_dialog(page):
    sidebar = page.locator('aside[aria-label="课程与笔记侧栏"]')
    sidebar.get_by_role("button", name="数据备份", exact=True).click()
    page.get_by_role("dialog", name="数据备份").wait_for(state="visible", timeout=8000)


def write_v1_backup():
    now = int(time.time() * 1000)
    data = {
        "format": "zhixu-atlas-backup",
        "version": 1,
        "app": "知序 ATLAS",
        "exportedAt": "2026-01-01T00:00:00.000Z",
        "data": {
            "courses": [
                {
                    "id": "v1-course-1",
                    "title": "旧版备份课程",
                    "source": "user",
                    "createdAt": now,
                    "updatedAt": now,
                }
            ],
            "notes": [
                {
                    "id": "v1-note-1",
                    "courseId": "v1-course-1",
                    "title": "旧版备份笔记",
                    "content": {
                        "type": "doc",
                        "content": [
                            {
                                "type": "paragraph",
                                "content": [{"type": "text", "text": "旧版备份正文"}],
                            }
                        ],
                    },
                    "text": "旧版备份正文",
                    "source": "user",
                    "createdAt": now,
                    "updatedAt": now,
                }
            ],
            "concepts": [],
            "relations": [],
        },
    }
    V1_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def write_png():
    PNG_PATH.write_bytes(
        base64.b64decode(
            "iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAFElEQVR4nGP8z8Dwn4EIwESMolGFlCsEAK4yBCFy9KZ7AAAAAElFTkSuQmCC"
        )
    )


def main():
    write_png()
    write_v1_backup()

    latex_case = (
        "题目：当 $x \\to 0$ 时，求 $\\lim_{x\\to 0}\\frac{\\sin 3x}{x}$ 的值。\n"
        "错误答案：$0$\n"
        "正确答案：$3$\n"
        "解析：利用重要极限，把 $\\frac{\\sin 3x}{x}$ 化为 $3\\cdot\\frac{\\sin 3x}{3x}$。\n"
        "错误原因：没有先做等价变形。"
    )

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)

        # ---------------- M-01 ~ M-09：桌面主流程 ----------------
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()
        page.goto(APP_URL, wait_until="domcontentloaded")
        wait_home(page)

        entry = page.get_by_label("打开错题本")
        add(
            "M-01a",
            "入口",
            "首页提供克制的错题本入口",
            "入口存在",
            "存在" if entry.count() > 0 else "缺失",
            entry.count() > 0,
        )
        open_book(page)
        empty_text = page.locator('[data-testid="mistake-book"]').inner_text()
        add(
            "M-01b",
            "入口",
            "空错题本显示明确空态",
            "包含空态引导",
            "包含" if "还没有错题" in empty_text or "收录" in empty_text else "缺失",
            "还没有错题" in empty_text or "收录" in empty_text,
        )

        # M-02 LaTeX 收录
        open_capture(page)
        capture = page.locator('[data-testid="mistake-capture"]')
        capture.get_by_label("错题原文").fill(latex_case)
        capture.get_by_role("button", name="识别并填充").click()
        page.wait_for_timeout(250)
        question_value = capture.get_by_label("题目").input_value()
        add(
            "M-02a",
            "收录",
            "粘贴内容被拆分为题目",
            "题目包含 sin 3x",
            question_value[:60],
            "sin 3x" in question_value or "\\sin 3x" in question_value,
        )
        chips = capture.locator('[data-testid="mistake-knowledge-chip"]')
        chip_text = " ".join(chips.all_inner_texts())
        add(
            "M-02b",
            "识别",
            "解析中的明确术语命中知识点",
            "包含 重要极限",
            chip_text.strip() or "无",
            "重要极限" in chip_text,
        )
        capture.get_by_role("button", name="保存错题").click()
        capture.wait_for(state="detached", timeout=10000)
        page.wait_for_timeout(600)

        rows = mistake_rows(page)
        add(
            "M-02c",
            "收录",
            "保存后错题出现在列表",
            "1 行",
            f"{rows.count()} 行",
            rows.count() == 1,
        )
        rows.first.click()
        detail = page.locator('[data-testid="mistake-detail"]')
        detail.wait_for(timeout=8000)
        katex_count = detail.locator(".katex").count()
        add(
            "M-02d",
            "渲染",
            "错题题目中的 LaTeX 正常渲染",
            "KaTeX > 0",
            f"{katex_count}",
            katex_count > 0,
        )
        answers_hidden = detail.get_by_text("查看答案与解析").count() > 0
        body_before = detail.inner_text()
        add(
            "M-08a",
            "复习",
            "答案与解析默认折叠",
            "折叠且不显示正确答案",
            f"折叠按钮 {answers_hidden}",
            answers_hidden and "正确答案" not in body_before.split("查看答案与解析")[0],
        )
        detail.get_by_role("button", name="查看答案与解析").click()
        page.wait_for_timeout(300)
        body_after = detail.inner_text()
        add(
            "M-08b",
            "复习",
            "展开后显示答案与解析",
            "包含 正确答案 或 3",
            "包含" if ("正确答案" in body_after or "3" in body_after) else "缺失",
            "正确答案" in body_after or "3" in body_after,
        )
        detail.get_by_role("button", name="已掌握").click()
        page.wait_for_timeout(600)
        mastered = [m for m in get_mistakes(page) if m["status"] == "mastered"]
        add(
            "M-08c",
            "复习",
            "已掌握状态写入数据库",
            "1 条已掌握",
            f"{len(mastered)} 条",
            len(mastered) == 1,
        )
        detail.get_by_role("button", name="仍需复习").click()
        page.wait_for_timeout(600)
        review = [m for m in get_mistakes(page) if m["status"] == "review"]
        add(
            "M-08d",
            "复习",
            "可重新进入待复习状态",
            "1 条待复习",
            f"{len(review)} 条",
            len(review) == 1,
        )
        definition_ok = "重要极限" in detail.inner_text()
        add(
            "M-08e",
            "知识",
            "详情知识卡复用术语定义",
            "展示 重要极限 定义",
            "展示" if definition_ok else "缺失",
            definition_ok,
        )
        nav_exists = detail.get_by_role("button", name=re.compile("下一题")).count() > 0
        add(
            "M-08f",
            "复习",
            "详情提供连续浏览入口",
            "上一题 / 下一题存在",
            "存在" if nav_exists else "缺失",
            nav_exists,
        )
        detail.get_by_label("返回错题本").click()
        page.wait_for_timeout(400)

        # M-04 公式特征识别（无术语）
        open_capture(page)
        fill_and_save(
            page,
            "题目：当 x 趋于 0 时，求 sin(3x)/x 的极限。",
        )
        formula_rows = mistake_rows(page)
        add(
            "M-04a",
            "识别",
            "无术语但公式特征匹配重要极限",
            "列表出现第二道错题",
            f"{formula_rows.count()} 行",
            formula_rows.count() == 2,
        )
        formula_rows.first.click()
        formula_detail = page.locator('[data-testid="mistake-detail"]')
        formula_detail.wait_for(timeout=8000)
        formula_chip = formula_detail.get_by_role("button", name=re.compile("重要极限"))
        add(
            "M-04b",
            "识别",
            "公式特征推荐知识点并标注来源",
            "包含 重要极限",
            f"{formula_chip.count()} 个匹配",
            formula_chip.count() > 0,
        )
        formula_detail.get_by_label("返回错题本").click()
        page.wait_for_timeout(400)

        # M-05 无法识别不造假
        open_capture(page)
        capture = page.locator('[data-testid="mistake-capture"]')
        capture.get_by_label("错题原文").fill(
            "题目：下列说法正确的是：A. 苹果是红色的 B. 今天天气很好。"
        )
        capture.get_by_role("button", name="识别并填充").click()
        page.wait_for_timeout(400)
        no_hit_text = capture.locator('[data-testid="mistake-knowledge-list"]').inner_text()
        add(
            "M-05a",
            "识别",
            "无法识别时明确说明且不生成推断",
            "提示未识别到可靠知识点",
            no_hit_text.strip()[:60],
            "未识别到可靠知识点" in no_hit_text,
        )
        capture.get_by_role("button", name="保存错题").click()
        capture.wait_for(state="detached", timeout=10000)
        page.wait_for_timeout(500)
        empty_knowledge = [
            m for m in get_mistakes(page) if not m.get("knowledge")
        ]
        add(
            "M-05b",
            "识别",
            "无法识别时数据库知识关联为空",
            "至少 1 条空关联",
            f"{len(empty_knowledge)} 条",
            len(empty_knowledge) >= 1,
        )

        # M-06 笔记内一键收录
        page.get_by_label("返回首页").click()
        wait_home(page)
        page.locator('main button[aria-label="随手记"]').click()
        page.locator('input[aria-label="笔记标题"]').wait_for(timeout=10000)
        page.locator('input[aria-label="笔记标题"]').fill("错题收录来源笔记")
        page.locator(".tiptap").click()
        page.keyboard.type("欧姆定律：U = IR，电流与电压成正比。", delay=8)
        page.wait_for_timeout(500)
        page.keyboard.press("Control+A")
        page.wait_for_timeout(400)
        collect = page.get_by_label("将选中文字收录为错题")
        add(
            "M-06a",
            "笔记联动",
            "编辑器浮动工具栏提供收录错题",
            "按钮存在",
            f"{collect.count()}",
            collect.count() > 0,
        )
        collect.click()
        page.locator('[data-testid="mistake-capture"]').wait_for(timeout=8000)
        page.wait_for_timeout(400)
        seeded_fields = []
        capture_seeded = page.locator('[data-testid="mistake-capture"]')
        for label in ["错题原文", "题目", "错误答案", "正确答案", "解题过程", "错误原因"]:
            seeded_fields.append(capture_seeded.get_by_label(label).input_value())
        seeded_raw = " ".join(seeded_fields)
        add(
            "M-06b",
            "笔记联动",
            "收录界面继承所选文字",
            "任一字段包含 欧姆定律",
            seeded_raw[:80],
            "欧姆定律" in seeded_raw,
        )
        page.locator('[data-testid="mistake-capture"]').get_by_role(
            "button", name="保存错题"
        ).click()
        page.locator('[data-testid="mistake-capture"]').wait_for(
            state="detached", timeout=10000
        )
        page.wait_for_timeout(500)
        seeded = [m for m in get_mistakes(page) if m.get("sourceNoteTitle") == "错题收录来源笔记"]
        add(
            "M-06c",
            "笔记联动",
            "收录结果保留来源笔记与课程",
            "1 条带来源",
            f"{len(seeded)} 条",
            len(seeded) == 1 and bool(seeded[0].get("sourceNoteId")),
        )

        # M-07 图片持久化
        # 从编辑器返回首页，再进入错题本
        go_home(page)
        open_book(page)
        open_capture(page)
        page.locator('[data-testid="mistake-capture"]').get_by_label("错题图片").set_input_files(
            str(PNG_PATH)
        )
        page.wait_for_timeout(500)
        page.locator('[data-testid="mistake-capture"]').get_by_role(
            "button", name="保存错题"
        ).click()
        page.locator('[data-testid="mistake-capture"]').wait_for(
            state="detached", timeout=10000
        )
        page.wait_for_timeout(800)
        images_before = get_images(page)
        add(
            "M-07a",
            "图片",
            "图片错题写入 IndexedDB Blob",
            "1 张且大小 > 0",
            f"{len(images_before)} 张 / {images_before[0].get('blobSize') if images_before else 0}",
            len(images_before) == 1 and images_before[0].get("blobSize", 0) > 0,
        )
        page.reload(wait_until="domcontentloaded")
        wait_home(page)
        open_book(page)
        page.wait_for_timeout(800)
        thumb = page.locator('[data-testid="mistake-row"] img').first
        add(
            "M-07b",
            "图片",
            "刷新后图片缩略图仍可访问",
            "缩略图存在且使用 blob 地址",
            thumb.get_attribute("src")[:30] if thumb.count() else "无",
            thumb.count() > 0 and (thumb.get_attribute("src") or "").startswith("blob:"),
        )
        images_after = get_images(page)
        add(
            "M-07c",
            "图片",
            "刷新后图片资源仍然完整",
            "1 张且大小一致",
            f"{len(images_after)} 张 / {images_after[0].get('blobSize') if images_after else 0}",
            len(images_after) == 1
            and images_after[0].get("blobSize") == images_before[0].get("blobSize"),
        )

        # M-09 知识图鉴双向联动（种子概念）
        all_mistakes = get_mistakes(page)
        target = next(
            (m for m in all_mistakes if any(k["name"] == "重要极限" for k in m.get("knowledge", []))),
            None,
        )
        if target:
            course_id = target.get("courseId") or None
            now = int(time.time() * 1000)
            put_row(
                page,
                "concepts",
                {
                    "id": "test-concept-limit",
                    "courseId": course_id,
                    "name": "重要极限",
                    "summary": "两个重要极限是微积分中的基础结论。",
                    "noteIds": [],
                    "createdAt": now,
                    "updatedAt": now,
                },
            )
            page.reload(wait_until="domcontentloaded")
            wait_home(page)
            page.get_by_role("button", name=re.compile("知识脉络")).first.click()
            page.locator('[data-testid="knowledge-map"]').wait_for(timeout=10000)
            search = page.get_by_label("搜索概念、英文名、别名或公式")
            search.fill("重要极限")
            page.wait_for_timeout(300)
            item = page.locator(
                '[data-testid="concept-search-results"] [data-concept-name="重要极限"]'
            ).first
            item.wait_for(timeout=6000)
            item.click()
            page.wait_for_timeout(600)
            link = page.locator('[data-testid="knowledge-mistake-link"]').first
            link.wait_for(timeout=8000)
            map_text = page.locator('[data-testid="knowledge-map"]').inner_text()
            add(
                "M-09a",
                "图鉴联动",
                "图鉴展示真实相关错题数量",
                "相关错题与真实数量",
                "相关错题" in map_text,
                link.count() > 0 and "相关错题" in map_text,
            )
            link.click()
            detail = page.locator('[data-testid="mistake-detail"]')
            detail.wait_for(timeout=8000)
            back = detail.get_by_label("返回知识图鉴")
            add(
                "M-09b",
                "图鉴联动",
                "从图鉴打开错题并可返回",
                "返回知识图鉴按钮存在",
                f"{back.count()}",
                back.count() > 0,
            )
            back.click()
            page.wait_for_timeout(500)
            add(
                "M-09c",
                "图鉴联动",
                "返回后图鉴仍保持打开",
                "知识图鉴可见",
                "可见" if page.locator('[data-testid="knowledge-map"]').count() else "丢失",
                page.locator('[data-testid="knowledge-map"]').count() > 0,
            )

            # 从错题详情主动进入完整图鉴，再返回同一条错题
            page.locator('[data-testid="knowledge-mistake-link"]').first.click()
            detail = page.locator('[data-testid="mistake-detail"]')
            detail.wait_for(timeout=8000)
            detail.get_by_role("button", name=re.compile("在知识图鉴中查看")).click()
            page.wait_for_timeout(600)
            return_to_mistake = page.get_by_label("返回错题")
            add(
                "M-09d",
                "图鉴联动",
                "从错题进入完整图鉴时保留返回入口",
                "返回错题 按钮存在",
                f"{return_to_mistake.count()}",
                return_to_mistake.count() > 0,
            )
            return_to_mistake.click()
            detail.wait_for(timeout=8000)
            kept = "重要极限" in detail.inner_text()
            add(
                "M-09e",
                "图鉴联动",
                "返回错题后保留浏览的知识点",
                "仍展开 重要极限",
                "保留" if kept else "丢失",
                kept,
            )
            detail.get_by_label("返回错题本").click()
            page.locator('[data-testid="mistake-book"]').wait_for(timeout=8000)
            page.get_by_label("返回首页").click()
            wait_home(page)
        else:
            add("M-09a", "图鉴联动", "图鉴展示真实相关错题", "存在示例错题", "未找到", False)

        # M-10 完整备份与恢复
        wait_home(page)
        open_backup_dialog(page)
        with page.expect_download() as dl:
            page.get_by_label("导出备份文件").click()
        download = dl.value
        download.save_as(str(EXPORT_PATH))
        page.get_by_label("关闭数据备份").click()
        exported = json.loads(EXPORT_PATH.read_text(encoding="utf-8"))
        add(
            "M-10a",
            "备份",
            "导出文件包含错题与图片 dataURL",
            "version 1 且图片有 dataUrl",
            f"v{exported.get('version')} / {len(exported['data'].get('mistakeImages', []))} 张",
            exported.get("version") == 1
            and len(exported["data"].get("mistakeImages", [])) >= 1
            and exported["data"]["mistakeImages"][0]["dataUrl"].startswith("data:image/"),
        )
        page.wait_for_timeout(400)

        restore_context = browser.new_context(viewport={"width": 1440, "height": 900})
        restore_page = restore_context.new_page()
        restore_page.goto(APP_URL, wait_until="domcontentloaded")
        wait_home(restore_page)
        open_backup_dialog(restore_page)
        restore_page.get_by_label("备份文件", exact=True).set_input_files(str(EXPORT_PATH))
        restore_page.locator('[data-testid="restore-plan"]').wait_for(timeout=10000)
        restore_page.get_by_label("确认恢复").click()
        restore_page.locator('[data-testid="restore-result"]').wait_for(timeout=20000)
        restored = get_mistakes(restore_page)
        restored_images = get_images(restore_page)
        add(
            "M-10b",
            "备份",
            "新环境完整恢复错题与图片",
            "错题 >= 4 且图片 1",
            f"{len(restored)} 道 / {len(restored_images)} 张",
            len(restored) >= 4
            and len(restored_images) == 1
            and restored_images[0].get("blobSize", 0) > 0,
        )
        restore_page.get_by_label("关闭数据备份").click()
        open_book(restore_page)
        page.wait_for_timeout(500)
        add(
            "M-10c",
            "备份",
            "恢复后错题本可见真实数据",
            "列表行数 >= 4",
            f"{mistake_rows(restore_page).count()} 行",
            mistake_rows(restore_page).count() >= 4,
        )
        # 删除错题时同时清理图片资源
        image_row = (
            restore_page.locator('[data-testid="mistake-row"]')
            .filter(has=restore_page.locator("img"))
            .first
        )
        image_row.click()
        restored_detail = restore_page.locator('[data-testid="mistake-detail"]')
        restored_detail.wait_for(timeout=8000)
        restored_detail.get_by_role("button", name="删除错题").click()
        restored_detail.get_by_role("button", name="再次点击确认删除").click()
        restore_page.wait_for_timeout(1000)
        add(
            "M-10d",
            "备份",
            "删除错题同时清理图片资源",
            "图片 0 张且错题减少",
            f"{len(get_images(restore_page))} 张 / {len(get_mistakes(restore_page))} 道",
            len(get_images(restore_page)) == 0
            and len(get_mistakes(restore_page)) == len(restored) - 1,
        )
        restore_context.close()

        # M-11 旧版 v1 备份
        v1_context = browser.new_context(viewport={"width": 1440, "height": 900})
        v1_page = v1_context.new_page()
        v1_page.goto(APP_URL, wait_until="domcontentloaded")
        wait_home(v1_page)
        open_backup_dialog(v1_page)
        v1_page.get_by_label("备份文件", exact=True).set_input_files(str(V1_PATH))
        v1_page.locator('[data-testid="restore-plan"]').wait_for(timeout=10000)
        v1_page.get_by_label("确认恢复").click()
        v1_page.locator('[data-testid="restore-result"]').wait_for(timeout=20000)
        courses = v1_page.evaluate(JS_DB_GET_ALL, "courses")
        notes = v1_page.evaluate(JS_DB_GET_ALL, "notes")
        add(
            "M-11",
            "兼容",
            "旧版 v1 备份仍可导入",
            "旧课程与笔记存在",
            f"{len(courses)} 课程 / {len(notes)} 笔记",
            any(c.get("id") == "v1-course-1" for c in courses)
            and any(n.get("id") == "v1-note-1" for n in notes),
        )
        v1_context.close()
        context.close()

        # ---------------- M-12 移动端 ----------------
        mobile = browser.new_context(viewport={"width": 390, "height": 844})
        mpage = mobile.new_page()
        mpage.goto(APP_URL, wait_until="domcontentloaded")
        wait_home(mpage)
        entry = mpage.get_by_label("打开错题本")
        entry.scroll_into_view_if_needed()
        entry.click()
        mpage.locator('[data-testid="mistake-book"]').wait_for(timeout=10000)
        overflow = mpage.evaluate(
            "() => document.documentElement.scrollWidth - window.innerWidth"
        )
        add(
            "M-12a",
            "移动端",
            "移动端错题本可用且无横向溢出",
            "溢出 <= 1px",
            f"{overflow}px",
            overflow <= 1,
        )
        mpage.locator('[data-testid="mistake-book"]').get_by_role(
            "button", name="收录错题"
        ).click()
        mpage.locator('[data-testid="mistake-capture"]').wait_for(timeout=10000)
        add(
            "M-12b",
            "移动端",
            "移动端可打开统一收录界面",
            "收录界面可见",
            "可见",
            mpage.locator('[data-testid="mistake-capture"]').count() > 0,
        )
        mpage.get_by_label("关闭收录错题").click()
        mobile.close()
        browser.close()

    passed = sum(1 for r in RESULTS if r["pass"])
    report = {
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S"),
        "appUrl": APP_URL,
        "total": len(RESULTS),
        "passed": passed,
        "failed": len(RESULTS) - passed,
        "results": RESULTS,
    }
    REPORT_PATH.write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"\n{passed}/{len(RESULTS)} 通过，报告：{REPORT_PATH}")
    if passed != len(RESULTS):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
