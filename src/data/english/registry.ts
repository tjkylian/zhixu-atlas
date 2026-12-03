import type { EnPackGroup } from './packCore'
import { PACK_COUNTS } from './generated/counts'
import type { EnCategory, EnDifficulty } from '../../types/english'

export interface EnPack {
  id: string
  group: EnPackGroup
  category: EnCategory
  title: string
  subtitle: string
  description: string
  difficulty: EnDifficulty
  words: number
  sentences: number
  origin: string
  license: string
  load: () => Promise<PackModule>
}

export interface PackModule {
  WORDS_RAW?: string
  SENTENCES_RAW?: string
  SENTENCE_FORMAT?: 'legacy' | 'v2'
}

const ORIGIN_SELF = '本项目原创编写'
const LICENSE_SELF = '原创内容，随项目使用'

function count(id: string): { words: number; sentences: number } {
  const value = PACK_COUNTS[id]
  return { words: value?.words ?? 0, sentences: value?.sentences ?? 0 }
}

type PackInput = Omit<EnPack, 'words' | 'sentences' | 'origin' | 'license'> & {
  origin?: string
  license?: string
}

function pack(input: PackInput): EnPack {
  const counts = count(input.id)
  return {
    ...input,
    words: counts.words,
    sentences: counts.sentences,
    origin: input.origin ?? ORIGIN_SELF,
    license: input.license ?? LICENSE_SELF,
  }
}

