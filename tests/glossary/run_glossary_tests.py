#!/usr/bin/env python3
"""知序 ATLAS｜自动概念识别与联网知识卡片回归测试。

运行前提：dev server 已在 http://127.0.0.1:5180 运行。
每个场景使用独立浏览器上下文（独立 IndexedDB / localStorage），
不会影响日常使用的数据。结果写入 tests/glossary/report.json。

覆盖：
- G-01 正文自动识别戴维南定理 / 勾股定理（含别名、普通词不误标）
- G-02 点击术语展示正确知识卡片（定义 / 公式 / 来源）
- G-03 插入笔记后正常保存，撤销可整体回退
- G-04 刷新后内容仍在，编辑器可继续输入
- G-05 本地无定义时联网查询中文维基百科
- G-06 查询成功写入 IndexedDB 缓存
- G-07 断网时已缓存概念仍可查看
- G-08 断网且无缓存时给出友好提示
- G-09 代码块内部不识别学科术语
"""

import json
import time
import urllib.parse
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
TEST_DIR = ROOT / "tests" / "glossary"
REPORT_PATH = TEST_DIR / "report.json"
APP_URL = "http://127.0.0.1:5180"

RESULTS = []
DETAILS = {}

JS_EDITOR = """() => {
  const el = document.querySelector('.tiptap')
  return el ? (el.innerText || '') : ''
}"""

JS_HITS = """() => Array.from(document.querySelectorAll('.glossary-hit'))
  .map((el) => ({ text: el.textContent || '', key: el.getAttribute('data-glossary-key') }))"""

