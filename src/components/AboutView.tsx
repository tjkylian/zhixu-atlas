import { useEffect, useRef } from 'react'
import brandMark from '../assets/brand/zhixu-atlas-mark.png'
import { IconArrowLeft, IconClose } from './icons'

interface AboutViewProps {
  onClose: () => void
}

const APP_VERSION = '0.1.0'

const MODULES = [
  {
    index: '01',
    name: '课程与笔记',
    en: 'NOTES',
    copy: '以课程为卷宗、笔记为册页，随时写下、导入与整理。正文是唯一来源，标题与内容都可搜索。',
    tone: '#2448D8',
  },
  {
    index: '02',
    name: '知识图鉴',
    en: 'ATLAS',
    copy: '把真实概念画成图版：定义、公式、来源笔记与已验证的学科图解、动态模型一起阅读。',
    tone: '#E64B35',
  },
  {
    index: '03',
    name: '错题本',
    en: 'MISTAKES',
    copy: '收录题目、答案与解析，关联真实知识点。待复习与已掌握由你自己决定，不生成虚假掌握率。',
    tone: '#191919',
  },
  {
    index: '04',
    name: '语境英语',
    en: 'CONTEXT',
    copy: '单词、短语与句子在具体语境里练习；逐字输入与快速判断都基于真实学习记录安排复习。',
    tone: '#B08A00',
  },
]

const VALUES = [
  { name: '知识自由', en: 'FREE', copy: '不被课程目录限制，任何概念都可以成为入口。' },
  { name: '数据自主', en: 'LOCAL', copy: '内容留在你的设备上，导出与恢复由你掌握。' },
  { name: '主动探索', en: 'EXPLORE', copy: '不推送焦虑，不制造连续打卡，只保留想继续看下去的动力。' },
  { name: '简单至上', en: 'SIMPLE', copy: '少一层导航，多一次直接开始。' },
]

const FUTURE = [
  '跨设备同步（需要你明确授权与可审计的加密方案）',
  '更多学科的已验证图版与动态模型',
  '更完整的备份格式与增量恢复',
  '更细致的无障碍与多语言支持',
]

/**
 * 关于知序：不是软件说明书，而是品牌宣言。
 * 大字号中文排版、几何构成与克制动效，只表达真实存在的功能。
 */
