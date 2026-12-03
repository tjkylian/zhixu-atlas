#!/usr/bin/env python3
"""知序 ATLAS｜人工验收用的测试数据写入脚本。

用法：
    python tests/discovery/seed_demo.py

会在 tests/discovery/.browser-profile 打开一个独立的 Chromium 窗口，
写入 fixtures.json 中的测试课程与笔记（不影响你日常浏览器里的数据），
然后等待你在浏览器中体验，按回车结束。
"""

import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

TEST_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(TEST_DIR))

from run_discovery_tests import (  # noqa: E402
    APP_URL,
    FIXTURES_PATH,
    JS_DB_GET_ALL,
    JS_DB_PUT_MANY,
    install_fixtures,
    markdown_lines,
)

PROFILE_DIR = TEST_DIR / ".browser-profile"
MARKER_KEY = "discovery-fixtures-seeded"


def main():
    fixtures = json.loads(FIXTURES_PATH.read_text(encoding="utf-8"))
    long_spec = fixtures["longNote"]
    long_text = markdown_lines(
        (TEST_DIR / long_spec["file"]).resolve().read_text(encoding="utf-8")
    )

    PROFILE_DIR.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        context = p.chromium.launch_persistent_context(
            str(PROFILE_DIR),
            headless=False,
            viewport={"width": 1440, "height": 900},
            args=["--no-first-run", "--no-default-browser-check"],
        )
        page = context.pages[0] if context.pages else context.new_page()
        page.goto(APP_URL, wait_until="domcontentloaded")
        page.locator(".tiptap").wait_for(timeout=20000)
        page.wait_for_timeout(1000)

        settings = page.evaluate(JS_DB_GET_ALL, "settings")
        if not any(item.get("key") == MARKER_KEY for item in settings):
            install_fixtures(page, fixtures, long_text)
            page.evaluate(
                JS_DB_PUT_MANY,
                [
                    "settings",
                    [{"key": MARKER_KEY, "value": "1"}],
                ],
            )
            page.reload(wait_until="domcontentloaded")
            page.locator(".tiptap").wait_for(timeout=20000)
            print("测试数据已写入。")
        else:
            print("测试数据已存在，直接打开。")

        print(
            "\n人工验收建议：\n"
            "1. 在左侧搜索并打开《函数的极限》，编辑区下方应出现「发现联系」。\n"
            "2. 打开《Python 变量与数据类型》，应看到《Python 函数与作用域》等旧笔记。\n"
            "3. 点击正文中带浅绿下划线的概念，浮层应优先展示它出现过的其他笔记与摘录。\n"
            "4. 点击「忽略」后推荐消失，刷新页面也不再出现。\n"
            "5. 打开《从高等数学到 Python……》长文，继续输入，检查编辑器是否流畅。\n"
            f"\n访问地址：{APP_URL}\n"
        )
        input("按回车关闭测试浏览器……")
        context.close()


if __name__ == "__main__":
    main()