JS_CODE_HITS = """() => Array.from(document.querySelectorAll('.tiptap pre .glossary-hit')).length"""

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
    r.onsuccess = () => { db.close(); resolve(r.result || []) }
    r.onerror = () => { db.close(); reject(r.error) }
  }
  req.onerror = () => reject(req.error)
})"""

JS_DB_PUT = """({ store, value }) => new Promise((resolve, reject) => {
  const req = indexedDB.open('zhixu-atlas')
  req.onsuccess = () => {
    const db = req.result
    const tx = db.transaction(store, 'readwrite')
    tx.objectStore(store).put(value)
    tx.oncomplete = () => { db.close(); resolve(true) }
    tx.onerror = () => { db.close(); reject(tx.error) }
  }
  req.onerror = () => reject(req.error)
})"""


def add(cid, category, title, expected, actual, ok, note=""):
    RESULTS.append(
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
    print(f"[{'PASS' if ok else 'FAIL'}] {cid} {title}")


def wait_home(page, timeout=15000):
    page.locator('main button[aria-label="随手记"]').wait_for(timeout=timeout)


def open_quick_note(page):
    wait_home(page)
    page.locator('main button[aria-label="随手记"]').click()
    page.locator('input[aria-label="笔记标题"]').wait_for(timeout=10000)
    page.wait_for_timeout(400)


def set_title(page, title):
    field = page.locator('input[aria-label="笔记标题"]')
    field.fill(title)
    page.locator('.tiptap').click()
    page.wait_for_timeout(800)


def type_text(page, text):
    page.locator('.tiptap').click()
    page.wait_for_timeout(150)
    page.keyboard.type(text, delay=12)
    page.wait_for_timeout(400)


def editor_text(page):
    return page.evaluate(JS_EDITOR)


def hits(page):
    return page.evaluate(JS_HITS)


def wait_hit(page, text, timeout=8000):
    page.wait_for_function(
        """(t) => Array.from(document.querySelectorAll('.glossary-hit'))
          .some((el) => (el.textContent || '').includes(t))""",
        arg=text,
        timeout=timeout,
    )


def click_hit(page, text):
    page.locator('.glossary-hit').filter(has_text=text).first.click()
    page.locator('[data-testid="glossary-card"]').wait_for(timeout=5000)
    page.wait_for_timeout(300)


def card_text(page):
    return page.locator('[data-testid="glossary-card"]').inner_text()


def wait_saved(page, timeout=12000):
    page.wait_for_function(
        """() => Array.from(document.querySelectorAll('span'))
          .some((el) => (el.textContent || '').trim() === '已保存')""",
        timeout=timeout,
    )


def db_rows(page, store):
    return page.evaluate(JS_DB_GET_ALL, store)


def open_recent_note(page, title, timeout=15000):
    page.locator('main section[aria-label="最近的笔记"]').get_by_text(
        title, exact=True
    ).first.click()
    page.wait_for_function(
        """(t) => document.querySelector('input[aria-label="笔记标题"]')?.value === t""",
        arg=title,
        timeout=timeout,
    )
    page.wait_for_timeout(1100)


def note_by_title(page, title):
    return next((n for n in db_rows(page, "notes") if n.get("title") == title), None)


def wait_note_contains(page, title, needle, timeout=12000):
    deadline = time.time() + timeout / 1000
    while time.time() < deadline:
        note = note_by_title(page, title)
        if note and needle in (note.get("text") or ""):
            return True
        page.wait_for_timeout(200)
    return False


def wait_card_definition(page, timeout=25000):
    """等待卡片进入可展示状态：拿到定义，或出现友好错误。"""
    page.wait_for_function(
        """() => {
          const card = document.querySelector('[data-testid="glossary-card"]')
          if (!card) return false
          const def = card.querySelector('[data-testid="glossary-definition"]')
          if (def && (def.textContent || '').trim().length > 10) return true
          const text = card.innerText || ''
          return text.includes('无法连接公开百科')
            || text.includes('查询超时')
            || text.includes('没有找到')
            || text.includes('暂时不可用')
        }""",
        timeout=timeout,
    )


def new_page(browser, block_wiki=False):
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    if block_wiki:
        context.route("**/*wikipedia.org/**", lambda route: route.abort())
    page = context.new_page()
    page.goto(APP_URL, wait_until="domcontentloaded")
    wait_home(page)
    page.wait_for_timeout(700)
    return context, page


def import_note(page, content, expected_title, timeout=25000):
    page.locator('aside[aria-label="课程与笔记侧栏"]').get_by_role(
        "button", name="首页"
    ).click()
    wait_home(page)
    page.locator('main button[aria-label="导入并整理"]').click()
    dialog = page.get_by_role("dialog", name="导入并整理")
    dialog.wait_for(timeout=5000)
    dialog.get_by_label("粘贴笔记内容").fill(content)
    dialog.get_by_role("button", name="开始整理").click()
    dialog.wait_for(state="detached", timeout=timeout)
    page.wait_for_function(
        """(t) => document.querySelector('input[aria-label="笔记标题"]')?.value === t""",
        arg=expected_title,
        timeout=timeout,
    )
    page.wait_for_timeout(1600)


def run_main_flow(browser):
    context, page = new_page(browser)
    try:
        open_quick_note(page)
        set_title(page, "术语识别测试")
        type_text(page, "本节课复习戴维南定理与勾股定理，并讨论诺顿定理。")
        page.wait_for_timeout(400)

        found = hits(page)
        by_text = {item["text"]: item["key"] for item in found}
        add(
            "G-01a",
            "自动识别",
            "识别戴维南定理",
            "出现 data-glossary-key=thevenin-theorem 的标记",
            str(by_text.get("戴维南定理")),
            by_text.get("戴维南定理") == "thevenin-theorem",
        )
        add(
            "G-01b",
            "自动识别",
            "识别勾股定理",
            "出现 data-glossary-key=pythagorean-theorem 的标记",
            str(by_text.get("勾股定理")),
            by_text.get("勾股定理") == "pythagorean-theorem",
        )

        type_text(page, "我们的学习计划保持不变。")
        page.wait_for_timeout(400)
        plain_words = {"我们", "学习", "计划", "不变"}
        ordinary = [item for item in hits(page) if item["text"] in plain_words]
        add(
            "G-01c",
            "自动识别",
            "普通词语不被标记",
            "普通词命中数为 0",
            f"{len(ordinary)} 个：{ordinary}",
            len(ordinary) == 0,
        )

        click_hit(page, "戴维南定理")
        text = card_text(page)
        title_ok = page.locator('[data-testid="glossary-title"]').inner_text().strip() == "戴维南定理"
        definition = page.locator('[data-testid="glossary-definition"]').inner_text().strip()
        add(
            "G-02a",
            "知识卡片",
            "卡片标题正确",
            "戴维南定理",
            page.locator('[data-testid="glossary-title"]').inner_text(),
            title_ok,
        )
        add(
            "G-02b",
            "知识卡片",
            "展示简明定义",
            "包含「等效为一个理想电压源」",
            definition[:60],
            "等效为一个理想电压源" in definition,
        )
        katex = page.locator('[data-testid="glossary-card"] .katex').first
        annotation = (
            katex.locator("annotation").first.text_content() or ""
            if katex.count()
            else ""
        )
        add(
            "G-02c",
            "知识卡片",
            "展示核心公式",
            "KaTeX 公式包含 R_eq 与 U_oc",
            annotation[:60],
            katex.count() > 0
            and "R_eq" in annotation
            and "U_oc" in annotation,
        )
        href = page.locator('[data-testid="glossary-card"] a').first.get_attribute("href") or ""
        add(
            "G-02d",
            "知识卡片",
            "保留来源链接",
            "指向 zh.wikipedia.org 的戴维南定理条目",
            href,
            "zh.wikipedia.org" in href
            and "戴维南定理" in urllib.parse.unquote(href),
        )

        page.locator('[data-testid="glossary-insert"]').click()
        page.locator('[data-testid="glossary-card"]').wait_for(
            state="detached", timeout=5000
        )
        page.wait_for_timeout(300)
        body = editor_text(page)
        add(
            "G-03a",
            "插入笔记",
            "点击后定义写入正文",
            "正文出现「戴维南定理：」与「来源：」",
            body[-120:],
            "戴维南定理：" in body and "来源：" in body,
        )
        add(
            "G-03b",
            "插入笔记",
            "未点击前不改动原文",
            "原句「本节课复习戴维南定理」仍在",
            "本节课复习戴维南定理" in body,
            "本节课复习戴维南定理" in body,
        )

        wait_saved(page)
        saved = wait_note_contains(page, "术语识别测试", "等效为一个理想电压源")
        add(
            "G-03c",
            "插入笔记",
            "插入内容正常保存",
            "IndexedDB 笔记正文包含插入的定义",
            "包含" if saved else "未包含",
            saved,
        )

        page.locator('.tiptap').click()
        page.keyboard.press("Control+z")
        page.wait_for_timeout(500)
        undone = editor_text(page)
        add(
            "G-03d",
            "插入笔记",
            "撤销可整体回退插入",
            "正文不再包含「来源：中文维基百科」",
            "已回退" if "来源：" not in undone else "仍存在",
            "来源：" not in undone,
        )

        page.keyboard.press("Control+Shift+z")
        page.wait_for_timeout(500)
        wait_saved(page)
        page.reload(wait_until="domcontentloaded")
        wait_home(page)
        page.wait_for_timeout(500)
        open_recent_note(page, "术语识别测试")
        page.wait_for_timeout(600)
        after = editor_text(page)
        add(
            "G-04a",
            "编辑器回归",
            "刷新后插入内容仍在",
            "正文包含插入的定义",
            "包含" if "等效为一个理想电压源" in after else "未包含",
            "等效为一个理想电压源" in after,
        )

        page.locator('.tiptap').click()
        page.keyboard.press("Control+End")
        page.keyboard.type("继续记录。", delay=12)
        page.wait_for_timeout(400)
        add(
            "G-04b",
            "编辑器回归",
            "刷新后仍可继续输入",
            "正文包含「继续记录。」",
            "包含" if "继续记录。" in editor_text(page) else "未包含",
            "继续记录。" in editor_text(page),
        )
    finally:
        context.close()


def run_online_lookup(browser):
    context, page = new_page(browser)
    try:
        open_quick_note(page)
        set_title(page, "联网查询测试")
        type_text(page, "变压器利用电磁感应改变交流电压。")
        wait_hit(page, "变压器")
        click_hit(page, "变压器")
        wait_card_definition(page)
        text = card_text(page)
        definition = ""
        locator = page.locator('[data-testid="glossary-definition"]')
        if locator.count() > 0:
            definition = locator.inner_text().strip()
        ok = len(definition) > 20 and "无法连接公开百科" not in text
        add(
            "G-05",
            "联网查询",
            "本地无定义时联网查询百科",
            "卡片出现来自公开百科的定义",
            (definition[:60] or text[:60]),
            ok,
        )
        href = ""
        if page.locator('[data-testid="glossary-card"] a').count() > 0:
            href = page.locator('[data-testid="glossary-card"] a').first.get_attribute("href") or ""
        add(
            "G-05b",
            "联网查询",
            "联网结果保留来源",
            "来源链接指向 zh.wikipedia.org",
            href,
            "zh.wikipedia.org" in href,
        )

        cached = [row for row in db_rows(page, "glossaryCache") if row.get("key") == "transformer"]
        add(
            "G-06",
            "缓存",
            "查询成功后写入 IndexedDB",
            "glossaryCache 中存在 transformer",
            f"{len(cached)} 条",
            len(cached) == 1 and len(cached[0].get("definition") or "") > 20,
        )
    finally:
        context.close()


def run_offline_cache(browser):
    context, page = new_page(browser, block_wiki=True)
    try:
        seeded = {
            "key": "fourier-series",
            "name": "傅里叶级数",
            "title": "傅里叶级数",
            "definition": "傅里叶级数把周期函数分解为一系列正弦、余弦函数的和，是频域分析的基础。",
            "sourceName": "中文维基百科",
            "sourceUrl": "https://zh.wikipedia.org/wiki/%E5%82%85%E9%87%8C%E5%8F%B6%E7%BA%A7%E6%95%B0",
            "fetchedAt": int(time.time() * 1000),
        }
        page.evaluate(JS_DB_PUT, {"store": "glossaryCache", "value": seeded})

        open_quick_note(page)
        set_title(page, "离线缓存测试")
        type_text(page, "傅里叶级数用于频域分析。")
        wait_hit(page, "傅里叶级数")
        click_hit(page, "傅里叶级数")
        wait_card_definition(page)
        text = card_text(page)
        add(
            "G-07a",
            "离线缓存",
            "断网时读取已缓存定义",
            "卡片展示缓存中的定义",
            text[:60],
            "周期函数分解" in text,
        )
        add(
            "G-07b",
            "离线缓存",
            "提示已缓存",
            "卡片包含「已缓存到本地」",
            "包含" if "已缓存到本地" in text else "未包含",
            "已缓存到本地" in text,
        )
        add(
            "G-07c",
            "离线缓存",
            "离线时直接读缓存、不发请求",
            "不出现联网错误提示",
            "无错误" if "无法连接公开百科" not in text else "出现错误",
            "无法连接公开百科" not in text,
        )
    finally:
        context.close()


def run_offline_failure(browser):
    context, page = new_page(browser, block_wiki=True)
    try:
        open_quick_note(page)
        set_title(page, "离线失败测试")
        type_text(page, "限位开关用于检测机械运动的位置。")
        wait_hit(page, "限位开关")
        click_hit(page, "限位开关")
        wait_card_definition(page)
        text = card_text(page)
        friendly = "无法连接公开百科" in text or "查询超时" in text
        add(
            "G-08a",
            "异常处理",
            "断网且无缓存时友好提示",
            "出现「无法连接公开百科」或「查询超时」",
            text[:80],
            friendly,
        )
        add(
            "G-08b",
            "异常处理",
            "失败时提供重试且禁用插入",
            "显示「重试查询」，插入按钮禁用",
            "重试" + ("有" if "重试查询" in text else "无"),
            "重试查询" in text
            and page.locator('[data-testid="glossary-insert"]').is_disabled(),
        )
    finally:
        context.close()


def run_code_exclusion(browser):
    context, page = new_page(browser)
    try:
        marker = "```"
        markdown = "\n".join(
            [
                "# 代码排除测试",
                "",
                "正常段落：勾股定理在直角三角形中成立。",
                "",
                marker + "text",
                "极限 导数 勾股定理",
                marker,
                "",
            ]
        )
        import_note(page, markdown, "代码排除测试")
        page.wait_for_timeout(600)
        code_hits = page.evaluate(JS_CODE_HITS)
        all_hits = hits(page)
        add(
            "G-09a",
            "识别范围",
            "代码块内部不标记术语",
            "pre 内 glossary-hit 数量为 0",
            f"{code_hits} 个",
            code_hits == 0,
        )
        add(
            "G-09b",
            "识别范围",
            "代码块外仍正常识别",
            "正文存在勾股定理标记",
            f"{len(all_hits)} 个命中",
            any(item["text"] == "勾股定理" for item in all_hits),
        )
    finally:
        context.close()


def main():
    TEST_DIR.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            run_main_flow(browser)
            run_online_lookup(browser)
            run_offline_cache(browser)
            run_offline_failure(browser)
            run_code_exclusion(browser)
        finally:
            browser.close()

    passed = sum(1 for item in RESULTS if item["pass"])
    report = {
        "app": APP_URL,
        "generatedAt": time.strftime("%Y-%m-%d %H:%M:%S"),
        "summary": {
            "total": len(RESULTS),
            "passed": passed,
            "failed": len(RESULTS) - passed,
        },
        "results": RESULTS,
    }
    REPORT_PATH.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n{passed}/{len(RESULTS)} passed -> {REPORT_PATH}")
    if passed != len(RESULTS):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
