"""QA-01 B：正文尚在自动保存窗口内时导出，再在独立上下文恢复并比对正文。"""
import json
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:5180/"
BODY = "backup-body-QA01-需要完整恢复"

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
    tmp = Path(tempfile.mkdtemp(prefix="qa01-backup-"))
    export_path = tmp / "qa01-backup.json"
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()
        page.goto(URL, wait_until="networkidle")
        page.locator('main button[aria-label="随手记"]').click()
        title = page.locator('input[aria-label="笔记标题"]')
        title.wait_for(timeout=15000)
        title.fill("qa01-backup")
        title.press("Tab")
        page.locator(".tiptap").click()
        page.keyboard.insert_text(BODY)
        # 立即导出：此时正文很可能还在 debounce 窗口内
        page.locator('aside button[aria-label="数据备份"]').click()
        page.get_by_role("dialog", name="数据备份").wait_for(timeout=5000)
        with page.expect_download(timeout=20000) as info:
            page.get_by_role("button", name="导出备份文件").click()
        info.value.save_as(str(export_path))
        page.wait_for_timeout(300)
        context.close()

        exported = json.loads(export_path.read_text(encoding="utf-8"))
        note_texts = [n.get("text", "") for n in exported["data"].get("notes", [])]
        draft_texts = [d.get("text", "") for d in exported["data"].get("drafts", [])]
        if not any(BODY in text for text in note_texts + draft_texts):
            failures.append("备份文件中没有最新正文（notes 与 drafts 均缺失）")

        fresh = browser.new_context(viewport={"width": 1440, "height": 900})
        fpage = fresh.new_page()
        fpage.goto(URL, wait_until="domcontentloaded")
        fpage.locator('main button[aria-label="随手记"]').wait_for(timeout=15000)
        fpage.locator('aside button[aria-label="数据备份"]').click()
        fpage.get_by_role("dialog", name="数据备份").wait_for(timeout=5000)
        fpage.locator('input[aria-label="备份文件"]').set_input_files(str(export_path))
        fpage.get_by_role("button", name="确认恢复").click()
        fpage.get_by_text("恢复完成", exact=False).wait_for(timeout=15000)
        fpage.wait_for_timeout(600)
        restored = fpage.evaluate(READ_NOTES)
        matched = [n for n in restored if "qa01-backup" in (n.get("title") or "")]
        if not matched:
            failures.append("独立上下文恢复后找不到该笔记")
        elif not any(BODY in (n.get("text") or "") for n in matched):
            failures.append(f"恢复后正文缺失：{[n.get('text') for n in matched][:2]}")
        fresh.close()
        browser.close()

    if failures:
        print("FAIL")
        for item in failures:
            print("-", item)
        return 1
    print("PASS 自动保存窗口内导出，备份包含最新正文；独立上下文恢复后正文一致")
    return 0


if __name__ == "__main__":
    sys.exit(run())
