import { useEffect, useRef, useState } from 'react'
import { IconConcept, IconFormula, IconGraph, IconSearch } from './icons'
import { cn } from '../lib/utils'

export interface SlashMenuItem {
  key: string
  label: string
  hint: string
  icon: 'formula' | 'concept' | 'graph' | 'search'
  run: () => void
}

interface SlashMenuProps {
  items: SlashMenuItem[]
  activeIndex: number
  position: { left: number; top: number }
  query: string
  onHover: (index: number) => void
  onPick: (item: SlashMenuItem) => void
}

function ItemIcon({ icon }: { icon: SlashMenuItem['icon'] }) {
  if (icon === 'formula') return <IconFormula size={13} />
  if (icon === 'concept') return <IconConcept size={13} />
  if (icon === 'graph') return <IconGraph size={13} />
  return <IconSearch size={13} />
}

/**
 * 斜杠快捷菜单：定位在光标附近，键盘由编辑器统一处理。
 * 移动端自动落到底部，避免遮挡输入光标。
 */
export function SlashMenu({
  items,
  activeIndex,
  position,
  query,
  onHover,
  onPick,
}: SlashMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window === 'undefined' ? false : window.innerWidth >= 768,
  )

  useEffect(() => {
    const query$ = window.matchMedia('(min-width: 768px)')
    const sync = () => setIsDesktop(query$.matches)
    sync()
    query$.addEventListener('change', sync)
    return () => query$.removeEventListener('change', sync)
  }, [])

  const style = isDesktop
    ? {
        left: Math.max(12, Math.min(position.left, window.innerWidth - 312)),
        top: Math.max(12, Math.min(position.top + 6, window.innerHeight - 272)),
      }
    : undefined

  return (
    <div
      ref={menuRef}
      className={cn(
        'fixed z-50 atlas-pop',
        isDesktop ? 'w-[300px]' : 'inset-x-3 bottom-3',
      )}
      style={style}
      role="listbox"
      aria-label="快捷插入"
    >
      <div className="border-2 border-ink bg-surface shadow-sheet">
        <div className="flex items-center justify-between gap-2 border-b border-ink/20 px-2.5 py-1.5">
          <span className="font-mono text-[12px] uppercase tracking-[0.16em] text-ink-muted">
            / 快捷插入
          </span>
          <span className="truncate text-[12.5px] text-ink-muted">
            {query ? `筛选：${query}` : '↑↓ 选择 · Enter 确认'}
          </span>
        </div>
        <div className="p-1">
          {items.map((item, index) => (
            <button
              key={item.key}
              type="button"
              role="option"
              aria-selected={index === activeIndex}
              onMouseEnter={() => onHover(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onPick(item)}
              className={cn(
                'flex w-full items-start gap-2 border-l-2 px-2 py-1.5 text-left transition-colors',
                index === activeIndex
                  ? 'border-l-klein bg-klein-soft/45'
                  : 'border-l-transparent hover:bg-paper/70',
              )}
            >
              <span
                className={cn(
                  'mt-0.5 shrink-0',
                  index === activeIndex ? 'text-klein' : 'text-ink-muted',
                )}
              >
                <ItemIcon icon={item.icon} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] text-ink">
                  {item.label}
                </span>
                <span className="mt-0.5 block truncate text-[12.5px] text-ink-muted">
                  {item.hint}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
