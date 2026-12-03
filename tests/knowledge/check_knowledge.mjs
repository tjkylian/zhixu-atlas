/**
 * 内置知识库结构与规模校验。
 * 运行：node tests/knowledge/check_knowledge.mjs
 *
 * 通过 esbuild 打包 TS 入口后在内存中执行，避免引入额外测试框架。
 */
import { build } from 'esbuild'
import assert from 'node:assert/strict'

const entry = `
import { KNOWLEDGE_BASE, knowledgeConceptsBySubject, countModelMappings, findKnowledgeConcept, KNOWLEDGE_BY_TERM } from './src/data/knowledge/index.ts'
import { MODEL_META } from './src/models/catalog.ts'
export { KNOWLEDGE_BASE, knowledgeConceptsBySubject, countModelMappings, findKnowledgeConcept, KNOWLEDGE_BY_TERM, MODEL_META }
`

const result = await build({
  stdin: { contents: entry, resolveDir: process.cwd(), loader: 'ts' },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  target: 'node20',
  logLevel: 'silent',
})

const code = result.outputFiles[0].text
const mod = await import(
  `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`
)

const {
  KNOWLEDGE_BASE,
  knowledgeConceptsBySubject,
  countModelMappings,
  KNOWLEDGE_BY_TERM,
  MODEL_META,
} = mod

const failures = []
const warnings = []

function fail(message) {
  failures.push(message)
}

if (KNOWLEDGE_BASE.length < 320) {
  fail(`概念总数 ${KNOWLEDGE_BASE.length} < 320`)
}

const keys = new Set()
const names = new Set()
for (const concept of KNOWLEDGE_BASE) {
  if (!concept.key.trim()) fail(`存在空 key：${concept.name}`)
  if (keys.has(concept.key)) fail(`重复 key：${concept.key}`)
  keys.add(concept.key)
  if (names.has(concept.name)) fail(`重复名称：${concept.name}`)
  names.add(concept.name)
  if (!concept.name.trim()) fail(`空名称：${concept.key}`)
  if (!concept.english.trim()) fail(`缺少英文名：${concept.name}`)
  if (!concept.definition.trim()) fail(`空定义：${concept.name}`)
  if (concept.definition.trim().length < 8) fail(`定义过短：${concept.name}`)
  if (!concept.sourceName.trim()) fail(`缺少来源名称：${concept.name}`)
  if (!/^https:\/\/\S+$/i.test(concept.sourceUrl.trim())) {
    fail(`来源链接不是 https：${concept.name} → ${concept.sourceUrl}`)
  }
  if (concept.modelId && !(concept.modelId in MODEL_META)) {
    fail(`未注册的 modelId：${concept.name} → ${concept.modelId}`)
  }
  for (const related of concept.related ?? []) {
    if (!KNOWLEDGE_BY_TERM.has(related.trim().toLowerCase().replace(/\s+/g, ''))) {
      // 允许别名归一化后再查一次
      const found = KNOWLEDGE_BASE.some(
        (item) =>
          item.name === related ||
          item.aliases?.includes(related) ||
          item.english === related,
      )
      if (!found) warnings.push(`相关概念未命中：${concept.name} → ${related}`)
    }
  }
}

const perSubject = knowledgeConceptsBySubject()
const targets = {
  高等数学: 70,
  线性代数: 40,
  概率论与数理统计: 40,
  电工电子与电路基础: 60,
  电气自动化: 30,
  大学物理: 40,
  '计算机与Python基础': 40,
}

console.log('学科有效概念数：')
for (const { subject, concepts } of perSubject) {
  const target = targets[subject] ?? 0
  const mark = concepts.length >= target ? '✓' : '✗'
  console.log(
    `  ${mark} ${subject}：${concepts.length} 条（目标 ${target}）`,
  )
  if (concepts.length < target) {
    fail(`${subject} 只有 ${concepts.length} 条，少于目标 ${target}`)
  }
}

const formulaCount = KNOWLEDGE_BASE.filter((concept) => concept.formula?.trim())
  .length
const conditionCount = KNOWLEDGE_BASE.filter((concept) => concept.conditions?.trim())
  .length
const pitfallCount = KNOWLEDGE_BASE.filter((concept) => concept.pitfalls?.trim())
  .length
const mappingCount = countModelMappings()
const distinctModels = new Set(
  KNOWLEDGE_BASE.map((concept) => concept.modelId).filter(Boolean),
)

console.log('')
console.log(`概念总数：${KNOWLEDGE_BASE.length}`)
console.log(`含核心公式：${formulaCount}`)
console.log(`含适用条件：${conditionCount}`)
console.log(`含常见误区：${pitfallCount}`)
console.log(`模型映射条目：${mappingCount}，覆盖模型：${distinctModels.size}`)

if (warnings.length > 0) {
  console.log('')
  console.log(`提示 ${warnings.length} 条（不阻断构建）：`)
  warnings.slice(0, 10).forEach((item) => console.log(`  · ${item}`))
  if (warnings.length > 10) console.log(`  · 其余 ${warnings.length - 10} 条省略`)
}

if (failures.length > 0) {
  console.error('')
  console.error(`校验失败 ${failures.length} 项：`)
  failures.forEach((item) => console.error(`  - ${item}`))
  process.exit(1)
}

assert.ok(KNOWLEDGE_BASE.length >= 320)
console.log('')
console.log('知识库结构与规模校验通过')
