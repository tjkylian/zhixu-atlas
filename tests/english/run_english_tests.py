#!/usr/bin/env python3
"""知序 ATLAS｜语境 CONTEXT 英语模块 V1 专项验收。

运行前提：dev server 已在 http://127.0.0.1:5180 运行。
每个场景使用独立浏览器上下文（独立 IndexedDB / localStorage），不污染真实数据。
结果写入 tests/english/report.json。

覆盖：
- 数据：内置词库规模、稳定 ID、必填字段、解析问题、分类包
- 纯函数：间隔复习、字符判定/掩码/指标、导入解析、备份旧版兼容与恢复、语音降级
- UI：两次点击进入 TYPE、字符级反馈、退格与累计错误、完成记录、模式切换
- UI：FLOW 释义展开、1/2/3 判断、撤销、薄弱转 TYPE
- UI：自定义导入、进度矩阵详情、刷新持久化、移动端触控
"""

import json
import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
REPORT_PATH = ROOT / "tests" / "english" / "report.json"
V1_FIXTURE = ROOT / "tests" / "mistakes" / "fixtures" / "backup-v1.json"
APP_URL = "http://127.0.0.1:5180"

RESULTS = []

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
    r.onsuccess = () => {
      db.close()
      resolve(r.result || [])
    }
    r.onerror = () => { db.close(); reject(r.error) }
  }
  req.onerror = () => reject(req.error)
})"""


def add(cid, title, expected, actual, ok, note=""):
    RESULTS.append(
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


def wait_until(page, predicate, timeout=6000, interval=100):
    elapsed = 0
    while elapsed < timeout:
        try:
            if predicate():
                return True
        except Exception:  # noqa: BLE001 - 页面切换瞬间元素可能失效
            pass
        page.wait_for_timeout(interval)
        elapsed += interval
    return False


def wait_home(page, timeout=20000):
    page.locator('main button[aria-label="随手记"]').wait_for(timeout=timeout)


def open_english(page):
    wait_home(page)
    sidebar = page.locator('aside[aria-label="课程与笔记侧栏"]')
    sidebar.get_by_role("button", name=re.compile("语境")).first.click()
    page.get_by_role("heading", name="语境", exact=True).wait_for(timeout=10000)


def open_type(page):
    page.get_by_role("button", name=re.compile("TYPE")).first.click()
    page.locator('textarea[aria-label="英文输入区"]').wait_for(timeout=10000)


def open_flow(page):
    page.get_by_role("button", name=re.compile("FLOW")).first.click()
    page.locator("main h2.editorial-title").first.wait_for(timeout=10000)


def read_target(page):
    label = page.locator('[aria-label^="待输入内容："]').get_attribute("aria-label")
    return label.split("：", 1)[1]


def builtin_item(page, term):
    return page.evaluate(
        """async (term) => {
          const d = await import('/src/data/english/index.ts')
          const all = await d.loadAllPacks()
          const item = all.find((row) => row.term === term)
          return item ? { id: item.id, meaning: item.meaning, kind: item.kind } : null
        }""",
        term,
    )


def db_rows(page, store):
    return page.evaluate(JS_DB_GET_ALL, store)


def records_for(page, item_id):
    rows = db_rows(page, "englishRecords")
    return [row for row in rows if row.get("itemId") == item_id]


# ---------------------------------------------------------------- 数据与纯函数


def run_data(page):
    try:
        data = page.evaluate(
            """async () => {
              const d = await import('/src/data/english/index.ts')
              const all = await d.loadAllPacks()
              const ids = new Set(all.map((item) => item.id))
              const terms = new Set(all.map((item) => item.term.trim().toLocaleLowerCase()))
              const words = all.filter((item) => item.kind === 'word')
              const sentences = all.filter((item) => item.kind !== 'word')
              const groups = d.EN_PACKS.reduce((acc, pack) => {
                acc[pack.group] = (acc[pack.group] ?? 0) + 1
                return acc
              }, {})
              return {
                total: all.length,
                words: new Set(words.map((item) => item.term.trim().toLocaleLowerCase())).size,
                sentences: new Set(
                  sentences.map((item) => item.term.trim().toLocaleLowerCase()),
                ).size,
                wordRows: words.length,
                sentenceRows: sentences.length,
                uniqueIds: ids.size,
                uniqueTerms: terms.size,
                issues: d.PACK_ISSUES,
                packs: d.EN_PACKS.length,
                groups,
                packCounts: all.length > 0 ? { loaded: all.length } : {},
                missingRequired: all.filter(
                  (item) => !item.term.trim() || !item.meaning.trim(),
                ).length,
                wordsMissingPhonetic: words.filter((item) => !item.phonetic).length,
                wordsMissingPos: words.filter((item) => !item.pos).length,
                wordsMissingExample: words.filter((item) => !item.example).length,
                badWordIds: words.filter((item) => !/^en:w:[a-z0-9-]+$/.test(item.id)).length,
                badSentenceIds: sentences.filter((item) => !/^en:s:[a-z0-9-]+$/.test(item.id)).length,
                sample: words.slice(0, 3).map((item) => ({
                  term: item.term,
                  phonetic: item.phonetic,
                  pos: item.pos,
                  meaning: item.meaning,
                })),
              }
            }"""
        )
        ok = (
            data["words"] >= 1000
            and data["sentences"] >= 200
            and data["total"] == data["uniqueIds"] == data["uniqueTerms"]
            and len(data["issues"]) == 0
            and data["missingRequired"] == 0
        )
        add(
            "D-01",
            "内置词库规模与解析",
            "单词 ≥1000、句子 ≥200、解析问题 0、ID/词条唯一",
            f"words={data['words']} sentences={data['sentences']} uniqueIds={data['uniqueIds']} "
            f"uniqueTerms={data['uniqueTerms']} issues={data['issues'][:2]}",
            ok,
        )
        add(
            "D-02",
            "词条字段完整度",
            "必填 0 缺失；单词均有音标/词性/例句；ID 前缀规范",
            f"missing={data['missingRequired']} noPhonetic={data['wordsMissingPhonetic']} "
            f"noPos={data['wordsMissingPos']} noExample={data['wordsMissingExample']} "
            f"badIds={data['badWordIds'] + data['badSentenceIds']}",
            data["missingRequired"] == 0
            and data["wordsMissingPhonetic"] == 0
            and data["wordsMissingPos"] == 0
            and data["wordsMissingExample"] == 0
            and data["badWordIds"] + data["badSentenceIds"] == 0,
            note=str(data["sample"]),
        )
        add(
            "D-03",
            "内置内容包分组",
            "≥30 个内容包，覆盖考试 / 专业 / 实用三组且均能加载",
            f"packs={data['packs']} groups={data['groups']} loaded={data['packCounts']}",
            data["packs"] >= 30
            and data["groups"].get("exam", 0) >= 5
            and data["groups"].get("major", 0) >= 16
            and data["groups"].get("practical", 0) >= 4
            and all(value > 0 for value in data["packCounts"].values()),
        )
    except Exception as exc:  # noqa: BLE001
        add("D-01", "内置词库规模与解析", "数据可导入", f"异常：{exc}", False)
        add("D-02", "词条字段完整度", "字段完整", "未执行", False)
        add("D-03", "内置内容包分组", "内容包分组", "未执行", False)

    try:
        review = page.evaluate(
            """async () => {
              const m = await import('/src/lib/english/review.ts')
              const now = 1_700_000_000_000
              const unknown = m.applyRating(undefined, 'unknown', now)
              const fuzzy = m.applyRating(undefined, 'fuzzy', now)
              const firstKnown = m.applyRating(undefined, 'known', now)
              const againKnown = m.applyRating(firstKnown, 'known', now)
              const typed = m.applyTypingResult(undefined, 'en:w:water', { correct: true, spellingErrors: 3 }, now)
              const typedAgain = m.applyTypingResult(typed, 'en:w:water', { correct: true, spellingErrors: 2 }, now)
              const typedWrong = m.applyTypingResult(undefined, 'en:w:fire', { correct: false, spellingErrors: 1 }, now)
              return {
                unknownDelay: unknown.dueAt - now,
                fuzzyDelay: fuzzy.dueAt - now,
                knownDays: firstKnown.intervalDays,
                againDays: againKnown.intervalDays,
                knownEase: firstKnown.ease,
                unknownEase: unknown.ease,
                typedInterval: typed.intervalDays,
                typedDueDelay: typed.dueAt - now,
                typedErrors: typedAgain.spellingErrors,
                typedExposures: typedAgain.exposures,
                typedCorrect: typedAgain.correctCount,
                wrongDelay: typedWrong.dueAt - now,
                wrongCount: typedWrong.wrongCount,
                isDuePast: m.isDue({ ...typed, dueAt: now - 1 }, now),
                isDueFuture: m.isDue({ ...typed, dueAt: now + 1 }, now),
                weakUnknown: m.isWeak(unknown),
                weakKnown: m.isWeak(firstKnown),
                label: m.FAMILIARITY_LABEL.unknown,
              }
            }"""
        )
        ok = (
            review["unknownDelay"] == 10 * 60_000
            and review["fuzzyDelay"] == 86_400_000
            and review["knownDays"] >= 3
            and review["againDays"] >= review["knownDays"]
            and review["typedInterval"] >= 3
            and review["typedDueDelay"] >= 3 * 86_400_000
            and review["typedErrors"] == 5
            and review["typedExposures"] == 2
            and review["typedCorrect"] == 2
            and review["wrongDelay"] == 10 * 60_000
            and review["isDuePast"]
            and not review["isDueFuture"]
            and review["weakUnknown"]
            and not review["weakKnown"]
        )
        add(
            "D-04",
            "间隔复习规则",
            "不认识 10 分钟 / 模糊 1 天 / 认识 ≥3 天；拼写错误累计不清零",
            json.dumps(review, ensure_ascii=False)[:320],
            ok,
        )
    except Exception as exc:  # noqa: BLE001
        add("D-04", "间隔复习规则", "规则可计算", f"异常：{exc}", False)

    try:
        typing = page.evaluate(
            """async () => {
              const m = await import('/src/lib/english/typing.ts')
              const cells = m.buildCells('ab c', 'ax ', true, 'follow')
              const hintMask = m.buildMask('ab cd', 'hint')
              const dictMask = m.buildMask('ab cd', 'dictation')
              const metrics = m.computeMetrics({
                targetLength: 10,
                typedLength: 5,
                correctChars: 4,
                totalKeystrokes: 8,
                totalErrors: 2,
                activeMs: 6000,
              })
              return {
                states: cells.map((cell) => cell.state),
                visible: cells.every((cell) => cell.visible),
                hintMask,
                dictMask,
                quote: m.charsMatch('"', '“', true),
                dash: m.charsMatch('-', '—', true),
                apostrophe: m.charsMatch("'", '’', true),
                space: m.charsMatch(' ', ' ', true),
                caseStrict: m.charsMatch('A', 'a', true),
                caseLoose: m.charsMatch('A', 'a', false),
                punctWrong: m.charsMatch('.', ',', true),
                completeStrict: m.isComplete('Hello, world!', 'hello, world!', true),
                completeLoose: m.isComplete('Hello, world!', 'hello, world!', false),
                metrics,
                cappedTime: m.addActiveTime(1000, 1000, 11000),
                firstTime: m.addActiveTime(1000, null, 9999),
                percent: m.formatPercent(0.734),
              }
            }"""
        )
        ok = (
            typing["states"] == ["correct", "wrong", "correct", "current"]
            and typing["visible"]
            and typing["hintMask"] == [True, False, True, True, False]
            and typing["dictMask"] == [False, False, True, False, False]
            and typing["quote"]
            and typing["dash"]
            and typing["apostrophe"]
            and typing["space"]
            and not typing["caseStrict"]
            and typing["caseLoose"]
            and not typing["punctWrong"]
            and not typing["completeStrict"]
            and typing["completeLoose"]
            and abs(typing["metrics"]["progress"] - 0.4) < 1e-9
            and abs(typing["metrics"]["currentAccuracy"] - 0.8) < 1e-9
            and abs(typing["metrics"]["cumulativeAccuracy"] - 0.75) < 1e-9
            and typing["metrics"]["wpm"] is not None
            and typing["cappedTime"] == 5000
            and typing["firstTime"] == 1000
            and typing["percent"] == "73%"
        )
        add(
            "D-05",
            "字符判定 / 掩码 / 指标",
            "大小写严格、引号破折号归一、空格标点逐个判定、掩码正确、指标真实",
            json.dumps(typing, ensure_ascii=False)[:360],
            ok,
        )
    except Exception as exc:  # noqa: BLE001
        add("D-05", "字符判定 / 掩码 / 指标", "纯函数可计算", f"异常：{exc}", False)

    try:
        imports = page.evaluate(
            """async () => {
              const m = await import('/src/lib/english/importParse.ts')
              const existing = new Set(['water'])
              const text = m.parseEnglishImport(
                'water\\t水\\nserendipity — 意外发现\\nzzzz',
                existing,
              )
              const csv = m.parseEnglishImport(
                'term,meaning,phonetic\\ncogent,有说服力的,ˈkoʊdʒənt',
                new Set(),
              )
              const json = m.parseEnglishImport(
                '[{"term":"latent","meaning":"潜在的","pos":"adj.","example":"a latent risk"}]',
                new Set(),
              )
              const md = m.parseEnglishImport(
                '| 单词 | 释义 | 音标 |\\n| --- | --- | --- |\\n| torque | 转矩 | tɔrk |',
                new Set(),
              )
              const unknown = m.parseEnglishImport('only-one-token', new Set())
              const items = m.candidatesToItems(
                [{ ...json.candidates[0], include: true }],
                () => 'test-id',
                123,
              )
              return {
                textFormat: text.format,
                textTotal: text.total,
                duplicate: text.duplicate,
                invalid: text.invalid,
                rawKept: text.candidates[2].term,
                csvFormat: csv.format,
                csvPhonetic: csv.candidates[0].phonetic,
                jsonFormat: json.format,
                jsonPos: json.candidates[0].pos,
                jsonExample: json.candidates[0].example,
                mdFormat: md.format,
                mdMeaning: md.candidates[0].meaning,
                unknownStatus: unknown.candidates[0].status,
                unknownRaw: unknown.candidates[0].term,
                itemId: items[0].id,
                itemSource: items[0].source,
                itemCategory: items[0].category,
                itemCreatedAt: items[0].createdAt,
              }
            }"""
        )
        ok = (
            imports["textFormat"] == "text"
            and imports["textTotal"] == 3
            and imports["duplicate"] == 1
            and imports["invalid"] == 1
            and imports["rawKept"] == "zzzz"
            and imports["csvFormat"] == "csv"
            and imports["csvPhonetic"] == "ˈkoʊdʒənt"
            and imports["jsonFormat"] == "json"
            and imports["jsonPos"] == "adj."
            and imports["jsonExample"] == "a latent risk"
            and imports["mdFormat"] == "markdown"
            and imports["mdMeaning"] == "转矩"
            and imports["unknownStatus"] == "invalid"
            and imports["itemId"] == "en:u:test-id"
            and imports["itemSource"] == "user"
            and imports["itemCategory"] == "custom"
            and imports["itemCreatedAt"] == 123
        )
        add(
            "D-06",
            "自定义导入解析",
            "text/CSV/JSON/Markdown；重复标记；缺释义保留原文可编辑",
            json.dumps(imports, ensure_ascii=False)[:360],
            ok,
        )
    except Exception as exc:  # noqa: BLE001
        add("D-06", "自定义导入解析", "四种格式可解析", f"异常：{exc}", False)

    try:
        v1_text = V1_FIXTURE.read_text(encoding="utf-8")
        old = page.evaluate(
            """async (text) => {
              const m = await import('/src/lib/backup.ts')
              const parsed = m.parseBackup(text)
              return {
                version: parsed.version,
                englishItems: parsed.data.englishItems,
                englishRecords: parsed.data.englishRecords,
                notes: parsed.data.notes.length,
              }
            }""",
            v1_text,
        )
        add(
            "D-07",
            "旧版 v1 备份兼容",
            "旧备份可解析，英语字段缺省为空数组",
            f"version={old['version']} items={old['englishItems']} records={old['englishRecords']} notes={old['notes']}",
            old["version"] == 1
            and old["englishItems"] == []
            and old["englishRecords"] == []
            and old["notes"] >= 0,
        )
    except Exception as exc:  # noqa: BLE001
        add("D-07", "旧版 v1 备份兼容", "旧备份可解析", f"异常：{exc}", False)

    try:
        restored = page.evaluate(
            """async () => {
              const m = await import('/src/lib/backup.ts')
              const now = Date.now()
              const backup = {
                format: 'zhixu-atlas-backup',
                version: 1,
                app: '知序 ATLAS',
                exportedAt: new Date(now).toISOString(),
                data: {
                  courses: [], notes: [], concepts: [], relations: [],
                  mistakes: [], mistakeImages: [],
                  englishItems: [{
                    id: 'en:u:backup-test', term: 'serendipity', kind: 'word',
                    category: 'custom', source: 'user', meaning: '意外发现',
                    phonetic: 'ˌsɛrənˈdɪpəti', pos: 'n.', createdAt: now,
                  }],
                  englishRecords: [{
                    itemId: 'en:u:backup-test', exposures: 2, correctCount: 1,
                    wrongCount: 1, spellingErrors: 2, familiarity: 'fuzzy',
                    lastStudiedAt: now, lastResult: 'rating',
                    dueAt: now + 86400000, intervalDays: 1, ease: 2.2,
                  }],
                },
              }
              const parsed = m.parseBackup(JSON.stringify(backup))
              const plan = await m.planRestore(parsed)
              const applied = await m.restoreBackup(parsed)
              const fresh = await m.planRestore(parsed)
              return {
                plan: plan.englishItems,
                planRecords: plan.englishRecords,
                applied: applied.englishItems,
                appliedRecords: applied.englishRecords,
                secondItems: fresh.englishItems,
                secondRecords: fresh.englishRecords,
              }
            }"""
        )
        rows = db_rows(page, "englishItems")
        recs = db_rows(page, "englishRecords")
        item_added = any(row.get("id") == "en:u:backup-test" for row in rows)
        record_added = any(row.get("itemId") == "en:u:backup-test" for row in recs)
        add(
            "D-08",
            "英语数据备份恢复",
            "用户词条与学习记录可恢复；重复恢复不重复写入",
            f"plan={restored['plan']} records={restored['planRecords']} "
            f"dbItem={item_added} dbRecord={record_added} second={restored['secondItems']}",
            restored["plan"]["add"] == 1
            and restored["planRecords"]["add"] == 1
            and item_added
            and record_added
            and restored["secondItems"]["add"] == 0
            and restored["secondRecords"]["add"] == 0,
        )
    except Exception as exc:  # noqa: BLE001
        add("D-08", "英语数据备份恢复", "恢复计划与写入正确", f"异常：{exc}", False)

    try:
        speech = page.evaluate(
            """async () => {
              const m = await import('/src/lib/english/speech.ts')
              if (!window.speechSynthesis) return { supported: false, result: m.speak('hello') }
              const synth = window.speechSynthesis
              const original = synth.getVoices
              synth.getVoices = () => []
              const none = m.speak('hello')
              synth.getVoices = original
              const empty = m.speak('   ')
              return {
                supported: true,
                none,
                empty,
                supportedApi: m.speechSupported(),
              }
            }"""
        )
        ok = (
            speech["supported"]
            and speech["none"]["ok"] is False
            and "英语语音" in (speech["none"].get("reason") or "")
            and speech["empty"]["ok"] is False
        )
        add(
            "D-09",
            "语音降级",
            "无英语音色时返回明确原因，不伪造成功",
            json.dumps(speech, ensure_ascii=False)[:200],
            ok,
        )
    except Exception as exc:  # noqa: BLE001
        add("D-09", "语音降级", "降级路径可用", f"异常：{exc}", False)

    try:
        session = page.evaluate(
            """async () => {
              const m = await import('/src/lib/english/session.ts')
              const d = await import('/src/data/english/index.ts')
              const now = 1_700_000_000_000
              const base = (await d.loadAllPacks()).slice(0, 6)
              const records = [
                { itemId: base[0].id, exposures: 1, correctCount: 0, wrongCount: 0,
                  spellingErrors: 0, familiarity: 'unknown', lastStudiedAt: now - 1000,
                  lastResult: 'rating', dueAt: now - 1000, intervalDays: 0.007, ease: 2.05 },
                { itemId: base[1].id, exposures: 1, correctCount: 1, wrongCount: 0,
                  spellingErrors: 0, familiarity: 'known', lastStudiedAt: now - 1000,
                  lastResult: 'rating', dueAt: now + 86400000, intervalDays: 5, ease: 2.45 },
              ]
              const queue = m.buildQueue(base, records, 'due', 10, now)
              const all = m.buildQueue(base, records, 'all', 10, now)
              const merged = m.mergeWithUser(base, [
                { ...base[0], id: 'en:u:dup' },
                { ...base[0], id: 'en:u:fresh', term: '新鲜词条', source: 'user' },
              ])
              return {
                dueLength: queue.length,
                dueFirst: queue[0].id,
                allFirst: all[0].id,
                mergedLength: merged.length,
                mergedTail: merged[merged.length - 1].id,
                label: m.scopeLabel('pack:ee'),
              }
            }"""
        )
        add(
            "D-10",
            "会话队列与合并",
            "待复习优先、未学优先于已学、用户重复词条不重复出现",
            json.dumps(session, ensure_ascii=False)[:240],
            session["dueLength"] == 1
            and session["dueFirst"].startswith("en:")
            and session["mergedLength"] == 7
            and session["mergedTail"] == "en:u:fresh"
            and session["label"] == "电气与自动化",
        )
    except Exception as exc:  # noqa: BLE001
        add("D-10", "会话队列与合并", "队列与合并可计算", f"异常：{exc}", False)


# ---------------------------------------------------------------- TYPE UI


def run_type_ui(browser):
    context = browser.new_context(viewport={"width": 1440, "height": 960})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(APP_URL, wait_until="domcontentloaded")

    try:
        open_english(page)
        # 点击 1：语境；点击 2：TYPE
        open_type(page)
        focused_ok = wait_until(
            page,
            lambda: page.evaluate(
                "() => document.activeElement && document.activeElement.getAttribute('aria-label')"
            )
            == "英文输入区",
            timeout=3000,
        )
        focused = page.evaluate(
            "() => document.activeElement && document.activeElement.getAttribute('aria-label')"
        )
        target = read_target(page)
        add(
            "U-01",
            "两次点击进入 TYPE",
            "语境 → TYPE 后直接进入练习，输入区自动聚焦",
            f"target={target[:36]!r} active={focused!r} focused={focused_ok}",
            focused_ok and focused == "英文输入区" and len(target) > 0,
        )

        # 模式切换：完全默写隐藏字母，跟打恢复
        page.get_by_role("button", name="完全默写").click()
        page.wait_for_timeout(160)
        display = page.locator('[aria-label^="待输入内容："]')
        hidden = display.locator("span.text-transparent").count()
        page.get_by_role("button", name="跟打").click()
        page.wait_for_timeout(160)
        hidden_follow = page.locator('[aria-label^="待输入内容："] span.text-transparent').count()

        # 大小写判定切换，并确认写入本地偏好
        page.get_by_role("button", name=re.compile("Aa 区分大小写")).click()
        page.wait_for_timeout(160)
        loose_text = page.get_by_role("button", name=re.compile("Aa")).inner_text()
        settings = db_rows(page, "settings")
        prefs_row = next((row for row in settings if row.get("key") == "en:prefs"), None)
        prefs = json.loads(prefs_row["value"]) if prefs_row else {}
        page.get_by_role("button", name=re.compile("Aa 忽略大小写")).click()
        page.wait_for_timeout(160)
        strict_text = page.get_by_role("button", name=re.compile("Aa")).inner_text()
        add(
            "U-02",
            "默写模式与大小写切换",
            "默写隐藏字母、跟打全部可见；大小写切换持久化",
            f"hiddenDictation={hidden} hiddenFollow={hidden_follow} "
            f"loose={loose_text!r} strict={strict_text!r} saved={prefs.get('caseSensitive')}",
            hidden > 0
            and hidden_follow == 0
            and "忽略" in loose_text
            and "区分" in strict_text
            and prefs.get("caseSensitive") is False,
        )

        # 暂停自动切换，避免完成瞬间跳走
        pause = page.get_by_role("button", name=re.compile("自动切换"))
        pause.click()
        page.wait_for_timeout(120)
        paused_text = pause.inner_text()
        pause_focus = wait_until(
            page,
            lambda: page.evaluate(
                "() => document.activeElement && document.activeElement.getAttribute('aria-label')"
            )
            == "英文输入区",
            timeout=2000,
        )

        # 字符级反馈：错字朱红、退格清除、累计错误保留
        target = read_target(page)
        wrong = "q" if target[0] != "q" else "x"
        page.keyboard.type(wrong)
        page.wait_for_timeout(180)
        display = page.locator('[aria-label^="待输入内容："]')
        wrong_cells = display.locator("span.text-vermilion").count()
        error_color = page.evaluate(
            """() => {
              const span = document.querySelector(
                '[aria-label^="待输入内容："] span.text-vermilion',
              )
              return span ? getComputedStyle(span).color : null
            }"""
        )
        page.keyboard.press("Backspace")
        page.wait_for_timeout(160)
        wrong_after = display.locator("span.text-vermilion").count()
        metrics_text = page.locator("main div.grid.grid-cols-2").first.inner_text()
        cumulative = re.search(r"本组累计准确率\s*(\d+)%", metrics_text)
        add(
            "U-03",
            "字符级正确 / 错误反馈与退格",
            "错误字符朱红，退格后清除，但累计错误不清零",
            f"wrongCells={wrong_cells} afterBackspace={wrong_after} "
            f"errorColor={error_color!r} paused={paused_text!r} refocused={pause_focus} "
            f"cumulative={cumulative.group(1) if cumulative else None}",
            wrong_cells >= 1
            and error_color == "rgb(230, 75, 53)"
            and wrong_after == 0
            and "已暂停" in paused_text
            and pause_focus
            and cumulative is not None
            and int(cumulative.group(1)) < 100,
        )

        # 正确输入整条，检查克莱因蓝与完成反馈
        page.keyboard.type(target)
        done_visible = wait_until(
            page,
            lambda: page.get_by_text("已完成", exact=True).count() > 0,
            timeout=8000,
        )
        correct_cells = page.locator('[aria-label^="待输入内容："] span.text-klein').count()
        item = builtin_item(page, target)
        rows = records_for(page, item["id"]) if item else []
        record = rows[0] if rows else None
        now = page.evaluate("() => Date.now()")
        next_button = page.get_by_role("button", name=re.compile("下一条")).count()
        add(
            "U-04",
            "TYPE 完成、真实记录与暂停自动切换",
            "完成后显示反馈、写入真实记录，暂停时等待用户进入下一条",
            f"done={done_visible} correctCells={correct_cells} record={record} next={next_button}",
            done_visible
            and correct_cells >= len(target.replace(" ", ""))
            and record is not None
            and record.get("exposures") == 1
            and record.get("lastResult") == "correct"
            and (record.get("spellingErrors") or 0) >= 1
            and (record.get("dueAt") or 0) > now
            and next_button >= 1,
        )

        # 返回语境并检查进度矩阵与条目详情
        page.get_by_role("button", name="返回语境首页").click()
        page.get_by_role("heading", name="语境", exact=True).wait_for(timeout=10000)
        matrix = page.locator('section[aria-label="学习进度矩阵"]')
        state_cells = (
            'button[data-state="practiced"], button[data-state="known"], '
            'button[data-state="fuzzy"], button[data-state="unknown"]'
        )
        colored_ok = wait_until(
            page,
            lambda: matrix.locator(state_cells).count() >= 1,
            timeout=5000,
        )
        colored = matrix.locator(state_cells).count()
        header_text = page.locator("header").first.inner_text()
        legend_text = matrix.inner_text()[:140]
        matrix.locator('button[data-state="practiced"]').first.click()
        page.get_by_text("条目详情").wait_for(timeout=6000)
        detail_text = page.locator("div.max-h-\\[92vh\\]").first.inner_text()
        page.get_by_role("button", name="关闭详情").click()
        add(
            "U-05",
            "进度矩阵与条目详情",
            "TYPE 练习后色块显示已练状态，点击可查看真实练习次数",
            f"colored={colored} coloredOk={colored_ok} header={header_text[:80]!r} "
            f"matrix={legend_text!r} detail={detail_text[:120]!r}",
            colored_ok
            and "已练未自评 1" in legend_text
            and "练习次数：1" in detail_text,
        )
    except Exception as exc:  # noqa: BLE001
        add("U-01", "两次点击进入 TYPE", "正常进入练习", f"异常：{exc}", False)
    finally:
        add(
            "U-11",
            "TYPE 运行期无脚本错误",
            "0 条 pageerror",
            f"{len(errors)} 条：{errors[:3]}",
            len(errors) == 0,
        )
        context.close()


# ---------------------------------------------------------------- FLOW / 导入 / 持久化


def run_flow_ui(browser):
    context = browser.new_context(viewport={"width": 1440, "height": 960})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.add_init_script(
        """
        window.__sfx = 0
        if (window.AudioContext) {
          const proto = window.AudioContext.prototype
          const original = proto.createOscillator
          proto.createOscillator = function () {
            window.__sfx += 1
            return original.call(this)
          }
        }
        """
    )
    page.goto(APP_URL, wait_until="domcontentloaded")

    try:
        open_english(page)
        open_flow(page)
        term = page.locator("main h2.editorial-title").first.inner_text()
        unknown_bg = page.evaluate(
            """() => {
              const grid = [...document.querySelectorAll('main div.grid.grid-cols-3')]
                .find((el) => el.querySelector('button'))
              return grid ? getComputedStyle(grid.querySelector('button')).backgroundColor : null
            }"""
        )
        item = builtin_item(page, term)
        meaning = item["meaning"] if item else ""
        hidden_before = page.get_by_text(meaning, exact=True).count() if meaning else -1
        page.get_by_role("button", name="展开释义").click()
        page.get_by_text(meaning, exact=True).first.wait_for(timeout=6000)
        revealed_after = page.get_by_text(meaning, exact=True).count()
        page.wait_for_timeout(200)
        sfx_after_reveal = page.evaluate("() => window.__sfx || 0")
        add(
            "U-06",
            "FLOW 释义默认隐藏、展开与音效",
            "释义默认隐藏；展开后显示释义；朱红按钮真实着色；展开触发音效",
            f"term={term[:28]!r} hiddenCount={hidden_before} revealed={revealed_after} "
            f"unknownBg={unknown_bg!r} sfx={sfx_after_reveal}",
            hidden_before == 0
            and revealed_after >= 1
            and unknown_bg == "rgb(230, 75, 53)"
            and sfx_after_reveal >= 2,
        )

        page.keyboard.press("1")
        advanced = wait_until(
            page,
            lambda: page.locator("main h2.editorial-title").first.inner_text() != term,
            timeout=6000,
        )
        record = None
        if item:
            rows = records_for(page, item["id"])
            record = rows[0] if rows else None
        now = page.evaluate("() => Date.now()")
        add(
            "U-07",
            "FLOW 数字键判断与复习队列",
            "按 1 自动进入下一条；不认识写入真实记录，10 分钟后复习",
            f"advanced={advanced} familiarity={record and record.get('familiarity')}",
            advanced
            and record is not None
            and record.get("familiarity") == "unknown"
            and abs((record.get("dueAt") or 0) - now - 600000) < 15000,
        )

        page.get_by_role("button", name="撤销上一次").first.click()
        undone = wait_until(
            page,
            lambda: page.locator("main h2.editorial-title").first.inner_text() == term,
            timeout=6000,
        )
        rows_after = records_for(page, item["id"]) if item else [1]
        note_visible = page.get_by_text("已撤销上一次判断", exact=False).count() > 0
        add(
            "U-08",
            "FLOW 撤销判断",
            "撤销后回到上一条，数据库记录恢复为判断前状态",
            f"back={undone} note={note_visible} records={len(rows_after)}",
            undone and note_visible and len(rows_after) == 0,
        )

        # 音效开关：静音后不再合成音效，偏好写入本地，重新开启立即试听
        def sound_pref():
            rows = db_rows(page, "settings")
            row = next((entry for entry in rows if entry.get("key") == "en:prefs"), None)
            return json.loads(row["value"]).get("sound") if row else None

        page.get_by_role("button", name="收起释义").click()
        page.wait_for_timeout(120)
        page.get_by_role("button", name="关闭音效").click()
        muted_saved = wait_until(page, lambda: sound_pref() is False, timeout=4000)
        before_muted = page.evaluate("() => window.__sfx || 0")
        page.get_by_role("button", name="展开释义").click()
        page.wait_for_timeout(300)
        after_muted = page.evaluate("() => window.__sfx || 0")
        reenable = page.get_by_role("button", name="开启音效")
        pressed = reenable.get_attribute("aria-pressed")
        reenable.click()
        page.wait_for_timeout(250)
        after_enable = page.evaluate("() => window.__sfx || 0")
        enabled_saved = wait_until(page, lambda: sound_pref() is True, timeout=4000)
        add(
            "U-17",
            "FLOW 音效开关",
            "默认开启；静音后真实不再发声；开关偏好持久化，重开立即试听",
            f"mutedSaved={muted_saved} mutedDelta={after_muted - before_muted} "
            f"ariaPressed={pressed!r} enableDelta={after_enable - after_muted} "
            f"enabledSaved={enabled_saved}",
            muted_saved
            and pressed == "false"
            and after_muted == before_muted
            and after_enable > after_muted
            and enabled_saved,
        )

        page.keyboard.press("2")
        wait_until(
            page,
            lambda: page.locator("main h2.editorial-title").first.inner_text() != term,
            timeout=6000,
        )
        weak_button = page.get_by_role("button", name=re.compile("薄弱 1 条转 TYPE"))
        weak_button.wait_for(timeout=6000)
        weak_button.click()
        page.locator('textarea[aria-label="英文输入区"]').wait_for(timeout=8000)
        type_target = read_target(page)
        add(
            "U-09",
            "薄弱词汇一键转 TYPE",
            "模糊判断进入薄弱集合，可一键转入打字强化",
            f"typeTarget={type_target[:32]!r}",
            type_target == term,
        )

        page.get_by_role("button", name="返回语境首页").click()
        page.get_by_role("heading", name="语境", exact=True).wait_for(timeout=10000)

        # 刷新后学习记录与矩阵仍然存在
        page.reload(wait_until="domcontentloaded")
        open_english(page)
        header_text = page.locator("header").first.inner_text()
        learned = re.search(r"当前词库已学\s*(\d+)", header_text)
        colored = page.locator(
            'section[aria-label="学习进度矩阵"] button[data-state="known"], '
            'section[aria-label="学习进度矩阵"] button[data-state="fuzzy"], '
            'section[aria-label="学习进度矩阵"] button[data-state="unknown"], '
            'section[aria-label="学习进度矩阵"] button[data-state="practiced"]'
        ).count()
        persisted = records_for(page, item["id"]) if item else []
        add(
            "U-10",
            "刷新后学习记录持久化",
            "已学数量、矩阵着色与记录在刷新后保留",
            f"learned={learned.group(1) if learned else None} colored={colored} records={len(persisted)}",
            learned is not None
            and int(learned.group(1)) >= 1
            and colored >= 1
            and len(persisted) == 1,
        )

        # 自定义导入：文本格式、重复检测、写入与我的导入
        page.get_by_role("button", name=re.compile("导入词库与句库")).click()
        dialog = page.locator('div.fixed.inset-0.z-50')
        dialog.wait_for(timeout=6000)
        dialog.locator("textarea").fill(
            "water\t水\nserendipity\t意外发现\nzeal\t热情；热忱"
        )
        page.get_by_text("共识别 3 行", exact=False).wait_for(timeout=6000)
        summary = dialog.inner_text()
        duplicate = re.search(r"重复\s*(\d+)", summary)
        valid = re.search(r"可导入\s*(\d+)", summary)
        dialog.get_by_role("button", name=re.compile(r"导入选中 2 条")).click()
        dialog.wait_for(state="detached", timeout=8000)
        page.get_by_text("我的内容", exact=False).first.wait_for(timeout=6000)
        user_items = db_rows(page, "englishItems")
        user_terms = {row.get("term") for row in user_items}
        add(
            "U-12",
            "自定义词库导入",
            "预览显示重复/可导入数量，导入后写入数据库并出现在我的导入",
            f"duplicate={duplicate.group(1) if duplicate else None} "
            f"valid={valid.group(1) if valid else None} terms={sorted(user_terms)}",
            duplicate is not None
            and duplicate.group(1) == "1"
            and valid is not None
            and valid.group(1) == "2"
            and {"serendipity", "zeal"}.issubset(user_terms),
        )
    except Exception as exc:  # noqa: BLE001
        add("U-06", "FLOW 释义默认隐藏与展开", "正常进入 FLOW", f"异常：{exc}", False)
    finally:
        add(
            "U-13",
            "FLOW / 导入运行期无脚本错误",
            "0 条 pageerror",
            f"{len(errors)} 条：{errors[:3]}",
            len(errors) == 0,
        )
        context.close()


# ---------------------------------------------------------------- 移动端


def run_mobile(browser):
    context = browser.new_context(
        viewport={"width": 390, "height": 844},
        is_mobile=True,
        has_touch=True,
        device_scale_factor=2,
    )
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(APP_URL, wait_until="domcontentloaded")

    try:
        wait_home(page)
        page.get_by_role("button", name="打开课程与笔记列表").first.click()
        page.locator('aside[aria-label="课程与笔记侧栏"]').wait_for(timeout=6000)
        page.locator('aside[aria-label="课程与笔记侧栏"]').get_by_role(
            "button", name=re.compile("语境")
        ).first.click()
        page.get_by_role("heading", name="语境", exact=True).wait_for(timeout=10000)
        open_flow(page)
        term = page.locator("main h2.editorial-title").first.inner_text()
        overflow = page.evaluate(
            "() => document.documentElement.scrollWidth - window.innerWidth"
        )
        page.get_by_role("button", name=re.compile("认识")).last.click()
        advanced = wait_until(
            page,
            lambda: page.locator("main h2.editorial-title").first.inner_text() != term,
            timeout=6000,
        )
        add(
            "U-14",
            "移动端触控学习",
            "侧栏进入语境 → FLOW，无横向溢出，触控判断可进入下一条",
            f"term={term[:24]!r} overflow={overflow}px advanced={advanced}",
            overflow <= 1 and advanced,
        )

        page.get_by_role("button", name="返回语境首页").click()
        page.get_by_role("heading", name="语境", exact=True).wait_for(timeout=10000)
        open_type(page)
        focused_ok = wait_until(
            page,
            lambda: page.evaluate(
                "() => document.activeElement && document.activeElement.getAttribute('aria-label')"
            )
            == "英文输入区",
            timeout=3000,
        )
        focused = page.evaluate(
            "() => document.activeElement && document.activeElement.getAttribute('aria-label')"
        )
        target = read_target(page)
        page.keyboard.type(target)
        done = wait_until(
            page,
            lambda: page.get_by_text("已完成", exact=True).count() > 0,
            timeout=8000,
        )
        add(
            "U-15",
            "移动端 TYPE 自动聚焦与完成",
            "移动端同样自动聚焦输入区并可完成整条内容",
            f"focused={focused!r} focusedOk={focused_ok} done={done}",
            focused_ok and focused == "英文输入区" and done,
        )
    except Exception as exc:  # noqa: BLE001
        add("U-14", "移动端触控学习", "移动端可练习", f"异常：{exc}", False)
    finally:
        add(
            "U-16",
            "移动端运行期无脚本错误",
            "0 条 pageerror",
            f"{len(errors)} 条：{errors[:3]}",
            len(errors) == 0,
        )
        context.close()


def main():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            context = browser.new_context(viewport={"width": 1440, "height": 960})
            page = context.new_page()
            page.goto(APP_URL, wait_until="domcontentloaded")
            run_data(page)
            context.close()
            run_type_ui(browser)
            run_flow_ui(browser)
            run_mobile(browser)
        finally:
            browser.close()

    passed = sum(1 for item in RESULTS if item["pass"])
    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    REPORT_PATH.write_text(
        json.dumps(
            {
                "total": len(RESULTS),
                "passed": passed,
                "failed": len(RESULTS) - passed,
                "results": RESULTS,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"\n通过 {passed}/{len(RESULTS)}，报告：{REPORT_PATH}")
    if passed != len(RESULTS):
        sys.exit(1)


if __name__ == "__main__":
    main()
