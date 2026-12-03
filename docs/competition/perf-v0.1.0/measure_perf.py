"""知序 ATLAS 生产构建性能测量（只读，不修改项目代码）。

用法: python measure_perf.py <label> [--runs 3]
前提: 生产预览服务已运行在 http://127.0.0.1:4173/
"""
import json
import os
import statistics
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = os.environ.get("ATLAS_URL", "http://127.0.0.1:4173/")
OUT_DIR = Path(__file__).resolve().parent
LABEL = sys.argv[1] if len(sys.argv) > 1 else "baseline"
RUNS = 3

INIT_SCRIPT = r"""
(() => {
  const perf = { fcp: 0, lcp: 0, cls: 0, longtasks: [], homeReady: 0, title: document.title };
  window.__perf = perf;
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (e.name === 'first-contentful-paint' && !perf.fcp) perf.fcp = e.startTime;
      }
    }).observe({ type: 'paint', buffered: true });
    new PerformanceObserver((list) => {
      const es = list.getEntries();
      const e = es[es.length - 1];
      if (e) { perf.lcp = e.startTime; perf.lcpEl = (e.element && e.element.tagName) || ''; }
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) perf.cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) perf.longtasks.push({ start: e.startTime, dur: e.duration });
    }).observe({ type: 'longtask', buffered: true });
  } catch (err) { perf.observerError = String(err); }
  const markHome = () => {
    if (!perf.homeReady && document.querySelector('main button[aria-label="随手记"]')) {
      perf.homeReady = performance.now();
    }
  };
  const startWatch = () => {
    const mo = new MutationObserver(markHome);
    mo.observe(document.documentElement, { subtree: true, childList: true });
    markHome();
  };
  if (document.documentElement) startWatch();
  else document.addEventListener('DOMContentLoaded', startWatch, { once: true });
})();
"""

JS_COLLECT = r"""
() => {
  const perf = window.__perf || {};
  const nav = performance.getEntriesByType('navigation')[0] || {};
  const res = performance.getEntriesByType('resource').map((r) => ({
    name: r.name.split('/').pop(),
    initiator: r.initiatorType,
    transfer: r.transferSize || 0,
    encoded: r.encodedBodySize || 0,
    decoded: r.decodedBodySize || 0,
    duration: Math.round(r.duration),
    start: Math.round(r.startTime),
  }));
  // TBT 近似：FCP 之后所有 long task 超出 50ms 的部分之和
  const fcp = perf.fcp || 0;
  const tbt = (perf.longtasks || [])
    .filter((t) => t.start >= fcp)
    .reduce((sum, t) => sum + Math.max(0, t.dur - 50), 0);
  return {
    fcp: perf.fcp, lcp: perf.lcp, cls: perf.cls, tbt,
    homeReady: perf.homeReady,
    domContentLoaded: nav.domContentLoadedEventEnd || 0,
    loadEventEnd: nav.loadEventEnd || 0,
    responseEnd: nav.responseEnd || 0,
    longtaskCount: (perf.longtasks || []).length,
    longestTask: Math.max(0, ...(perf.longtasks || []).map((t) => t.dur)),
    nodes: document.querySelectorAll('*').length,
    resources: res,
  };
}
"""


def median(values):
    vals = [v for v in values if v is not None]
    return round(statistics.median(vals), 2) if vals else None


