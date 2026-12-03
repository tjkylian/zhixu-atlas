"""生产构建下验证：图鉴默认不加载学科分片，展开学科后才按需加载对应 chunk。"""
import os
import re

from playwright.sync_api import sync_playwright

URL = os.environ.get("ATLAS_URL", "http://127.0.0.1:5180/")


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_context(viewport={"width": 1440, "height": 900}).new_page()
        seen = []
        page.on("request", lambda r: seen.append(r.url) if "/assets/" in r.url else None)
        page.goto(URL, wait_until="networkidle")
        page.get_by_role("button", name=re.compile("打开知识脉络")).first.click()
        page.get_by_test_id("knowledge-map").wait_for(timeout=15000)
        page.wait_for_timeout(600)
        initial = list(seen)
        print("初始请求:", len(initial), [u.split("/")[-1] for u in initial])

        page.get_by_test_id("knowledge-directory-tree").get_by_role(
            "button", name=re.compile("理学")
        ).first.click()
        page.wait_for_timeout(300)
        page.get_by_test_id("knowledge-directory-tree").get_by_role(
            "button", name=re.compile("基础化学")
        ).first.click()
        page.wait_for_timeout(1500)
        new = [u.split("/")[-1] for u in seen if u not in initial]
        print("展开后新增请求:", new)
        subject = [n for n in new if re.match(r"(science|economics|management|medicine|history|art)-", n)]
        print("学科分片:", subject)
        browser.close()
        ok = len(subject) >= 1 and not any(
            re.match(r"(economics|management|medicine|history|art)-", n) for n in new
        )
        print("PASS" if ok else "FAIL")
        return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
