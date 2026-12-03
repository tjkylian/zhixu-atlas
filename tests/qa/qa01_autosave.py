"""QA-01 P0 复现脚本：单标签页快速标题/正文输入 + 刷新持久化。

只验证真实持久化结果，不依赖提示文案。
"""
import sys
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:5180/"
ROUNDS = 50

READ_NOTES = """() => new Promise((resolve, reject) => {
  const req = indexedDB.open('zhixu-atlas')
  req.onerror = () => reject(req.error)
  req.onsuccess = () => {
    const db = req.result
    const tx = db.transaction('notes', 'readonly')
    const all = tx.objectStore('notes').getAll()
    all.onsuccess = () => { db.close(); resolve(all.result.map((n) => ({ id: n.id, title: n.title, text: n.text }))) }
    all.onerror = () => reject(all.error)
  }
})"""


def run() -> int:
    failures = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(URL, wait_until="networkidle")
        page.locator('main button[aria-label="随手记"]').click()
        title = page.locator('input[aria-label="笔记标题"]')
        title.wait_for(timeout=15000)
        editor = page.locator(".tiptap")

        for index in range(ROUNDS):
            title.fill(f"race-{index}")
            title.press("Tab")
            editor.click()
            page.keyboard.press("Control+A")
            page.keyboard.insert_text(f"body-{index}")
            page.wait_for_timeout(110)

        page.wait_for_timeout(2200)
        body_text = page.locator("body").inner_text()
        if "另一个标签页" in body_text or "冲突" in body_text:
            failures.append("单标签页出现冲突提示")

        notes = page.evaluate(READ_NOTES)
        target = next((n for n in notes if n.get("title", "").startswith("race-")), None)
        if not target:
            failures.append("未找到新建笔记")
        elif f"body-{ROUNDS - 1}" not in (target.get("text") or ""):
            failures.append(f"落库正文不是最后一次输入：{target.get('text')!r}")

        page.reload(wait_until="networkidle")
        page.wait_for_timeout(800)
        notes = page.evaluate(READ_NOTES)
        target = next((n for n in notes if n.get("title", "").startswith("race-")), None)
        if not target or f"body-{ROUNDS - 1}" not in (target.get("text") or ""):
            failures.append("刷新后正文丢失")
        if errors:
            failures.append(f"页面异常：{errors[:2]}")
        context.close()
        browser.close()

    if failures:
        print("FAIL")
        for item in failures:
            print("-", item)
        return 1
    print(f"PASS {ROUNDS} 轮快速标题/正文输入，无假冲突，刷新后正文完整")
    return 0


if __name__ == "__main__":
    sys.exit(run())
