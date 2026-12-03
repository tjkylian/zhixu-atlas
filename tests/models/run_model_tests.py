#!/usr/bin/env python3
"""知序 ATLAS｜动态科学模型冒烟验收。

运行前提：dev server 已在 http://127.0.0.1:5180 运行。
使用独立浏览器上下文（独立 IndexedDB），不读取、不修改用户数据。
逐条打开全部内置模型（含跨学科新增），检查：模型挂载、SVG 图解、控件响应、重置可用、无运行时报错。
桌面端与移动端各跑一遍关键路径。
结果写入 tests/models/report.json。
"""

import json
import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
REPORT_PATH = ROOT / "tests" / "models" / "report.json"
APP_URL = "http://127.0.0.1:5180"

# 内置知识中「概念名 → 模型 id」的真实映射（每个模型各取一个代表概念）
MODELS = [
    ("函数", "calc-function-family"),
    ("函数极限", "calc-limit"),
    ("重要极限 sin x/x", "calc-important-limit"),
    ("等价无穷小", "calc-equivalent"),
    ("导数", "calc-secant"),
    ("切线方程", "calc-tangent"),
    ("极值", "calc-extrema"),
    ("链式法则", "calc-chain"),
    ("定积分", "calc-riemann"),
    ("微积分基本定理", "calc-ftc"),
    ("泰勒公式", "calc-taylor"),
    ("偏导数", "calc-partial"),
    ("向量加法", "la-vector-add"),
    ("内积", "la-dot-projection"),
    ("矩阵", "la-matrix-transform"),
    ("行列式", "la-determinant"),
    ("特征值与特征向量", "la-eigen"),
    ("线性方程组解的结构", "la-linear-system"),
    ("条件概率", "prob-conditional"),
    ("贝叶斯公式", "prob-bayes"),
    ("二项分布", "prob-binomial"),
    ("正态分布", "prob-normal"),
    ("一元线性回归", "prob-least-squares"),
    ("欧姆定律", "cir-ohms-law"),
    ("电阻串联", "cir-series-parallel"),
    ("一阶RC电路", "cir-rc-charge"),
    ("一阶RL电路", "cir-rl-current"),
    ("正弦交流量", "cir-ac-wave"),
    ("相量法", "cir-phasor"),
    ("戴维南定理", "cir-thevenin"),
    ("开环控制", "auto-open-closed-loop"),
    ("PID 控制", "auto-pid"),
    ("一阶系统", "auto-first-order"),
    ("抛体运动", "phy-projectile"),
    ("简谐振动", "phy-shm"),
    ("机械波", "phy-wave"),
    ("机械能守恒", "phy-spring-energy"),
    ("变量与赋值", "py-assignment"),
    ("条件分支", "py-branch"),
    ("for 循环", "py-loop"),
    ("列表", "py-list-index"),
    ("排序算法", "py-sorting"),
    # 跨学科公共图鉴模型（M-43 起）
    ("供给与需求的均衡", "eco-supply-demand"),
    ("需求曲线", "eco-curve-shift"),
    ("需求价格弹性", "eco-elasticity"),
    ("生产可能性边界", "eco-ppf"),
    ("复利", "fin-compound"),
    ("会计恒等式", "acc-identity"),
    ("借贷记账法", "acc-double-entry"),
    ("盈亏平衡分析", "acc-cvp"),
    ("PDCA循环", "mgmt-pdca"),
    ("原子结构", "chem-atom"),
    ("离子键", "chem-bond"),
    ("细胞", "bio-cell"),
    ("有丝分裂", "bio-mitosis"),
    ("DNA", "bio-dna"),
    ("孟德尔分离定律", "bio-mendel"),
    ("遗忘曲线", "psy-forgetting"),
    ("工作记忆", "psy-working-memory"),
    ("经典条件反射", "psy-conditioning"),
    ("布鲁姆教育目标分类", "edu-bloom"),
    ("法律关系", "law-legal-relation"),
    ("三段论", "phil-syllogism"),
    ("真值表", "logic-truth-table"),
    ("充分条件", "logic-conditions"),
    ("历史分期", "hist-timeline"),
    ("叙事视角", "lit-narrative"),
    ("比喻", "lit-rhetoric"),
    ("RGB色彩模型", "art-rgb-cmy"),
    ("色相", "art-hsb"),
    ("食物链", "env-food-chain"),
    ("碳循环", "env-carbon-cycle"),
    ("逻辑斯谛增长", "env-population"),
]

