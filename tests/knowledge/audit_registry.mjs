/**
 * 知识库 / 模型注册表结构审计。
 * 运行：node tests/knowledge/audit_registry.mjs
 *
 * 只验证结构、引用、唯一性和 LaTeX 可解析性；
 * 数学正确性由 tests/models/math.test.mjs 的数值断言负责；
 * 真实浏览器交互由 Playwright 回归负责。三者不混为一谈。
 */
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import katex from 'katex'

const entry = `
import { KNOWLEDGE_BASE, KNOWLEDGE_BY_TERM, countModelMappings } from './src/data/knowledge/index.ts'
import { MODEL_CATALOG, MODEL_META, MODEL_GROUP_OF } from './src/models/catalog.ts'
import { CONCEPT_MODEL_BINDINGS, resolveConceptModel, canonicalSubject } from './src/models/conceptModelMap.ts'
import { FORMULAS } from './src/lib/formulaLibrary.ts'
import { GLOSSARY } from './src/lib/glossary.ts'
import { PUBLIC_CONCEPT_INDEX } from './src/data/knowledge/public.ts'
export { KNOWLEDGE_BASE, KNOWLEDGE_BY_TERM, countModelMappings, MODEL_CATALOG, MODEL_META, MODEL_GROUP_OF, CONCEPT_MODEL_BINDINGS, resolveConceptModel, canonicalSubject, FORMULAS, GLOSSARY, PUBLIC_CONCEPT_INDEX }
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
  MODEL_CATALOG,
  MODEL_META,
  CONCEPT_MODEL_BINDINGS,
  resolveConceptModel,
  canonicalSubject,
  FORMULAS,
  GLOSSARY,
  PUBLIC_CONCEPT_INDEX,
} = mod

const failures = []
const warnings = []
const fail = (message) => failures.push(message)
const warn = (message) => warnings.push(message)
const norm = (value) =>
  String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')

// ---------- 概念 ----------
const conceptKeys = new Set()
const conceptNames = new Map()
const definitionIndex = new Map()

for (const concept of KNOWLEDGE_BASE) {
  if (!concept.key?.trim()) fail(`空概念 key：${concept.name}`)
  if (conceptKeys.has(concept.key)) fail(`重复概念 key：${concept.key}`)
  conceptKeys.add(concept.key)

  const nameKey = norm(concept.name)
  if (conceptNames.has(nameKey)) {
    fail(`重复概念名称：${concept.name}（${conceptNames.get(nameKey)}）`)
  }
  conceptNames.set(nameKey, concept.key)

  for (const field of ['name', 'english', 'subject', 'definition', 'sourceName', 'sourceUrl']) {
    if (!String(concept[field] ?? '').trim()) {
      fail(`概念字段缺失 ${field}：${concept.name}`)
    }
  }
  if (concept.definition && concept.definition.trim().length < 8) {
    fail(`定义过短：${concept.name}`)
  }
  if (concept.sourceUrl && !/^https:\/\/\S+$/i.test(concept.sourceUrl.trim())) {
    fail(`来源不是 https：${concept.name} → ${concept.sourceUrl}`)
  }
  if (
    concept.formula &&
    concept.subject !== '计算机与Python基础' &&
    /[\\$]/.test(concept.formula)
  ) {
    fail(`概念公式含未渲染 LaTeX 源码：${concept.name} → ${concept.formula}`)
  }
  if (concept.formula?.trim() && !concept.conditions?.trim()) {
    warn(`有公式但未写适用条件：${concept.name}`)
  }

  if (concept.definition && concept.definition.length >= 40) {
    const key = norm(concept.definition)
    if (definitionIndex.has(key)) {
      warn(`定义完全重复：${concept.name} 与 ${definitionIndex.get(key)}`)
    } else {
      definitionIndex.set(key, concept.name)
    }
  }
}

// ---------- 模型 ----------
const modelIds = new Set()
const folios = new Set()
for (const meta of MODEL_CATALOG) {
  if (!meta.id) fail('模型缺少 id')
  if (modelIds.has(meta.id)) fail(`重复模型 id：${meta.id}`)
  modelIds.add(meta.id)
  if (folios.has(meta.folio)) fail(`重复模型编号：${meta.folio}`)
  folios.add(meta.folio)
  for (const field of ['folio', 'title', 'family', 'formula', 'caption', 'assumptions']) {
    if (!String(meta[field] ?? '').trim()) {
      fail(`模型字段缺失 ${field}：${meta.id}`)
    }
  }
  if (!Array.isArray(meta.keywords) || meta.keywords.length === 0) {
    warn(`模型没有关键词：${meta.id}`)
  }
}

// ---------- 显式映射 ----------
const explicitByModel = new Map()
const termSubjects = new Map()
for (const concept of KNOWLEDGE_BASE) {
  if (!concept.modelId) continue
  const meta = MODEL_META[concept.modelId]
  if (!meta) {
    fail(`概念引用不存在的模型：${concept.name} → ${concept.modelId}`)
    continue
  }
  if (meta.family !== concept.subject) {
    fail(`学科冲突：${concept.name}（${concept.subject}）→ ${meta.id}（${meta.family}）`)
  }
  explicitByModel.set(meta.id, (explicitByModel.get(meta.id) ?? 0) + 1)
}

// 公共图鉴分片中的显式映射同样计入，并校验学科一致
for (const entry of PUBLIC_CONCEPT_INDEX) {
  if (!entry.m) continue
  const meta = MODEL_META[entry.m]
  if (!meta) {
    fail(`公共概念引用不存在的模型：${entry.n} → ${entry.m}`)
    continue
  }
  if (meta.family !== entry.s) {
    fail(`公共概念学科冲突：${entry.n}（${entry.s}）→ ${meta.id}（${meta.family}）`)
  }
  explicitByModel.set(meta.id, (explicitByModel.get(meta.id) ?? 0) + 1)
}

for (const binding of CONCEPT_MODEL_BINDINGS) {
  if (!MODEL_META[binding.modelId]) {
    fail(`映射引用不存在的模型：${binding.term} → ${binding.modelId}`)
    continue
  }
  if (MODEL_META[binding.modelId].family !== binding.subject) {
    fail(`映射学科冲突：${binding.term}（${binding.subject}）→ ${binding.modelId}`)
  }
  const key = `${binding.term}@${binding.subject}`
  const previous = termSubjects.get(key)
  if (previous && previous !== binding.modelId) {
    fail(`重复映射冲突：${binding.term}（${binding.subject}）→ ${previous} / ${binding.modelId}`)
  }
  termSubjects.set(key, binding.modelId)
}

for (const meta of MODEL_CATALOG) {
  if (!explicitByModel.has(meta.id)) {
    fail(`模型没有任何显式概念映射：${meta.id}`)
  }
}

// 反向验证：内置概念解析结果必须与显式声明一致，且不跨学科
for (const concept of KNOWLEDGE_BASE) {
  const resolved = resolveConceptModel({
    name: concept.name,
    subject: concept.subject,
    declaredModelId: concept.modelId,
  })
  if (concept.modelId && resolved !== concept.modelId) {
    fail(`显式映射解析不一致：${concept.name} → ${resolved}，应为 ${concept.modelId}`)
  }
  if (resolved && MODEL_META[resolved].family !== concept.subject) {
    fail(`解析结果跨学科：${concept.name} → ${resolved}`)
  }
}

// 已知负例：泛概念不得被模糊映射到具体控制模型
for (const [name, subject] of [
  ['积分', '高等数学'],
  ['微分', '高等数学'],
  ['积分', '电气自动化'],
]) {
  if (resolveConceptModel({ name, subject }) !== null) {
    fail(`泛概念被错误映射：${name}（${subject}）`)
  }
}

// ---------- 同名冲突 ----------
for (const entry of GLOSSARY) {
  const builtIn = KNOWLEDGE_BASE.find((item) => norm(item.name) === norm(entry.name))
  if (builtIn && canonicalSubject(entry.subject) !== builtIn.subject) {
    warn(`同名概念学科不一致：${entry.name}（词库 ${entry.subject} / 内置 ${builtIn.subject}）`)
  }
}

// ---------- 公式库 ----------
const formulaIds = new Set()
const glossaryKeys = new Set(GLOSSARY.map((item) => item.key))
for (const formula of FORMULAS) {
  if (!formula.id?.trim()) fail(`公式缺少 id：${formula.name}`)
  if (formulaIds.has(formula.id)) fail(`重复公式 id：${formula.id}`)
  formulaIds.add(formula.id)
  for (const field of ['name', 'subject', 'latex', 'symbols']) {
    if (!String(formula[field] ?? '').trim()) {
      fail(`公式字段缺失 ${field}：${formula.id || formula.name}`)
    }
  }
  if (!formula.conditions?.trim()) {
    warn(`公式未写适用条件：${formula.name}`)
  }
  try {
    katex.renderToString(formula.latex, { throwOnError: true, displayMode: false })
  } catch (error) {
    fail(`LaTeX 无法解析：${formula.name} → ${error.message}`)
  }
  for (const key of formula.relatedConceptKeys ?? []) {
    if (!glossaryKeys.has(key)) {
      fail(`公式引用不存在的概念 key：${formula.name} → ${key}`)
    }
  }
}

// ---------- 汇总 ----------
const mappedConcepts = KNOWLEDGE_BASE.filter((item) => item.modelId).length
console.log('知识 / 模型注册表审计')
console.log(`  概念：${KNOWLEDGE_BASE.length}（显式模型映射 ${mappedConcepts}）`)
console.log(`  模型：${MODEL_CATALOG.length}（全部有显式映射：${explicitByModel.size}）`)
console.log(`  公式：${FORMULAS.length}`)
console.log(`  显式映射绑定：${CONCEPT_MODEL_BINDINGS.length}`)

if (warnings.length > 0) {
  console.log(`\n提示 ${warnings.length} 条（不阻断）：`)
  warnings.slice(0, 15).forEach((item) => console.log(`  · ${item}`))
  if (warnings.length > 15) console.log(`  · 其余 ${warnings.length - 15} 条省略`)
}

if (failures.length > 0) {
  console.error(`\n结构审计失败 ${failures.length} 项：`)
  failures.forEach((item) => console.error(`  - ${item}`))
  process.exit(1)
}

assert.ok(KNOWLEDGE_BASE.length >= 320)
console.log('\n结构审计通过：唯一性、引用、学科、必填字段、LaTeX 解析均正常')
