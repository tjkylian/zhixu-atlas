/**
 * 全学科公共知识图鉴审计
 * ----------------------
 * 运行：node tests/knowledge/check_public.mjs
 *
 * 校验对象：
 * - 12 个门类分片的结构、学科归属与 key 唯一性；
 * - 来源链接为 https 且非空；
 * - modelId 已注册，且模型学科与概念学科一致；
 * - related / confusions 指向库内真实名称；
 * - 统计口径：独立概念、学科、模型映射、公式数量全部由数据计算。
 */

import { build } from 'esbuild'

const CATEGORY_FILES = [
  'science',
  'engineering',
  'economics',
  'management',
  'law',
  'medicine',
  'literature',
  'education',
  'history',
  'philosophy',
  'agriculture',
  'art',
]

const entry = `
${CATEGORY_FILES.map(
  (name) => `import { CONTENT as ${name.replace(/-/g, '_')} } from './src/data/knowledge/subjects/${name}.ts'`,
).join('\n')}
import { SUBJECT_TO_CATEGORY, SUBJECT_BY_NAME, KNOWLEDGE_CATEGORIES, CATEGORY_SUBJECTS } from './src/data/knowledge/taxonomy.ts'
import { KNOWLEDGE_BASE } from './src/data/knowledge/index.ts'
import { MODEL_CATALOG, MODEL_META } from './src/models/catalog.ts'
import { PUBLIC_CONCEPT_INDEX, searchPublicIndex } from './src/data/knowledge/public.ts'
import { findBuiltInNodeByName } from './src/lib/atlas.ts'
export { ${CATEGORY_FILES.map((name) => name.replace(/-/g, '_')).join(', ')}, SUBJECT_TO_CATEGORY, SUBJECT_BY_NAME, KNOWLEDGE_CATEGORIES, CATEGORY_SUBJECTS, KNOWLEDGE_BASE, MODEL_CATALOG, MODEL_META, PUBLIC_CONCEPT_INDEX, searchPublicIndex, findBuiltInNodeByName }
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

const groups = CATEGORY_FILES.map((name) => mod[name.replace(/-/g, '_')])
const {
  SUBJECT_TO_CATEGORY,
  SUBJECT_BY_NAME,
  KNOWLEDGE_CATEGORIES,
  CATEGORY_SUBJECTS,
  KNOWLEDGE_BASE,
  MODEL_CATALOG,
  MODEL_META,
  PUBLIC_CONCEPT_INDEX,
  searchPublicIndex,
  findBuiltInNodeByName,
} = mod

const failures = []
const warnings = []
const fail = (message) => failures.push(message)

const legacyKeys = new Set(KNOWLEDGE_BASE.map((concept) => concept.key))
const legacyNames = new Set(KNOWLEDGE_BASE.map((concept) => concept.name))
const keys = new Set()
const all = []
const subjectCounts = new Map()
const namesBySubject = new Map()

for (const group of groups) {
  if (!Array.isArray(group)) {
    fail('分片未导出数组')
    continue
  }
  for (const section of group) {
    if (!section.subject || !Array.isArray(section.concepts)) {
      fail(`分片结构不完整：${JSON.stringify(section?.subject ?? section)}`)
      continue
    }
    const subject = section.subject
    if (!SUBJECT_BY_NAME.has(subject)) fail(`未登记学科：${subject}`)
    if (section.concepts.length < 10) {
      fail(`${subject} 只有 ${section.concepts.length} 条，内容过少`)
    }
    subjectCounts.set(subject, section.concepts.length)
    const nameSet = new Set()

    for (const concept of section.concepts) {
      all.push(concept)
      if (!concept.key || keys.has(concept.key)) {
        fail(`重复/空 key：${subject} / ${concept.name} → ${concept.key}`)
        continue
      }
      keys.add(concept.key)
      if (legacyKeys.has(concept.key)) fail(`与旧库冲突的 key：${concept.key}`)
      if (!concept.name?.trim()) fail(`空名称：${concept.key}`)
      if (nameSet.has(concept.name)) fail(`同学科重名：${subject} / ${concept.name}`)
      nameSet.add(concept.name)
      if (concept.subject !== subject) {
        fail(`学科字段不一致：${concept.name}（${concept.subject} ≠ ${subject}）`)
      }
      const declared = concept.category ?? SUBJECT_TO_CATEGORY[subject]
      if (declared !== SUBJECT_TO_CATEGORY[subject]) {
        fail(`门类归属不一致：${concept.name}（${declared} ≠ ${SUBJECT_TO_CATEGORY[subject]}）`)
      }
      if (!concept.english?.trim()) fail(`缺少英文名：${concept.name}`)
      if (!concept.definition?.trim()) fail(`缺少定义：${concept.name}`)
      else if (concept.definition.trim().length < 20) {
        fail(`定义过短：${concept.name}`)
      }
      if (!concept.plain?.trim()) warnings.push(`缺少通俗解释：${concept.name}`)
      if (!concept.sourceName?.trim()) fail(`缺少来源名称：${concept.name}`)
      if (!/^https:\/\/\S+$/i.test(concept.sourceUrl ?? '')) {
        fail(`来源链接不是 https：${concept.name} → ${concept.sourceUrl}`)
      }
      if (concept.modelId) {
        if (!(concept.modelId in MODEL_META)) {
          fail(`未注册 modelId：${concept.name} → ${concept.modelId}`)
        } else if (MODEL_META[concept.modelId].family !== subject) {
          fail(
            `模型学科不一致：${concept.name}（${subject}）→ ${MODEL_META[concept.modelId].family}`,
          )
        }
      }
      if (concept.aliases && concept.aliases.length > 6) {
        warnings.push(`别名过多：${concept.name}（${concept.aliases.length}）`)
      }
    }
    namesBySubject.set(subject, nameSet)
  }
}

const allNames = new Set([...legacyNames, ...all.map((concept) => concept.name)])
const allAliases = new Set(
  [...KNOWLEDGE_BASE, ...all].flatMap((concept) => concept.aliases ?? []),
)
for (const concept of all) {
  for (const related of concept.related ?? []) {
    if (!allNames.has(related) && !allAliases.has(related)) {
      warnings.push(`相关概念未命中：${concept.name} → ${related}`)
    }
  }
  for (const confusion of concept.confusions ?? []) {
    if (!allNames.has(confusion) && !allAliases.has(confusion)) {
      warnings.push(`易混淆概念未命中：${concept.name} → ${confusion}`)
    }
  }
}

// 每个登记的新学科都必须有内容
for (const category of KNOWLEDGE_CATEGORIES) {
  for (const subject of CATEGORY_SUBJECTS[category.id]) {
    if (subject.legacy) continue
    if (!subjectCounts.has(subject.name)) {
      fail(`学科没有内容分片：${subject.name}`)
    }
  }
}

const newConcepts = all.length
const totalConcepts = KNOWLEDGE_BASE.length + newConcepts
const mappedConcepts = all.filter((concept) => concept.modelId).length
const distinctModels = new Set(
  all.map((concept) => concept.modelId).filter(Boolean),
).size
const formulaCount = all.filter((concept) => concept.formula?.trim()).length
const newSubjects = subjectCounts.size

console.log('各学科新增概念数：')
;[...subjectCounts.entries()]
  .sort((a, b) => b[1] - a[1])
  .forEach(([subject, count]) => console.log(`  ${subject}：${count}`))

console.log('')
console.log(`新增概念：${newConcepts}`)
console.log(`旧库概念：${KNOWLEDGE_BASE.length}`)
console.log(`合计概念：${totalConcepts}`)
console.log(`新学科：${newSubjects}`)
console.log(`新增模型映射条目：${mappedConcepts}，覆盖新模型：${distinctModels}`)
console.log(`全站独立模型：${MODEL_CATALOG.length}`)
console.log(`新增公式：${formulaCount}`)

if (warnings.length > 0) {
  console.log('')
  console.log(`提示 ${warnings.length} 条（不阻断）：`)
  warnings.slice(0, 12).forEach((item) => console.log(`  · ${item}`))
  if (warnings.length > 12) console.log(`  · 其余 ${warnings.length - 12} 条省略`)
}

if (failures.length > 0) {
  console.error('')
  console.error(`审计失败 ${failures.length} 项：`)
  failures.forEach((item) => console.error(`  - ${item}`))
  process.exit(1)
}

if (totalConcepts < 1000) {
  console.error(`\n概念总数 ${totalConcepts} 少于目标下限 1000`)
  process.exit(1)
}

// ---------- 跨学科同名术语 ----------
const byName = new Map()
for (const entry of PUBLIC_CONCEPT_INDEX) {
  const list = byName.get(entry.n) ?? []
  list.push(entry)
  byName.set(entry.n, list)
}
const legacyNamesNorm = new Set(KNOWLEDGE_BASE.map((concept) => concept.name))
const ambiguous = [...byName.entries()].filter(
  ([name, list]) =>
    new Set(list.map((entry) => entry.s)).size > 1 && !legacyNamesNorm.has(name),
)
console.log(`\n跨学科同名术语：${ambiguous.length} 组`)
ambiguous.slice(0, 8).forEach(([name, list]) => {
  console.log(`  ${name}：${list.map((entry) => entry.s).join(' / ')}`)
})
for (const [name, list] of ambiguous) {
  if (findBuiltInNodeByName(name) !== null) {
    fail(`跨学科同名术语被强行归属：${name}（${list.map((e) => e.s).join(' / ')}）`)
  }
}

// ---------- 公式搜索 ----------
const formulaEntry = PUBLIC_CONCEPT_INDEX.find((entry) => entry.f.length >= 6)
if (formulaEntry) {
  const query = formulaEntry.f.slice(0, 8)
  const hits = searchPublicIndex(query, 20)
  if (!hits.some((hit) => hit.entry.k === formulaEntry.k)) {
    fail(`公式搜索未命中：${formulaEntry.n} → ${query}`)
  }
}

console.log('\n公共知识图鉴审计通过')