def run_once(browser, profile, index, out):
    context = browser.new_context(viewport={"width": 1440, "height": 900}, locale="zh-CN")
    page = context.new_page()
    errors = []
    page.on("console", lambda m: errors.append(f"console:{m.type}:{m.text}") if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(f"pageerror:{e}"))
    page.on("requestfailed", lambda r: errors.append(f"requestfailed:{r.url}:{r.failure}"))
    page.add_init_script(INIT_SCRIPT)
    cdp = context.new_cdp_session(page)
    cdp.send("Network.enable")
    cdp.send("Network.setCacheDisabled", {"cacheDisabled": True})
    if profile == "fast3g":
        cdp.send(
            "Network.emulateNetworkConditions",
            {
                "offline": False,
                "latency": 150,
                "downloadThroughput": int(1.6 * 1024 * 1024 / 8),
                "uploadThroughput": int(750 * 1024 / 8),
            },
        )

    t_start = time.time()
    page.goto(URL, wait_until="load", timeout=90000)
    page.wait_for_selector('main button[aria-label="随手记"]', timeout=90000)
    page.wait_for_timeout(1800)
    home = page.evaluate(JS_COLLECT)
    home["wallLoadMs"] = round((time.time() - t_start) * 1000)

    result = {"profile": profile, "run": index, "home": home, "errors": errors, "modules": {}}

    # 1) 知识图鉴首次打开（当前页面尚未加载该视图）
    try:
        before = page.evaluate("() => performance.getEntriesByType('resource').length")
        t0 = page.evaluate("() => performance.now()")
        page.locator('nav button', has_text="知识脉络").first.click()
        page.wait_for_selector('[data-testid="knowledge-map"]', timeout=60000)
        t1 = page.evaluate("() => performance.now()")
        after_res = page.evaluate(JS_COLLECT)["resources"]
        result["modules"]["knowledgeOpenMs"] = round(t1 - t0)
        result["modules"]["knowledgeNewResources"] = after_res[before:]
    except Exception as exc:  # noqa: BLE001
        result["modules"]["knowledgeError"] = str(exc)

    # 2) 动态模型首次加载：搜索“导数”→ 打开（导数带 calc 模型）
    try:
        t0 = page.evaluate("() => performance.now()")
        page.fill('input[aria-label="搜索概念、英文名、别名或公式"]', "导数")
        page.wait_for_selector('[data-testid="concept-search-results"] button', timeout=30000)
        page.locator('[data-testid="concept-search-results"] button[data-concept-name="导数"]').first.click()
        page.wait_for_selector('section[aria-label="知识详情"]', timeout=60000)
        page.wait_for_function(
            "() => !document.querySelector('section[aria-label=\"知识详情\"] [aria-busy=\"true\"]')",
            timeout=60000,
        )
        t1 = page.evaluate("() => performance.now()")
        result["modules"]["modelMs"] = round(t1 - t0)
        result["modules"]["modelResource"] = page.evaluate(
            """() => performance.getEntriesByType('resource')
                 .filter((r) => /groups|calculus|linearAlgebra|probability/.test(r.name))
                 .map((r) => ({ name: r.name.split('/').pop(), transfer: r.transferSize, duration: Math.round(r.duration) }))"""
        )
    except Exception as exc:  # noqa: BLE001
        result["modules"]["modelError"] = str(exc)

    # 3) 语境英语首次加载
    try:
        # 关闭知识脉络（returnTo=home 时按钮文案为“返回首页”）
        close_btn = page.locator('[data-testid="knowledge-map"] button[aria-label="返回首页"]')
        if close_btn.count() > 0:
            close_btn.first.click()
            page.wait_for_selector('[data-testid="knowledge-map"]', state="detached", timeout=30000)
        t0 = page.evaluate("() => performance.now()")
        page.locator('nav button', has_text="语境英语").first.click()
        page.wait_for_selector('section[aria-label="练习模式"]', timeout=60000)
        t1 = page.evaluate("() => performance.now()")
        page.wait_for_function(
            "() => !document.body.innerText.includes('正在载入词条')",
            timeout=60000,
        )
        t2 = page.evaluate("() => performance.now()")
        result["modules"]["englishFirstPaintMs"] = round(t1 - t0)
        result["modules"]["englishSettledMs"] = round(t2 - t0)
        result["modules"]["englishResources"] = page.evaluate(
            """() => performance.getEntriesByType('resource')
                 .filter((r) => /words\.|cet6|searchIndex|sentences/.test(r.name))
                 .map((r) => ({ name: r.name.split('/').pop(), transfer: r.transferSize, duration: Math.round(r.duration) }))"""
        )
        result["errors"] = result["errors"] + errors
        result["errorsAll"] = errors
    except Exception as exc:  # noqa: BLE001
        result["modules"]["englishError"] = str(exc)

    # 重复加载统计：同名资源出现次数 > 1（排除字体不同格式）
    counts = {}
    for r in page.evaluate(JS_COLLECT)["resources"]:
        counts[r["name"]] = counts.get(r["name"], 0) + 1
    result["modules"]["duplicateResources"] = {k: v for k, v in counts.items() if v > 1}

    context.close()
    out.append(result)
    print(
        f"  run{index} [{profile}] fcp={home['fcp']:.0f} lcp={home['lcp']:.0f} "
        f"tbt={home['tbt']:.0f} homeReady={home['homeReady']:.0f} "
        f"knowledge={result['modules'].get('knowledgeOpenMs')} "
        f"model={result['modules'].get('modelMs')} "
        f"english={result['modules'].get('englishFirstPaintMs')}"
    )