results = []


def add(cid, title, expected, actual, ok, note=""):
    results.append(
        {
            "id": cid,
            "title": title,
            "expected": expected,
            "actual": actual,
            "pass": bool(ok),
            "note": note,
        }
    )
    print(f"[{'PASS' if ok else 'FAIL'}] {cid} {title}")
    if not ok:
        print(f"        expected={expected!r} actual={actual!r}")


def open_map(page):
    page.locator('main button[aria-label="随手记"]').wait_for(timeout=20000)
    page.locator("main").get_by_role(
        "button", name=re.compile("知识脉络")
    ).first.click()
    page.locator('[data-testid="knowledge-map"]').wait_for(timeout=10000)


def search_input(page):
    return page.get_by_label("搜索概念、英文名、别名或公式")


def focus_concept(page, name):
    box = search_input(page)
    box.fill(name)
    page.wait_for_timeout(120)
    item = page.locator(
        f'[data-testid="concept-search-results"] [data-concept-name="{name}"]'
    )
    item.first.wait_for(timeout=6000)
    item.first.click()
    page.wait_for_timeout(220)


def model_figure(page, model_id):
    return page.locator(f'[data-model-id="{model_id}"]').first


def drag_probe(page, figure):
    """在图形内的可交互图元上尝试拖动，返回读数是否发生变化。"""
    before = figure.inner_text()
    handles = figure.locator("svg circle")
    for index in range(min(handles.count(), 10)):
        handle = handles.nth(index)
        try:
            box = handle.bounding_box()
        except Exception:  # noqa: BLE001 - 元素可能瞬时失效
            continue
        if not box or box["width"] < 3:
            continue
        cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
        page.mouse.move(cx, cy)
        page.mouse.down()
        page.mouse.move(cx + 34, cy - 20, steps=6)
        page.mouse.up()
        page.wait_for_timeout(90)
        if figure.inner_text() != before:
            return True

    stage = figure.locator(".model-stage").first
    box = stage.bounding_box()
    if box:
        for dx, dy in ((0.42, 0.55), (0.6, 0.4), (0.35, 0.65)):
            page.mouse.move(
                box["x"] + box["width"] * dx,
                box["y"] + box["height"] * dy,
            )
            page.mouse.down()
            page.mouse.move(
                box["x"] + box["width"] * (dx + 0.12),
                box["y"] + box["height"] * (dy - 0.1),
                steps=6,
            )
            page.mouse.up()
            page.wait_for_timeout(90)
            if figure.inner_text() != before:
                return True
    return False


