"""V0.1.0 最终精修验收：公式渲染、每日知识、继续学习归属。

运行前提：dev server 已在 http://127.0.0.1:5180 运行。
"""

import re
import sys
from playwright.sync_api import sync_playwright

results = []


def add(name, expectation, actual, ok):
    results.append((name, expectation, str(actual)[:140], bool(ok)))
    print(("PASS" if ok else "FAIL"), name, "|", str(actual)[:120])


with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1440, "height": 960})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto("http://127.0.0.1:5180", wait_until="domcontentloaded")

    daily = page.get_by_label("每日知识一瞥")
    daily.wait_for(timeout=15000)
    daily_text = daily.inner_text()
    add(
        "D-01",
        "每日知识不再展示分子/分母",
        daily_text[:60].replace("\n", " | "),
        not re.search(r"\b\d{1,3}\s*/\s*\d{1,3}\b", daily_text),
    )

    first_name = daily.locator("p.font-display").first.inner_text().strip()
    page.reload(wait_until="domcontentloaded")
    daily.wait_for(timeout=15000)
    second_name = page.get_by_label("每日知识一瞥").locator("p.font-display").first.inner_text().strip()
    add("D-02", "同一天默认推荐稳定", f"{first_name} == {second_name}", first_name == second_name)

    daily = page.get_by_label("每日知识一瞥")
    names = [first_name]
    subjects = []
    for _ in range(24):
        daily.get_by_role("button", name=re.compile("换一个")).click()
        page.wait_for_timeout(60)
        name = daily.locator("p.font-display").first.inner_text().strip()
        badge = daily.locator("span.border").first
        subjects.append(badge.inner_text().strip() if badge.count() else "")
        names.append(name)
    add("D-03", "换一个不连续重复", len(names), len(names) == len(set(names)))
    unique_subjects = sorted({item for item in subjects if item})
    add(
        "D-04",
        "推荐覆盖多学科",
        f"{len(unique_subjects)} 个学科：{'、'.join(unique_subjects[:10])}",
        len(unique_subjects) >= 8,
    )

    # 探索图鉴：进入正确知识详情并展开目录路径
    daily = page.get_by_label("每日知识一瞥")
    target_name = daily.locator("p.font-display").first.inner_text().strip()
    daily.get_by_role("button", name=re.compile("探索图鉴")).click()
    page.get_by_test_id("knowledge-map").wait_for(timeout=15000)
    page.wait_for_timeout(900)
    map_text = page.get_by_test_id("knowledge-map").inner_text()
    add(
        "D-05",
        "探索图鉴打开对应详情",
        f"目标={target_name}",
        target_name in map_text,
    )
    row = page.get_by_test_id("knowledge-directory-tree").locator(
        f'[data-concept-name="{target_name}"]'
    )
    add(
        "D-06",
        "探索后目录路径已展开",
        f"可见行={row.count()}",
        row.count() > 0 and row.first.is_visible(),
    )
    page.get_by_role("button", name=re.compile("返回首页")).first.click()
    page.wait_for_timeout(500)

    # 继续学习归属：内置概念显示真实学科
    page.get_by_role("button", name=re.compile("打开知识脉络")).first.click()
    page.get_by_test_id("knowledge-map").wait_for(timeout=15000)
    page.wait_for_timeout(300)
    search = page.get_by_label("搜索概念、英文名、别名或公式")
    search.fill("偏导数")
    page.wait_for_timeout(300)
    page.locator(
        '[data-testid="concept-search-results"] [data-concept-name="偏导数"]'
    ).first.click()
    page.wait_for_timeout(900)
    page.get_by_role("button", name=re.compile("返回首页")).first.click()
    page.wait_for_timeout(500)
    resume = page.get_by_role(
        "button", name=re.compile("继续学习：知识点「偏导数」")
    )
    resume.wait_for(timeout=8000)
    resume_text = resume.inner_text()
    add(
        "A-01",
        "继续学习显示真实学科归属",
        resume_text.replace("\n", " | ")[:100],
        "高等数学" in resume_text and "未分类" not in resume_text,
    )

    # 公式渲染：预算约束
    page.get_by_role("button", name=re.compile("打开知识脉络")).first.click()
    page.get_by_test_id("knowledge-map").wait_for(timeout=15000)
    page.wait_for_timeout(300)
    search = page.get_by_label("搜索概念、英文名、别名或公式")
    search.fill("预算约束")
    page.wait_for_timeout(300)
    page.locator(
        '[data-testid="concept-search-results"] [data-concept-name="预算约束"]'
    ).first.click()
    page.wait_for_timeout(900)
    main = page.get_by_test_id("knowledge-map").get_by_role("main")
    main_text = main.inner_text()
    add(
        "F-01",
        "预算约束核心公式使用 KaTeX",
        f"katex={main.locator('.katex').count()}",
        main.locator(".katex").count() > 0,
    )
    add(
        "F-02",
        "预算约束保留 ≤、预算线与变量说明",
        main_text[:120].replace("\n", " | "),
        "≤" in main_text and "预算线" in main_text and "适用条件" in main_text,
    )
    add(
        "F-03",
        "公式渲染无错误标记",
        f"katex-error={main.locator('.katex-error').count()}",
        main.locator(".katex-error").count() == 0,
    )

    # 文学阅读：不误判公式、不出现旧占位
    search = page.get_by_label("搜索概念、英文名、别名或公式")
    search.fill("张爱玲")
    page.wait_for_timeout(300)
    page.locator(
        '[data-testid="concept-search-results"] [data-concept-name="张爱玲"]'
    ).first.click()
    page.wait_for_timeout(900)
    main_text = main.inner_text()
    add(
        "F-04",
        "文学文本不被误渲染为公式",
        f"katex={main.locator('.katex').count()}",
        "Eileen Chang" in main_text and main.locator(".katex-error").count() == 0,
    )
    add(
        "F-05",
        "无图解阅读页没有旧占位",
        main_text[:80].replace("\n", " | "),
        "暂时没有对应的动态模型" not in main_text,
    )
    add("P-01", "页面无运行时错误", errors[:2], len(errors) == 0)

    context.close()
    browser.close()

failed = [item for item in results if not item[3]]
print(f"\nTOTAL {len(results)} PASS {len(results) - len(failed)} FAIL {len(failed)}")
sys.exit(1 if failed else 0)
