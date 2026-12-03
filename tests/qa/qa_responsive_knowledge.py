#!/usr/bin/env python3
"""知序 ATLAS｜统一知识目录响应式与按需加载验收。

运行前提：dev server 已在 http://127.0.0.1:5180 运行。
覆盖 320 / 375 / 390 / 768 / 1366 / 1440 / 1920 七个宽度：
- 知识图鉴无横向溢出；
- 移动端目录抽屉可打开，桌面端目录常驻；
- 统一目录默认折叠门类、展开后可见学科；
- 搜索跨学科同名术语时显示学科路径，不强行归属；
- 打开概念才请求对应门类分片，首屏不加载全部学科内容。
"""

import json
import re
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
REPORT_PATH = ROOT / "tests" / "qa" / "qa_responsive_knowledge.json"
APP_URL = "http://127.0.0.1:5180"
WIDTHS = [320, 375, 390, 768, 1366, 1440, 1920]

results = []


def add(cid, title, expected, actual, ok):
    results.append(
        {
            "id": cid,
            "title": title,
            "expected": expected,
            "actual": actual,
            "pass": bool(ok),
        }
    )
    print(f"[{'PASS' if ok else 'FAIL'}] {cid} {title}")
    if not ok:
        print(f"        expected={expected!r} actual={actual!r}")


def open_map(page):
    page.get_by_role("button", name=re.compile("打开知识脉络")).first.click()
    page.get_by_test_id("knowledge-map").wait_for(timeout=15000)
    page.wait_for_timeout(250)


def overflow(page):
    return page.evaluate(
        "() => ({ scroll: document.documentElement.scrollWidth, inner: window.innerWidth })"
    )


with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)

    # 1) 七个宽度的基础检查
    for width in WIDTHS:
        context = browser.new_context(viewport={"width": width, "height": 900})
        page = context.new_page()
        page.goto(APP_URL, wait_until="domcontentloaded")
        page.get_by_role("button", name=re.compile("打开知识脉络")).first.wait_for(timeout=15000)
        open_map(page)

        size = overflow(page)
        add(
            f"R-{width}-overflow",
            f"{width}px 知识图鉴无横向溢出",
            "scrollWidth <= innerWidth + 1",
            size,
            size["scroll"] <= size["inner"] + 1,
        )

        if width < 768:
            dir_button = page.get_by_role("button", name="目录")
            visible = dir_button.is_visible()
            add(
                f"R-{width}-dir",
                f"{width}px 目录按钮可见且可打开抽屉",
                "按钮可见，点击后统一目录可见",
                visible,
                visible,
            )
            if visible:
                dir_button.click()
                page.get_by_test_id("knowledge-directory-tree").wait_for(timeout=5000)
                tree_text = page.get_by_test_id("knowledge-directory-tree").inner_text()
                add(
                    f"R-{width}-zone",
                    f"{width}px 统一知识目录可见",
                    "目录含学科门类",
                    tree_text[:60],
                    "理学" in tree_text and "工学" in tree_text,
                )
        else:
            aside = page.locator("#knowledge-directory")
            add(
                f"R-{width}-dir",
                f"{width}px 桌面端目录常驻",
                "目录可见且包含学科门类",
                aside.is_visible(),
                aside.is_visible() and "理学" in aside.inner_text(),
            )

        if width == 320:
            back = page.get_by_role("button", name=re.compile("返回首页"))
            box = back.bounding_box()
            add(
                "R-320-header",
                "320px 顶部返回按钮完整可见",
                "按钮左边界 >= 0，右边界 <= 320",
                box,
                bool(box) and box["x"] >= -1 and box["x"] + box["width"] <= width + 1,
            )

        context.close()

    # 2) 1440px：默认折叠、按需加载、跨学科同名搜索
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    requested = []
    page.on(
        "request",
        lambda req: requested.append(req.url)
        if "/data/knowledge/subjects/" in req.url
        else None,
    )
    page.goto(APP_URL, wait_until="domcontentloaded")
    page.get_by_role("button", name=re.compile("打开知识脉络")).first.wait_for(timeout=15000)
    page.wait_for_timeout(600)
    add(
        "R-lazy-first-screen",
        "首屏不请求任何学科内容分片",
        "0 个 subjects/* 请求",
        len(requested),
        len(requested) == 0,
    )

    open_map(page)
    page.wait_for_timeout(400)
    add(
        "R-lazy-before-expand",
        "打开图鉴后、展开前仍不加载学科内容",
        "0 个 subjects/* 请求",
        len(requested),
        len(requested) == 0,
    )

    tree = page.get_by_test_id("knowledge-directory-tree").inner_text()
    add(
        "R-default-collapsed",
        "统一目录默认折叠门类",
        "可见 12 门类，学科行不展开",
        tree[:80],
        all(cat in tree for cat in ["理学", "工学", "经济学", "艺术与设计"])
        and "基础化学" not in tree,
    )

    # 展开理学 → 展开基础化学，触发 science 分片
    page.get_by_test_id("knowledge-directory-tree").get_by_role(
        "button", name=re.compile("理学")
    ).first.click()
    page.wait_for_timeout(300)
    page.get_by_test_id("knowledge-directory-tree").get_by_role(
        "button", name=re.compile("基础化学")
    ).first.click()
    page.wait_for_timeout(900)
    add(
        "R-lazy-on-expand",
        "展开学科后才加载对应门类分片",
        "至少 1 个 science 请求，且未加载其他门类分片",
        requested,
        any("science" in url for url in requested)
        and not any(
            token in url
            for url in requested
            for token in ["economics", "management", "medicine", "history", "art"]
        ),
    )

    # 搜索跨学科同名术语：文艺复兴（艺术史 / 世界历史）
    search = page.get_by_label("搜索概念、英文名、别名或公式")
    search.fill("文艺复兴")
    page.wait_for_timeout(250)
    hits = page.locator("[data-concept-name='文艺复兴']")
    hit_text = hits.first.inner_text() if hits.count() else ""
    all_text = " ".join(hits.all_inner_texts()) if hits.count() else ""
    add(
        "R-ambiguous-search",
        "跨学科同名术语显示学科路径而非强行归属",
        "至少 2 条，包含艺术史与世界历史",
        {"count": hits.count(), "text": all_text[:120], "first": hit_text[:60]},
        hits.count() >= 2 and "艺术史" in all_text and "世界历史" in all_text,
    )

    if hits.count():
        hits.first.click()
        page.wait_for_timeout(900)
        detail = page.get_by_test_id("knowledge-map").inner_text()
        add(
            "R-lazy-on-open",
            "打开概念后才显示完整定义与来源",
            "含参考来源与已加载定义",
            detail[:120],
            "参考来源" in detail and "正在加载完整定义" not in detail,
        )
        size = overflow(page)
        add(
            "R-1440-overflow-detail",
            "1440px 概念详情无横向溢出",
            "scrollWidth <= innerWidth + 1",
            size,
            size["scroll"] <= size["inner"] + 1,
        )

    context.close()
    browser.close()

passed = sum(1 for item in results if item["pass"])
REPORT_PATH.write_text(
    json.dumps({"results": results, "passed": passed, "total": len(results)}, ensure_ascii=False, indent=2),
    encoding="utf-8",
)
print(f"\n{passed}/{len(results)} 项通过，报告：{REPORT_PATH}")
if passed != len(results):
    raise SystemExit(1)