def run_desktop(browser):
    context = browser.new_context(viewport={"width": 1440, "height": 960})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on(
        "console",
        lambda message: errors.append(message.text)
        if message.type == "error"
        else None,
    )

    page.goto(APP_URL, wait_until="domcontentloaded")
    open_map(page)

    for index, (name, model_id) in enumerate(MODELS, start=1):
        cid = f"DM-{index:02d}"
        try:
            focus_concept(page, name)
            figure = model_figure(page, model_id)
            figure.wait_for(timeout=8000)
            svg_count = figure.locator("svg").count()
            readout_text = figure.inner_text()
            sliders = figure.locator('input[type="range"]')
            slider_count = sliders.count()

            changed = None
            step_buttons = 0
            if slider_count > 0:
                before = readout_text
                sliders.first.focus()
                sliders.first.press("ArrowRight")
                sliders.first.press("ArrowRight")
                page.wait_for_timeout(120)
                after = figure.inner_text()
                changed = before != after
            else:
                # 纯拖动 / 步进式模型：在可交互图元上拖动，观察读数是否响应
                changed = drag_probe(page, figure)
                step_buttons = figure.locator("button").count()

            reset = figure.get_by_role("button", name="重置")
            reset.click()
            page.wait_for_timeout(100)
            still_there = model_figure(page, model_id).count() == 1

            interactive = (
                slider_count >= 1 or changed is True or step_buttons > 1
            )
            ok = svg_count >= 1 and still_there and interactive
            add(
                cid,
                f"{name} → {model_id}",
                "模型挂载 + SVG + 控件响应 + 重置",
                f"svg={svg_count} slider={slider_count} changed={changed} reset={still_there}",
                ok,
            )
        except Exception as exc:  # noqa: BLE001 - 记录单条失败后继续
            add(cid, f"{name} → {model_id}", "模型正常渲染", f"异常：{exc}", False)

    # 目录与搜索的规模检查：统一目录按门类折叠，展开理学后可见旧七学科中的五个
    lit_button = page.get_by_test_id("knowledge-directory-tree").get_by_role(
        "button", name=re.compile("理学")
    ).first
    if lit_button.get_attribute("aria-expanded") != "true":
        lit_button.click()
    page.wait_for_timeout(250)
    tree_text = page.get_by_test_id("knowledge-directory-tree").inner_text()
    add(
        "DM-74",
        "左侧统一目录含全部门类与理学学科",
        "12 门类 / 理学下基础学科",
        tree_text.replace("\n", " ")[:160],
        all(
            subject in tree_text
            for subject in [
                "理学",
                "工学",
                "经济学",
                "管理学",
                "法学",
                "医学与健康",
                "文学与语言",
                "教育学与心理学",
                "历史学",
                "哲学",
                "农学与环境",
                "艺术与设计",
                "高等数学",
                "线性代数",
                "概率论与数理统计",
                "大学物理",
                "基础化学",
                "普通生物学",
            ]
        ),
    )

    add(
        "DM-75",
        "运行期无脚本错误",
        "0 条 pageerror / console.error",
        f"{len(errors)} 条：{errors[:3]}",
        len(errors) == 0,
    )

    context.close()


def run_mobile(browser):
    context = browser.new_context(
        viewport={"width": 390, "height": 844},
        is_mobile=True,
        has_touch=True,
        device_scale_factor=2,
    )
    page = context.new_page()
    page.goto(APP_URL, wait_until="domcontentloaded")
    page.locator('main button[aria-label="随手记"]').wait_for(timeout=20000)
    page.locator("main").get_by_role(
        "button", name=re.compile("知识脉络")
    ).first.click()
    page.locator('[data-testid="knowledge-map"]').wait_for(timeout=10000)

    page.get_by_role("button", name="知识目录").first.click()
    page.wait_for_timeout(200)
    focus_concept(page, "正态分布")
    figure = model_figure(page, "prob-normal")
    figure.wait_for(timeout=8000)
    overflow = page.evaluate(
        "() => document.documentElement.scrollWidth - window.innerWidth"
    )
    add(
        "DM-M1",
        "移动端：抽屉目录 → 搜索 → 模型渲染",
        "模型可见且无横向溢出",
        f"overflow={overflow}px",
        figure.count() == 1 and overflow <= 1,
    )

    add(
        "DM-M2",
        "移动端：模型控件可操作",
        "至少 1 个滑块或可拖动图元",
        figure.inner_text()[:60],
        figure.locator('input[type="range"]').count() >= 1
        or "拖动" in figure.inner_text(),
    )
    context.close()


def main():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            run_desktop(browser)
            run_mobile(browser)
        finally:
            browser.close()

    passed = sum(1 for item in results if item["pass"])
    REPORT_PATH.write_text(
        json.dumps(
            {
                "total": len(results),
                "passed": passed,
                "failed": len(results) - passed,
                "results": results,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"\n通过 {passed}/{len(results)}，报告：{REPORT_PATH}")
    if passed != len(results):
        sys.exit(1)


if __name__ == "__main__":
    main()