export function AboutView({ onClose }: AboutViewProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (event.defaultPrevented) return
      event.preventDefault()
      onClose()
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', handleKey)
    }
  }, [onClose])

  return (
    <div
      className="atlas-enter fixed inset-0 z-50 overflow-y-auto bg-paper"
      role="dialog"
      aria-modal="true"
      aria-label="关于知序"
    >
      <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-2 border-b-2 border-ink bg-paper px-3 md:px-6">
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1 border-2 border-ink/25 px-2 py-1 text-[12px] text-ink-soft transition-colors hover:border-ink hover:bg-yellow"
        >
          <IconArrowLeft size={14} /> 返回
        </button>
        <img src={brandMark} alt="" className="h-6 w-6 shrink-0 object-contain" />
        <span className="font-mono text-[12px] tracking-[0.16em] text-ink">
          知序 ATLAS · 关于
        </span>
        <span className="ml-auto hidden font-mono text-[11.5px] text-ink-muted sm:inline">
          Esc 退出
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="关闭关于知序"
          className="border-2 border-ink/25 p-1.5 text-ink-muted transition-colors hover:border-ink hover:bg-yellow hover:text-ink"
        >
          <IconClose size={14} />
        </button>
      </header>

      <div className="mx-auto w-full max-w-[1080px] pb-20">
        {/* 宣言卷首：字号、几何与留白构成品牌第一印象 */}
        <section className="relative overflow-hidden border-b-2 border-ink px-5 pb-10 pt-9 md:px-10 md:pb-14 md:pt-12">
          <span
            aria-hidden="true"
            className="block-in pointer-events-none absolute -right-16 top-6 hidden h-[230px] w-[230px] rounded-full border-2 border-ink bg-yellow md:block"
          />
          <span
            aria-hidden="true"
            className="block-rise pointer-events-none absolute -bottom-24 right-[180px] hidden h-[180px] w-[180px] rounded-full bg-klein md:block"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="pointer-events-none absolute right-[250px] top-[160px] hidden h-[76px] w-[76px] text-ink md:block"
          >
            <path
              d="M10 110 A100 100 0 0 1 110 10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path d="M10 110 H110" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
          </svg>

          <div className="relative z-10">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 bg-vermillion" />
              <span className="label-index">ABOUT · 品牌宣言</span>
            </div>

            <div className="mt-4 flex flex-wrap items-end gap-x-5 gap-y-2">
              <h1 className="font-display text-[clamp(58px,11vw,128px)] font-black leading-[0.86] tracking-[-0.06em] text-ink">
                知序
              </h1>
              <span className="mb-2 bg-ink px-2 py-1.5 font-mono text-[13px] tracking-[0.22em] text-paper">
                ATLAS
              </span>
              <span className="mb-2 hidden text-[13px] text-ink-muted md:inline">
                学习图鉴 · 本地优先
              </span>
            </div>

            <p className="mt-7 max-w-[760px] font-display text-[clamp(23px,3.2vw,36px)] font-bold leading-[1.35] tracking-[-0.02em] text-ink">
              知识没有边界，
              <br />
              成长自有其序。
            </p>

            <p className="mt-5 max-w-[620px] text-[16px] leading-[1.85] text-ink-soft">
              每一个被理解的概念，每一道重新做对的题目，每一句能够脱口而出的英语，
              都是用户认识世界的新坐标。知序希望学习不再只是记住答案，
              而是逐渐建立属于自己的知识秩序。
            </p>

            <div className="mt-8 grid max-w-[620px] grid-cols-2 gap-y-2 border-t-2 border-ink pt-4 sm:grid-cols-4">
              {[
                ['FIG. A', '知识自由'],
                ['FIG. B', '数据自主'],
                ['FIG. C', '主动探索'],
                ['FIG. D', '简单至上'],
              ].map(([code, text]) => (
                <div key={code}>
                  <p className="font-mono text-[11px] tracking-[0.14em] text-ink-muted">
                    {code}
                  </p>
                  <p className="mt-0.5 text-[14px] font-semibold text-ink">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 四大模块 */}
        <section className="border-b-2 border-ink px-5 py-9 md:px-10">
          <div className="flex items-baseline gap-3">
            <span className="label-index">01 / 四个学习模块</span>
            <span className="h-px flex-1 bg-ink/20" />
            <span className="font-mono text-[12px] text-ink-muted">FOUR MODULES</span>
          </div>

          <div className="mt-5 grid gap-px border-2 border-ink bg-ink sm:grid-cols-2">
            {MODULES.map((module) => (
              <article
                key={module.index}
                className="group relative bg-surface p-5 transition-colors hover:bg-paper md:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-display text-[40px] font-black leading-none tracking-[-0.05em] text-ink/15">
                    {module.index}
                  </span>
                  <span
                    className="mt-1 h-5 w-5 border-2 border-ink transition-transform duration-300 group-hover:rotate-45"
                    style={{ background: module.tone }}
                  />
                </div>
                <h3 className="mt-2 font-display text-[22px] font-black tracking-[-0.03em] text-ink">
                  {module.name}
                </h3>
                <p className="mt-0.5 font-mono text-[11px] tracking-[0.18em] text-ink-muted">
                  {module.en}
                </p>
                <p className="mt-3 text-[14px] leading-[1.8] text-ink-soft">
                  {module.copy}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 数据本地优先 */}
        <section className="border-b-2 border-ink px-5 py-9 md:px-10">
          <div className="flex items-baseline gap-3">
            <span className="label-index">02 / 数据本地优先</span>
            <span className="h-px flex-1 bg-ink/20" />
            <span className="font-mono text-[12px] text-ink-muted">LOCAL FIRST</span>
          </div>

          <div className="mt-5 grid gap-6 md:grid-cols-2">
            <div>
              <p className="font-display text-[26px] font-black leading-tight tracking-[-0.03em] text-ink">
                你的内容，
                <br />
                留在你的设备上。
              </p>
              <p className="mt-3 text-[15px] leading-[1.85] text-ink-soft">
                课程、笔记、概念、错题、英语记录与收藏都保存在浏览器本地的
                IndexedDB 中，不经过账号，也不上传到服务器。
                导出与恢复是手动、可核对的 JSON 文件。
              </p>
            </div>
            <div className="border-2 border-vermillion/40 bg-vermillion/[0.05] p-4">
              <p className="font-mono text-[11px] tracking-[0.14em] text-vermillion-dark">
                REAL LIMITS · 真实限制
              </p>
              <ul className="mt-2 space-y-1.5 text-[13px] leading-relaxed text-ink-soft">
                <li>· 本地存储不等于云同步，换设备不会自动带走数据。</li>
                <li>· 清理浏览器数据、使用隐私模式或重装系统可能丢失内容。</li>
                <li>· 备份是手动导出；恢复只新增或补全，不会删除现有内容。</li>
                <li>· 内置知识来自公开来源，只读，不计入你的笔记与学习成果。</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 价值观 */}
        <section className="border-b-2 border-ink px-5 py-9 md:px-10">
          <div className="flex items-baseline gap-3">
            <span className="label-index">03 / 产品价值观</span>
            <span className="h-px flex-1 bg-ink/20" />
            <span className="font-mono text-[12px] text-ink-muted">VALUES</span>
          </div>

          <div className="mt-5 grid gap-px border-2 border-ink bg-ink sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value, index) => (
              <div key={value.name} className="bg-paper p-4">
                <span className="font-mono text-[11px] text-ink-muted">
                  0{index + 1} / {value.en}
                </span>
                <p className="mt-2 font-display text-[21px] font-black tracking-[-0.03em] text-ink">
                  {value.name}
                </p>
                <p className="mt-2 text-[13px] leading-[1.75] text-ink-soft">
                  {value.copy}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 版本与未来 */}
        <section className="px-5 py-9 md:px-10">
          <div className="grid gap-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div>
              <div className="flex items-baseline gap-3">
                <span className="label-index">04 / 当前版本</span>
                <span className="h-px flex-1 bg-ink/20" />
              </div>
              <p className="mt-4 flex items-baseline gap-2">
                <span className="font-display text-[52px] font-black leading-none tracking-[-0.05em] text-ink">
                  {APP_VERSION}
                </span>
                <span className="font-mono text-[12px] tracking-[0.12em] text-ink-muted">
                  LOCAL BUILD
                </span>
              </p>
              <p className="mt-3 max-w-[360px] text-[13px] leading-relaxed text-ink-muted">
                这是当前实际运行的版本号。知序仍在持续打磨，
                下面列出的能力尚未实现，不会被当作已有功能展示。
              </p>
            </div>

            <div>
              <div className="flex items-baseline gap-3">
                <span className="label-index">05 / 未来愿景</span>
                <span className="h-px flex-1 bg-ink/20" />
                <span className="border border-ink/30 px-1.5 py-0.5 font-mono text-[10.5px] text-ink-muted">
                  尚未实现
                </span>
              </div>
              <ul className="mt-4 space-y-2">
                {FUTURE.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 border border-dashed border-ink/25 px-3 py-2 text-[13px] leading-relaxed text-ink-soft"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 border border-ink/40" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-end justify-between gap-3 border-t-2 border-ink pt-4">
            <p className="max-w-[520px] text-[12.5px] leading-relaxed text-ink-muted">
              知序不编造用户数量、学习成果或团队规模；这里只描述你正在使用的产品。
            </p>
            <button
              type="button"
              onClick={onClose}
              className="border-2 border-ink bg-ink px-4 py-2 text-[13px] font-medium text-paper transition-colors hover:bg-klein"
            >
              回到学习 →
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
