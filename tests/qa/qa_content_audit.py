"""QA-02/03/07/09/12/14 的数据层回归：在真实开发服务器模块图上执行。"""
import json
import sys

from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:5180/"

SCRIPT = """async () => {
  const en = await import('/src/data/english/index.ts')
  const countsMod = await import('/src/data/english/generated/counts.ts')
  const items = await en.loadAllPacks()
  const ids = new Set(items.map((item) => item.id))
  const perPack = {}
  for (const item of items) {
    const pack = item.packId || ''
    perPack[pack] = (perPack[pack] || 0) + 1
  }
  const cardMismatch = []
  for (const pack of ['cs', 'ee']) {
    const card = countsMod.PACK_COUNTS[pack]
    const declared = (card?.words || 0) + (card?.sentences || 0) + (card?.phrases || 0)
    const actual = perPack[pack] || 0
    if (declared !== actual) cardMismatch.push({ pack, declared, actual })
  }
  const phrases = items.filter((item) => item.kind === 'phrase').length

  const plates = await import('/src/lib/knowledgePlates.ts')
  const formulas = await import('/src/lib/formulaLibrary.ts')
  const knowledge = await import('/src/lib/mistakeKnowledge.ts')
  const md = await import('/src/lib/markdownImport.ts')
  const math = await import('/src/models/math.ts')

  const imported = md.markdownToDoc(
    '行内 $x^2$ 与 \\\\(y+1\\\\)\\n\\n$$\\\\int_0^1 x dx$$\\n\\n\\\\[a+b\\\\]\\n\\n代码 `$x$` 与价格 $5',
  )
  const formulaNodes = []
  const walk = (node) => {
    if (!node) return
    if (node.type === 'formula') formulaNodes.push(node.attrs?.latex || '')
    ;(node.content || []).forEach(walk)
  }
  walk(imported.doc)
  const textAll = imported.text

  const f = (x) => x * x + 1
  const left = math.riemannSum(f, 0, 2, 4, 'left')
  const right = math.riemannSum(f, 0, 2, 4, 'right')
  const mid = math.riemannSum(f, 0, 2, 4, 'mid')

  const indefinitePlate = plates.matchPlate('不定积分', '高等数学')
  const definitePlate = plates.matchPlate('定积分', '高等数学')

  const ohmHits = formulas.searchFormulas('U=IR', '全部').map((entry) => entry.name)
  const latexInt = knowledge.recognizeMistakeKnowledge({
    title: '积分题',
    question: '计算 \\\\int_{0}^{1} x^2 dx',
    answer: '1/3',
    wrongAnswer: '1/2',
    analysis: '',
    concepts: [],
  })
  const pythonInt = knowledge.recognizeMistakeKnowledge({
    title: 'Python int',
    question: '把字符串转换成 int：int("42")',
    answer: '42',
    wrongAnswer: '',
    analysis: '',
    concepts: [],
  })
  return {
    totalItems: items.length,
    uniqueIds: ids.size,
    duplicateIds: items.length - ids.size,
    phraseItems: phrases,
    cardMismatch,
    indefinitePlate,
    definitePlate,
    ohmHits,
    latexIntNames: latexInt.map((item) => item.name),
    pythonIntNames: pythonInt.map((item) => item.name),
    formulaNodes,
    keepsCode: textAll.includes('$x$'),
    keepsCurrency: textAll.includes('$5'),
    riemann: { left, right, mid },
  }
}"""


def run() -> int:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.goto(URL, wait_until="networkidle")
        result = page.evaluate(SCRIPT)
        browser.close()

    print(json.dumps(result, ensure_ascii=False, indent=2))
    failures = []
    if result["duplicateIds"] != 0:
        failures.append(f"英语条目重复 ID：{result['duplicateIds']}")
    if result["cardMismatch"]:
        failures.append(f"内容包统计不一致：{result['cardMismatch']}")
    if result["indefinitePlate"] is not None:
        failures.append(f"不定积分误配图版：{result['indefinitePlate']}")
    if result["definitePlate"] != "integral":
        failures.append("定积分图版映射丢失")
    if not any("欧姆" in name for name in result["ohmHits"]):
        failures.append("U=IR 搜不到欧姆定律")
    if "整数" in result["latexIntNames"]:
        failures.append("\\int 仍被识别为 Python 整数")
    if "积分" not in result["latexIntNames"]:
        failures.append("\\int 未被识别为积分")
    if not any("整数" in name for name in result["pythonIntNames"]):
        failures.append("合法 Python int 正例丢失")
    if len(result["formulaNodes"]) != 4:
        failures.append(f"数学定界符未全部转为公式：{result['formulaNodes']}")
    if not result["keepsCode"]:
        failures.append("行内代码中的 $ 内容丢失")
    if not result["keepsCurrency"]:
        failures.append("普通货币符号被误当公式")
    riemann = result["riemann"]
    if not (
        abs(riemann["left"] - 3.75) < 1e-6
        and abs(riemann["right"] - 5.75) < 1e-6
        and abs(riemann["mid"] - 4.625) < 1e-6
    ):
        failures.append(f"黎曼和三种采样结果不正确：{riemann}")

    if failures:
        print("FAIL")
        for item in failures:
            print("-", item)
        return 1
    print("PASS QA-02/03/07/09/12 数据层检查")
    return 0


if __name__ == "__main__":
    sys.exit(run())
