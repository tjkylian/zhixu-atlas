"""双标签冲突专项：验证冲突检测、两侧副本保留、两种处理路径（生产构建）。

只读/独立浏览器上下文，不触碰用户真实数据。
"""
import os
import re
import sys

from playwright.sync_api import sync_playwright

URL = os.environ.get("ATLAS_URL", "http://127.0.0.1:5180/")
TITLE = "双标签冲突验证"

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

READ_SNAPSHOTS = """() => {
  const out = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (!key || !/conflict/i.test(key)) continue
    try {
      const value = JSON.parse(localStorage.getItem(key))
      if (Array.isArray(value)) out.push(...value)
    } catch {}
  }
  return out.map((s) => ({ title: s.title, text: s.text, side: s.side, revision: s.revision }))
}"""


def wait_saved(page, timeout=6000):
    page.wait_for_timeout(1800)
    return page.locator('[data-testid="conflict-alert"]').count()


def main():
    failures = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        a = context.new_page()
        b = context.new_page()
        errors = []
        for pg in (a, b):
            pg.on("pageerror", lambda e: errors.append(str(e)))

        # A：新建并保存初始版本
        a.goto(URL, wait_until="networkidle")
        a.locator('main button[aria-label="随手记"]').click()
        a.locator('input[aria-label="笔记标题"]').wait_for(timeout=15000)
        a.locator('input[aria-label="笔记标题"]').fill(TITLE)
        a.locator(".ProseMirror").click()
        a.keyboard.insert_text("A-第一版")
        a.wait_for_timeout(2200)

        notes = a.evaluate(READ_NOTES)
        target = next((n for n in notes if n["title"] == TITLE), None)
        if not target:
            print("FAIL 初始笔记未保存")
            return 1
        if "A-第一版" not in target["text"]:
            failures.append(f"初始正文未保存: {target['text']!r}")

        # B：打开同一篇笔记（此时基线=A1）
        b.goto(URL, wait_until="networkidle")
        b.locator('section[aria-label="最近的笔记"] button', has_text=TITLE).first.click()
        b.wait_for_function(
            "(t) => document.querySelector('input[aria-label=\"笔记标题\"]')?.value === t",
            arg=TITLE,
            timeout=15000,
        )
        b.locator(".ProseMirror").wait_for(timeout=15000)

        # A：保存第二版（B 的基线已过时）
        a.locator(".ProseMirror").click()
        a.keyboard.press("Control+A")
        a.keyboard.insert_text("A-第二版")
        a.wait_for_timeout(2200)

        # B：本地继续编辑，自动保存应检测到冲突
        b.locator(".ProseMirror").click()
        b.keyboard.press("Control+A")
        b.keyboard.insert_text("B-本地修改")
        b.wait_for_timeout(2600)

        alert = b.locator('[data-testid="conflict-alert"]')
        if alert.count() == 0:
            failures.append("双标签编辑未出现冲突提示")
        else:
            text = alert.inner_text()
            if "另一个标签页" not in text:
                failures.append(f"冲突提示文案异常: {text[:60]!r}")

        notes = a.evaluate(READ_NOTES)
        db_note = next((n for n in notes if n["id"] == target["id"]), None)
        if not db_note or "A-第二版" not in db_note["text"]:
            failures.append(f"冲突时数据库较新版本被覆盖: {db_note and db_note['text']!r}")

        snaps = a.evaluate(READ_SNAPSHOTS)
        sides = {s["side"] for s in snaps}
        if not {"local", "remote"}.issubset(sides):
            failures.append(f"冲突副本未同时保留两侧: {sides}")
        if not any("B-本地修改" in s["text"] for s in snaps):
            failures.append("本地未提交内容未保留为副本")
        if not any("A-第二版" in s["text"] for s in snaps):
            failures.append("数据库较新版本未保留为副本")

        # 查看保留版本 → 关闭
        try:
            b.get_by_role("button", name="查看保留版本").click()
            b.get_by_role("dialog", name="保留版本").wait_for(timeout=5000)
            b.get_by_role("button", name="关闭保留版本").click()
        except Exception as exc:  # noqa: BLE001
            failures.append(f"保留版本对话框异常: {exc}")

        # 路径一：使用已保存版本 → 恢复 A2
        b.get_by_role("button", name="使用已保存版本").click()
        b.wait_for_timeout(800)
        body = b.locator(".ProseMirror").inner_text()
        if "A-第二版" not in body:
            failures.append(f"使用已保存版本后正文未恢复: {body!r}")
        if b.locator('[data-testid="conflict-alert"]').count() != 0:
            failures.append("处理后冲突提示未消失")

        # 路径二：再次制造冲突，选择“保留我的修改”
        b.locator(".ProseMirror").click()
        b.keyboard.press("Control+A")
        b.keyboard.insert_text("B-第二版")
        b.wait_for_timeout(2200)  # B 成为最新版本

        a.locator(".ProseMirror").click()
        a.keyboard.press("Control+A")
        a.keyboard.insert_text("A-第三版")
        a.wait_for_timeout(2600)
        conflict_a = a.locator('[data-testid="conflict-alert"]')
        if conflict_a.count() == 0:
            failures.append("反向编辑未触发冲突")
        else:
            a.get_by_role("button", name="保留我的修改").click()
            a.wait_for_timeout(1000)
            notes = a.evaluate(READ_NOTES)
            db_note = next((n for n in notes if n["id"] == target["id"]), None)
            if not db_note or "A-第三版" not in db_note["text"]:
                failures.append(f"保留我的修改后数据库内容异常: {db_note and db_note['text']!r}")
            snaps = a.evaluate(READ_SNAPSHOTS)
            if not any("B-第二版" in s["text"] for s in snaps):
                failures.append("保留我的修改前未保留数据库版本")

        if errors:
            failures.append(f"运行期脚本错误: {errors[:3]}")

        context.close()
        browser.close()

    if failures:
        print(f"FAIL {len(failures)} 项")
        for f in failures:
            print("-", f)
        return 1
    print("PASS 双标签冲突专项：检测 / 两侧副本 / 使用已保存版本 / 保留我的修改")
    return 0


if __name__ == "__main__":
    sys.exit(main())
