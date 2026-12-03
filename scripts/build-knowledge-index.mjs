/**
 * 生成公共知识图鉴的轻量索引。
 * ----------------------------
 * 首屏只需要「名称 / 英文 / 别名 / 学科 / 门类 / 公式 / 一句话简述」，
 * 完整定义、示例、来源等细节仍留在 subjects/ 分片里按需加载。
 *
 * 用法：
 *   node scripts/build-knowledge-index.mjs          生成索引
 *   node scripts/build-knowledge-index.mjs --check  只校验索引是否为最新
 *
 * 索引由真实内容文件计算得出，不是手写统计。
 */

import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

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

const TARGET = resolve('src/data/knowledge/publicIndex.generated.ts')

const entry = `
import { SUBJECT_TO_CATEGORY, SUBJECT_BY_NAME } from './src/data/knowledge/taxonomy.ts'
${CATEGORY_FILES.map(
  (name) => `import { CONTENT as ${name.replace(/-/g, '_')} } from './src/data/knowledge/subjects/${name}.ts'`,
).join('\n')}

const groups = [
${CATEGORY_FILES.map((name) => `  ...${name.replace(/-/g, '_')},`).join('\n')}
]

const payload = { groups, SUBJECT_TO_CATEGORY, SUBJECT_BY_NAME }
export { payload }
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

const { groups, SUBJECT_TO_CATEGORY, SUBJECT_BY_NAME } = mod.payload

const problems = []
const keys = new Set()
const namesBySubject = new Map()
const index = []

for (const group of groups) {
  if (!group || !group.subject || !Array.isArray(group.concepts)) {
    problems.push(`分片结构不完整：${JSON.stringify(group?.subject ?? group)}`)
    continue
  }
  const subject = group.subject
  const category = SUBJECT_TO_CATEGORY[subject]
  if (!SUBJECT_BY_NAME.has(subject)) {
    problems.push(`未登记的学科：${subject}`)
  }
  for (const concept of group.concepts) {
    if (!concept.key || keys.has(concept.key)) {
      problems.push(`重复或空 key：${subject} / ${concept.name ?? '?'} → ${concept.key}`)
      continue
    }
    keys.add(concept.key)
    const nameSet = namesBySubject.get(subject) ?? new Set()
    if (nameSet.has(concept.name)) {
      problems.push(`同学科重名：${subject} / ${concept.name}`)
    }
    nameSet.add(concept.name)
    namesBySubject.set(subject, nameSet)

    // 一句话简述只保留给带模型或公式的条目（每日一瞥候选），
    // 其余条目的完整内容在打开图鉴时按需加载，避免首屏索引过大。
    const summary =
      concept.modelId || concept.formula
        ? (concept.plain ?? concept.definition ?? '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 96)
        : ''

    index.push({
      k: concept.key,
      n: concept.name,
      e: concept.english ?? '',
      a: concept.aliases ?? [],
      s: subject,
      c: concept.category ?? category ?? '',
      m: concept.modelId ?? '',
      f: concept.formula ? concept.formula.replace(/\s+/g, ' ').trim() : '',
      p: summary,
    })
  }
}

if (problems.length > 0) {
  console.error('知识索引生成失败：')
  problems.forEach((item) => console.error(`  - ${item}`))
  process.exit(1)
}

index.sort((a, b) => a.k.localeCompare(b.k))

const bySubject = {}
const byCategory = {}
for (const entry of index) {
  bySubject[entry.s] = (bySubject[entry.s] ?? 0) + 1
  byCategory[entry.c] = (byCategory[entry.c] ?? 0) + 1
}

const output = `/**
 * 自动生成文件：请勿手工编辑。
 * 运行 node scripts/build-knowledge-index.mjs 重新生成。
 *
 * 只包含搜索与目录所需的轻量字段；完整知识内容在 subjects/ 分片中按需加载。
 */

export interface PublicConceptIndexEntry {
  /** 稳定 key */
  k: string
  /** 中文名称 */
  n: string
  /** 英文名称 */
  e: string
  /** 别名 */
  a: string[]
  /** 所属学科 */
  s: string
  /** 学科门类 */
  c: string
  /** 动态模型 id（存在时） */
  m: string
  /** 核心公式（存在时） */
  f: string
  /** 一句话简述（来自通俗解释或定义） */
  p: string
}

export const PUBLIC_CONCEPT_INDEX: PublicConceptIndexEntry[] = ${JSON.stringify(index)}

export const PUBLIC_INDEX_META = ${JSON.stringify(
  {
    total: index.length,
    subjects: Object.keys(bySubject).length,
    categories: Object.keys(byCategory).length,
    bySubject,
    byCategory,
  },
  null,
  2,
)} as {
  total: number
  subjects: number
  categories: number
  bySubject: Record<string, number>
  byCategory: Record<string, number>
}
`

try {
  await readFile(TARGET, 'utf8')
  const existing = await readFile(TARGET, 'utf8')
  if (process.argv.includes('--check')) {
    if (existing !== output) {
      console.error('知识索引不是最新：请运行 node scripts/build-knowledge-index.mjs')
      process.exit(1)
    }
    console.log(`知识索引已是最新：${index.length} 条概念，${Object.keys(bySubject).length} 个学科`)
    process.exit(0)
  }
} catch {
  // 文件不存在时直接写入
}

await writeFile(TARGET, output, 'utf8')
console.log(
  `已生成公共知识索引：${index.length} 条概念，${Object.keys(bySubject).length} 个学科，${Object.keys(byCategory).length} 个门类`,
)