/** 内容包注册表：首页与内容库只读取元数据，点开后再按需加载分片 */
export const EN_PACKS: EnPack[] = [
  pack({
    id: 'basic',
    group: 'exam',
    category: 'basic',
    title: '基础英语',
    subtitle: 'BASIC',
    description: '日常与中学高频基础词，先把最常用的骨架打牢。',
    difficulty: 1,
    load: async () => ({ WORDS_RAW: (await import('./words.basic')).BASIC_WORDS_RAW }),
  }),
  pack({
    id: 'college',
    group: 'exam',
    category: 'college',
    title: '大学英语',
    subtitle: 'COLLEGE',
    description: '校园、社会与学术场景中的通用书面词。',
    difficulty: 1,
    load: async () => ({
      WORDS_RAW: (await import('./words.college')).COLLEGE_WORDS_RAW,
    }),
  }),
  pack({
    id: 'cet',
    group: 'exam',
    category: 'cet',
    title: '大学英语四级',
    subtitle: 'CET-4',
    description: '四级阅读与写作中反复出现的常见词。常见词汇整理，非官方词表。',
    difficulty: 2,
    load: async () => {
      const [main, extra] = await Promise.all([
        import('./words.cet'),
        import('./words.extra'),
      ])
      return { WORDS_RAW: `${main.CET_WORDS_RAW}\n${extra.EXTRA_WORDS_RAW}` }
    },
  }),
  pack({
    id: 'cet6',
    group: 'exam',
    category: 'cet6',
    title: '大学英语六级',
    subtitle: 'CET-6',
    description: '六级阅读、翻译与写作中的进阶词与抽象表达。常见词汇整理，非官方词表。',
    difficulty: 2,
    load: async () => {
      const [main, extra] = await Promise.all([
        import('./exam/cet6'),
        import('./exam/cet6b'),
      ])
      return { WORDS_RAW: `${main.WORDS_RAW}\n${extra.WORDS_RAW}` }
    },
  }),
  pack({
    id: 'postgrad',
    group: 'exam',
    category: 'postgrad',
    title: '考研英语',
    subtitle: 'POSTGRAD',
    description: '考研阅读与写作高频词，强调长难句中的抽象含义。常见词汇整理，非官方词表。',
    difficulty: 3,
    load: async () => ({ WORDS_RAW: (await import('./exam/postgrad')).WORDS_RAW }),
  }),

  pack({
    id: 'cs',
    group: 'major',
    category: 'cs',
    title: '计算机与信息技术',
    subtitle: 'COMPUTING',
    description: '数据结构、编程、网络、数据库与人工智能的核心术语。',
    difficulty: 2,
    load: async () => ({
      WORDS_RAW: (await import('./words.cs')).CS_WORDS_RAW,
      SENTENCES_RAW: (await import('./major/cs')).SENTENCES_RAW,
    }),
  }),
  pack({
    id: 'ee',
    group: 'major',
    category: 'ee',
    title: '电气与自动化',
    subtitle: 'ELECTRICAL',
    description: '电路、电机、控制与测量的专业英语术语。',
    difficulty: 2,
    load: async () => ({
      WORDS_RAW: (await import('./words.ee')).EE_WORDS_RAW,
      SENTENCES_RAW: (await import('./major/ee')).SENTENCES_RAW,
    }),
  }),
  pack({
    id: 'mech',
    group: 'major',
    category: 'mech',
    title: '机械与智能制造',
    subtitle: 'MECHANICAL',
    description: '机械设计、制造工艺、机器人与智能产线的常用术语。',
    difficulty: 2,
    load: async () => ({ WORDS_RAW: (await import('./major/mech')).WORDS_RAW, SENTENCES_RAW: (await import('./major/mech')).SENTENCES_RAW }),
  }),
  pack({
    id: 'civil',
    group: 'major',
    category: 'civil',
    title: '建筑与土木工程',
    subtitle: 'CIVIL',
    description: '结构、材料、施工与建筑设计的专业表达。',
    difficulty: 2,
    load: async () => ({ WORDS_RAW: (await import('./major/civil')).WORDS_RAW, SENTENCES_RAW: (await import('./major/civil')).SENTENCES_RAW }),
  }),
  pack({
    id: 'med',
    group: 'major',
    category: 'med',
    title: '医学与护理',
    subtitle: 'MEDICAL',
    description: '基础医学、临床与护理场景词汇；仅用于语言学习，不提供诊疗指导。',
    difficulty: 3,
    load: async () => ({ WORDS_RAW: (await import('./major/med')).WORDS_RAW, SENTENCES_RAW: (await import('./major/med')).SENTENCES_RAW }),
  }),
  pack({
    id: 'econ',
    group: 'major',
    category: 'econ',
    title: '经济与金融',
    subtitle: 'ECONOMICS',
    description: '宏观微观、金融市场与投资分析的核心词。',
    difficulty: 2,
    load: async () => ({ WORDS_RAW: (await import('./major/econ')).WORDS_RAW, SENTENCES_RAW: (await import('./major/econ')).SENTENCES_RAW }),
  }),
  pack({
    id: 'mgmt',
    group: 'major',
    category: 'mgmt',
    title: '工商与公共管理',
    subtitle: 'MANAGEMENT',
    description: '组织、营销、战略与公共治理的常用表达。',
    difficulty: 2,
    load: async () => ({ WORDS_RAW: (await import('./major/mgmt')).WORDS_RAW, SENTENCES_RAW: (await import('./major/mgmt')).SENTENCES_RAW }),
  }),
  pack({
    id: 'law',
    group: 'major',
    category: 'law',
    title: '法学',
    subtitle: 'LAW',
    description: '法理、合同、诉讼与国际法的专业术语。',
    difficulty: 3,
    load: async () => ({ WORDS_RAW: (await import('./major/law')).WORDS_RAW, SENTENCES_RAW: (await import('./major/law')).SENTENCES_RAW }),
  }),
  pack({
    id: 'art',
    group: 'major',
    category: 'art',
    title: '艺术与设计',
    subtitle: 'ART & DESIGN',
    description: '美术、设计、建筑审美与创作过程的词汇。',
    difficulty: 2,
    load: async () => ({ WORDS_RAW: (await import('./major/art')).WORDS_RAW, SENTENCES_RAW: (await import('./major/art')).SENTENCES_RAW }),
  }),
  pack({
    id: 'chem',
    group: 'major',
    category: 'chem',
    title: '化学与材料',
    subtitle: 'CHEMISTRY',
    description: '化学反应、材料结构与实验操作的术语。',
    difficulty: 2,
    load: async () => ({ WORDS_RAW: (await import('./major/chem')).WORDS_RAW, SENTENCES_RAW: (await import('./major/chem')).SENTENCES_RAW }),
  }),
  pack({
    id: 'agri',
    group: 'major',
    category: 'agri',
    title: '农业与环境科学',
    subtitle: 'AGRICULTURE',
    description: '作物、土壤、生态与可持续发展的常用词。',
    difficulty: 2,
    load: async () => ({ WORDS_RAW: (await import('./major/agri')).WORDS_RAW, SENTENCES_RAW: (await import('./major/agri')).SENTENCES_RAW }),
  }),
  pack({
    id: 'edu',
    group: 'major',
    category: 'edu',
    title: '教育与心理学',
    subtitle: 'EDUCATION',
    description: '教学法、学习理论与心理研究的核心术语。',
    difficulty: 2,
    load: async () => ({ WORDS_RAW: (await import('./major/edu')).WORDS_RAW, SENTENCES_RAW: (await import('./major/edu')).SENTENCES_RAW }),
  }),
  pack({
    id: 'logistics',
    group: 'major',
    category: 'logistics',
    title: '物流与供应链',
    subtitle: 'LOGISTICS',
    description: '仓储、运输、采购与供应链管理的表达。',
    difficulty: 2,
    load: async () => ({ WORDS_RAW: (await import('./major/logistics')).WORDS_RAW, SENTENCES_RAW: (await import('./major/logistics')).SENTENCES_RAW }),
  }),
  pack({
    id: 'media',
    group: 'major',
    category: 'media',
    title: '新闻与传媒',
    subtitle: 'MEDIA',
    description: '采写、编辑、传播理论与数字媒体的词汇。',
    difficulty: 2,
    load: async () => ({ WORDS_RAW: (await import('./major/media')).WORDS_RAW, SENTENCES_RAW: (await import('./major/media')).SENTENCES_RAW }),
  }),
  pack({
    id: 'aviation',
    group: 'major',
    category: 'aviation',
    title: '航空与交通运输',
    subtitle: 'AVIATION',
    description: '飞行、机场、空管与综合交通系统的术语。',
    difficulty: 2,
    load: async () => ({ WORDS_RAW: (await import('./major/aviation')).WORDS_RAW, SENTENCES_RAW: (await import('./major/aviation')).SENTENCES_RAW }),
  }),
  pack({
    id: 'mathphys',
    group: 'major',
    category: 'mathphys',
    title: '数学与物理',
    subtitle: 'MATH & PHYSICS',
    description: '数学分析、代数、力学与电磁学的专业词。',
    difficulty: 3,
    load: async () => ({ WORDS_RAW: (await import('./major/mathphys')).WORDS_RAW, SENTENCES_RAW: (await import('./major/mathphys')).SENTENCES_RAW }),
  }),

  pack({
    id: 'daily',
    group: 'practical',
    category: 'daily',
    title: '日常生活英语',
    subtitle: 'DAILY',
    description: '衣食住行、健康与社交中的高频生活词。',
    difficulty: 1,
    load: async () => ({ WORDS_RAW: (await import('./practical/daily')).WORDS_RAW }),
  }),
  pack({
    id: 'business',
    group: 'practical',
    category: 'business',
    title: '职场商务英语',
    subtitle: 'BUSINESS',
    description: '会议、邮件、谈判与项目管理中的职场表达。',
    difficulty: 2,
    load: async () => ({ WORDS_RAW: (await import('./practical/business')).WORDS_RAW }),
  }),
  pack({
    id: 'travel',
    group: 'practical',
    category: 'travel',
    title: '旅游与交流英语',
    subtitle: 'TRAVEL',
    description: '出行、住宿、问路与跨文化沟通的实用词。',
    difficulty: 1,
    load: async () => ({ WORDS_RAW: (await import('./practical/travel')).WORDS_RAW }),
  }),
  pack({
    id: 'academic',
    group: 'practical',
    category: 'academic',
    title: '学术与论文英语',
    subtitle: 'ACADEMIC',
    description: '论文写作、文献阅读与学术报告中的正式表达。',
    difficulty: 3,
    load: async () => ({ WORDS_RAW: (await import('./practical/academic')).WORDS_RAW }),
  }),

  pack({
    id: 'phrase',
    group: 'practical',
    category: 'phrase',
    title: '实用口语句型',
    subtitle: 'SPOKEN PATTERNS',
    description: '日常交流、校园与专业场景的完整口语句。',
    difficulty: 1,
    load: async () => ({
      SENTENCES_RAW: (await import('./sentences')).SENTENCES_RAW,
      SENTENCE_FORMAT: 'legacy',
    }),
  }),
  pack({
    id: 'sent-daily',
    group: 'practical',
    category: 'phrase',
    title: '日常会话句库',
    subtitle: 'DAILY TALK',
    description: '购物、餐饮、出行与社交中的完整口语句。',
    difficulty: 1,
    load: async () => ({ SENTENCES_RAW: (await import('./sentences/daily')).SENTENCES_RAW, SENTENCE_FORMAT: 'v2' }),
  }),
  pack({
    id: 'sent-campus',
    group: 'practical',
    category: 'phrase',
    title: '校园与学习句库',
    subtitle: 'CAMPUS',
    description: '课堂、社团、考试与校园生活的完整句子。',
    difficulty: 2,
    load: async () => ({ SENTENCES_RAW: (await import('./sentences/campus')).SENTENCES_RAW, SENTENCE_FORMAT: 'v2' }),
  }),
  pack({
    id: 'sent-academic',
    group: 'practical',
    category: 'phrase',
    title: '学术表达句库',
    subtitle: 'ACADEMIC TALK',
    description: '论文陈述、课堂汇报与学术讨论中的正式句。',
    difficulty: 3,
    load: async () => ({ SENTENCES_RAW: (await import('./sentences/academic')).SENTENCES_RAW, SENTENCE_FORMAT: 'v2' }),
  }),
  pack({
    id: 'sent-business',
    group: 'practical',
    category: 'phrase',
    title: '商务沟通句库',
    subtitle: 'BUSINESS TALK',
    description: '会议、邮件、谈判与客户沟通的完整表达。',
    difficulty: 2,
    load: async () => ({ SENTENCES_RAW: (await import('./sentences/business')).SENTENCES_RAW, SENTENCE_FORMAT: 'v2' }),
  }),
  pack({
    id: 'sent-travel',
    group: 'practical',
    category: 'phrase',
    title: '旅行交流句库',
    subtitle: 'TRAVEL TALK',
    description: '机场、酒店、餐厅与景点沟通的完整句。',
    difficulty: 1,
    load: async () => ({ SENTENCES_RAW: (await import('./sentences/travel')).SENTENCES_RAW, SENTENCE_FORMAT: 'v2' }),
  }),
]

export const PACK_BY_ID = new Map(EN_PACKS.map((item) => [item.id, item]))

export function packLabel(packId: string): string {
  return PACK_BY_ID.get(packId)?.title ?? '内容库'
}

export const PACK_GROUPS: { id: EnPackGroup; title: string; subtitle: string }[] = [
  { id: 'exam', title: '考试英语', subtitle: 'EXAMS' },
  { id: 'major', title: '专业英语', subtitle: 'MAJORS' },
  { id: 'practical', title: '实用英语', subtitle: 'PRACTICAL' },
]