def summarize(runs, profile):
    home = [r["home"] for r in runs if r["profile"] == profile]
    if not home:
        return {}
    js = [r for r in home if r["resources"]]
    first_js = js[0] if js else {}
    initial_res = first_js.get("resources", [])
    return {
        "runs": len(home),
        "fcp": median([h["fcp"] for h in home]),
        "lcp": median([h["lcp"] for h in home]),
        "cls": median([h["cls"] for h in home]),
        "tbt": median([h["tbt"] for h in home]),
        "homeReady": median([h["homeReady"] for h in home]),
        "domContentLoaded": median([h["domContentLoaded"] for h in home]),
        "loadEventEnd": median([h["loadEventEnd"] for h in home]),
        "wallLoadMs": median([h["wallLoadMs"] for h in home]),
        "longestTask": median([h["longestTask"] for h in home]),
        "initialRequestCount": len(initial_res),
        "initialTransferBytes": sum(r["transfer"] for r in initial_res),
        "initialDecodedBytes": sum(r["decoded"] for r in initial_res),
        "initialByType": _by_type(initial_res),
        "initialJs": sorted(
            [r for r in initial_res if r["name"].endswith(".js")], key=lambda x: -x["transfer"]
        ),
        "initialCss": [r for r in initial_res if r["name"].endswith(".css")],
    }


def _by_type(resources):
    out = {}
    for r in resources:
        key = r["initiator"]
        out.setdefault(key, {"count": 0, "transfer": 0})
        out[key]["count"] += 1
        out[key]["transfer"] += r["transfer"]
    return out


def main():
    all_runs = []
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--disable-features=Translate", "--force-device-scale-factor=1"])
        for profile in ("normal", "fast3g"):
            print(f"== profile {profile} ==")
            for i in range(1, RUNS + 1):
                run_once(browser, profile, i, all_runs)
        browser.close()

    for profile in ("normal", "fast3g"):
        runs = [r for r in all_runs if r["profile"] == profile]
        mods = {}
        for key in ("knowledgeOpenMs", "modelMs", "englishFirstPaintMs", "englishSettledMs"):
            mods[key] = median([r["modules"].get(key) for r in runs])
        summary = summarize(all_runs, profile)
        summary["moduleMedians"] = mods
        summary["duplicates"] = [r["modules"].get("duplicateResources") for r in runs]
        summary["errors"] = sorted({e for r in runs for e in r.get("errors", [])})
        summary["englishResources"] = runs[0]["modules"].get("englishResources", [])
        summary["modelResources"] = runs[0]["modules"].get("modelResource", [])
        summary["knowledgeNewResources"] = [
            {k: v for k, v in r.items() if k in ("name", "transfer", "duration")}
            for r in runs[0]["modules"].get("knowledgeNewResources", [])
        ]
        out = {"label": LABEL, "generatedAt": time.strftime("%Y-%m-%d %H:%M:%S"), "summary": summary, "runs": all_runs}
        path = OUT_DIR / f"{LABEL}.json"
        path.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"\n== {profile} summary ==")
        print(json.dumps({k: v for k, v in summary.items() if k != "initialJs"}, ensure_ascii=False, indent=2))
        print("initialJs:")
        for r in summary["initialJs"]:
            print(f"  {r['name']}: transfer={r['transfer']} decoded={r['decoded']} duration={r['duration']}")
        print(f"saved -> {path}")


if __name__ == "__main__":
    main()
