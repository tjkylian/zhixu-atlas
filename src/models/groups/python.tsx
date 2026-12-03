/**
 * 计算机与 Python 基础：程序状态可视化模型
 * ----------------------------------------
 * 图形不是数学曲线，而是真实程序状态的投影：
 * 变量表、执行指针、列表格、排序帧。所有读数由状态机/数组计算得出。
 */

import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { ModelComponent, ModelId, ModelProps } from '../types'
import { ModelFrame, Slider, FIG_W, FIG_H } from '../ui'
import { clamp } from '../math'

const PAPER = '#FAF7EF'
const INK = '#1A1A1A'
const BLUE = '#002FA7'
const YELLOW = '#F2C200'
const YELLOW_SOFT = '#F9EFC4'
const BLUE_SOFT = '#DFE5FB'
const RED = '#C93A26'
const RED_SOFT = '#FBE1DA'
const MUTED = 'rgba(26,26,26,0.7)'
const MONO = "'JetBrains Mono', ui-monospace, monospace"

function Stage({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg
      viewBox={`0 0 ${FIG_W} ${FIG_H}`}
      className="block h-auto w-full"
      role="img"
      aria-label={label}
    >
      <rect x={0} y={0} width={FIG_W} height={FIG_H} fill={PAPER} />
      {children}
    </svg>
  )
}

/** 代码块：行号 + 当前执行行高亮（-1 表示尚未执行） */
function CodeBlock({
  x,
  y,
  rows,
  active,
  width = 214,
  step = 15,
}: {
  x: number
  y: number
  rows: string[]
  active: number
  width?: number
  step?: number
}) {
  return (
    <g>
      {rows.map((row, index) => {
        const on = index === active
        return (
          <g key={`${row}-${index}`}>
            {on && (
              <rect
                x={x - 8}
                y={y + index * step - 10}
                width={width}
                height={13}
                fill={YELLOW}
                opacity={0.62}
              />
            )}
            <text
              x={x - 16}
              y={y + index * step}
              fontFamily={MONO}
              fontSize={9.5}
              fill={on ? INK : 'rgba(26,26,26,0.35)'}
              textAnchor="end"
            >
              {index + 1}
            </text>
            <text
              x={x}
              y={y + index * step}
              fontFamily={MONO}
              fontSize={11}
              fill={on ? INK : '#57544A'}
              fontWeight={on ? 700 : 400}
              style={{ whiteSpace: 'pre' }}
            >
              {row}
            </text>
          </g>
        )
      })}
    </g>
  )
}

/** 内存变量框：名字 + 当前绑定值 */
function VarBox({
  x,
  y,
  name,
  value,
  active = false,
  w = 96,
  h = 58,
}: {
  x: number
  y: number
  name: string
  value: string
  active?: boolean
  w?: number
  h?: number
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill={active ? YELLOW : PAPER}
        stroke={active ? BLUE : INK}
        strokeWidth={active ? 2 : 1}
      />
      <text
        x={x + 8}
        y={y + 16}
        fontFamily={MONO}
        fontSize={10}
        fill={active ? INK : MUTED}
        letterSpacing="0.08em"
      >
        {name}
      </text>
      <text
        x={x + w / 2}
        y={y + h - 12}
        textAnchor="middle"
        fontFamily={MONO}
        fontSize={active ? 21 : 18}
        fontWeight={700}
        fill={active ? INK : '#3B3932'}
      >
        {value}
      </text>
    </g>
  )
}

function Arrow({
  x1,
  y1,
  x2,
  y2,
  color = INK,
  dashed = false,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  color?: string
  dashed?: boolean
}) {
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={1.5}
        strokeDasharray={dashed ? '3 3' : undefined}
      />
      <polygon
        points="0,0 -6,3 -6,-3"
        fill={color}
        transform={`translate(${x2} ${y2}) rotate(${angle})`}
      />
    </g>
  )
}

function StepButton({
  onClick,
  disabled,
  label = '下一步',
}: {
  onClick: () => void
  disabled?: boolean
  label?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="min-h-[34px] border-2 border-ink bg-ink px-2.5 py-1 font-mono text-[12px] text-paper transition-colors hover:bg-klein disabled:cursor-not-allowed disabled:border-ink/25 disabled:bg-transparent disabled:text-ink-muted"
    >
      {label} ›
    </button>
  )
}

function AltButton({
  onClick,
  label,
}: {
  onClick: () => void
  label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-[34px] border border-ink/40 px-2 py-1 font-mono text-[12px] text-ink-soft transition-colors hover:border-ink hover:bg-yellow"
    >
      {label}
    </button>
  )
}

/** M-38 变量与赋值 */
const ASSIGN_FRAMES = [
  { x: null, y: null },
  { x: 3, y: null },
  { x: 3, y: 4 },
  { x: 5, y: 4 },
] as const

function PyAssignment({ meta, compact }: ModelProps) {
  const [step, setStep] = useState(0)
  const safeStep = clamp(step, 0, ASSIGN_FRAMES.length - 1)
  const frame = ASSIGN_FRAMES[safeStep]
  const activeLine = safeStep === 0 ? -1 : safeStep - 1

  const notes = [
    '尚未执行：名字 x、y 都还没有绑定对象。',
    'x = 3：右侧求值为 3，名字 x 绑定到这个整数对象。',
    'y = x + 1：先读取 x 的当前值 3，算出 4，再绑定给 y。',
    'x = 5：x 改绑到新对象 5；y 仍指向 4，不会被改动。',
  ]

  const showXValue = frame.x === null ? '—' : String(frame.x)
  const showYValue = frame.y === null ? '—' : String(frame.y)

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={() => setStep(0)}
      note="赋值不是数学等式：x = 5 是把名字重新绑定到新对象，而不是声明 x 恒等于 5。"
      controls={
        <>
          <StepButton
            onClick={() => setStep((value) => clamp(value + 1, 0, ASSIGN_FRAMES.length - 1))}
            disabled={safeStep >= ASSIGN_FRAMES.length - 1}
          />
          <span className="font-mono text-[12px] text-ink-muted">
            第 {safeStep} / {ASSIGN_FRAMES.length - 1} 步
          </span>
        </>
      }
      readouts={[
        { label: 'x', value: showXValue },
        { label: 'y', value: showYValue },
        { label: '当前行', value: activeLine < 0 ? '—' : String(activeLine + 1) },
      ]}
    >
      <Stage label="变量与赋值的内存绑定过程">
        <text x={26} y={28} fontFamily={MONO} fontSize={10} fill={MUTED} letterSpacing="0.12em">
          SOURCE
        </text>
        <CodeBlock
          x={54}
          y={62}
          rows={['x = 3', 'y = x + 1', 'x = 5']}
          active={activeLine}
          width={182}
          step={22}
        />
        <text x={286} y={28} fontFamily={MONO} fontSize={10} fill={MUTED} letterSpacing="0.12em">
          NAMESPACE
        </text>
        <VarBox
          x={286}
          y={46}
          name="x"
          value={showXValue}
          active={activeLine === 0 || activeLine === 2}
        />
        <VarBox
          x={396}
          y={46}
          name="y"
          value={showYValue}
          active={activeLine === 1}
        />
        {safeStep >= 2 && (
          <text x={286} y={124} fontFamily={MONO} fontSize={9.5} fill={BLUE}>
            y 的值来自 x 的当前值 3
          </text>
        )}
        {safeStep === 3 && (
          <text x={286} y={138} fontFamily={MONO} fontSize={9.5} fill={RED}>
            x 改绑 5，旧对象 3 失去引用
          </text>
        )}

        <rect
          x={26}
          y={168}
          width={468}
          height={62}
          fill={YELLOW_SOFT}
          stroke="rgba(26,26,26,0.28)"
        />
        <text x={38} y={186} fontFamily={MONO} fontSize={10} fill={MUTED} letterSpacing="0.1em">
          执行说明
        </text>
        <text x={38} y={204} fontFamily={MONO} fontSize={11} fill={INK}>
          {notes[safeStep]}
        </text>
        <text x={38} y={220} fontFamily={MONO} fontSize={10.5} fill="#57544A">
          {safeStep === 0
            ? '右侧先求值 → 左侧再绑定'
            : safeStep === 1
              ? 'x → 3'
              : safeStep === 2
                ? 'y = x + 1 = 3 + 1 = 4'
                : 'x → 5（旧值 3 被替换）'}
        </text>
      </Stage>
    </ModelFrame>
  )
}

/** M-39 条件分支执行流程 */
function PyBranch({ meta, compact }: ModelProps) {
  const [rawScore, setRawScore] = useState(72)
  const score = Math.round(clamp(rawScore, 0, 100))
  const first = score < 60
  const second = !first && score < 85
  const third = !first && !second
  const grade = first ? '不及格' : second ? '及格' : '优秀'
  const hitRow = first ? 0 : second ? 1 : 2

  const rows = [
    { cond: 'score < 60', body: "grade = '不及格'", hit: first, reached: true },
    { cond: 'score < 85', body: "grade = '及格'", hit: second, reached: !first },
    { cond: 'else', body: "grade = '优秀'", hit: third, reached: !first && !second },
  ]

  const rowTop = (index: number) => 44 + index * 40
  const rowCenter = (index: number) => rowTop(index) + 17

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={() => setRawScore(72)}
      note="if / elif / else 自上而下逐条判断：某条为 True 就执行该分支并跳出整条链，后续条件不再求值。"
      controls={
        <Slider
          label="score 分数"
          value={score}
          min={0}
          max={100}
          step={1}
          unit=" 分"
          onChange={setRawScore}
        />
      }
      readouts={[
        { label: 'score', value: String(score) },
        { label: '求值条件', value: String(rows.filter((row) => row.reached).length) },
        { label: 'grade', value: grade },
      ]}
    >
      <Stage label="条件分支的执行路径">
        <text x={26} y={28} fontFamily={MONO} fontSize={10} fill={MUTED} letterSpacing="0.12em">
          SOURCE
        </text>
        <CodeBlock
          x={52}
          y={58}
          rows={[
            'if score < 60:',
            "    grade = '不及格'",
            'elif score < 85:',
            "    grade = '及格'",
            'else:',
            "    grade = '优秀'",
          ]}
          active={hitRow === 0 ? 1 : hitRow === 1 ? 3 : 5}
          width={198}
        />
        <text x={264} y={28} fontFamily={MONO} fontSize={10} fill={MUTED} letterSpacing="0.12em">
          FLOW · 命中即停
        </text>

        <line x1={264} y1={40} x2={264} y2={204} stroke="rgba(26,26,26,0.2)" />
        {rows.map((row, index) => (
          <line
            key={`stub-${row.cond}`}
            x1={276}
            y1={rowCenter(index)}
            x2={264}
            y2={rowCenter(index)}
            stroke="rgba(26,26,26,0.2)"
          />
        ))}

        {rows.map((row, index) => {
          const y = rowTop(index)
          const status = row.hit
            ? row.cond === 'else'
              ? 'else 命中'
              : 'True'
            : row.reached
              ? 'False'
              : '跳过'
          return (
            <g key={row.cond}>
              <rect
                x={276}
                y={y}
                width={228}
                height={34}
                fill={row.hit ? YELLOW : PAPER}
                stroke={row.hit ? BLUE : 'rgba(26,26,26,0.4)'}
                strokeWidth={row.hit ? 2 : 1}
                strokeDasharray={row.reached ? undefined : '4 3'}
              />
              <text
                x={284}
                y={y + 14}
                fontFamily={MONO}
                fontSize={11}
                fontWeight={row.hit ? 700 : 400}
                fill={row.reached ? INK : MUTED}
              >
                {row.cond}
              </text>
              <text
                x={284}
                y={y + 27}
                fontFamily={MONO}
                fontSize={10}
                fill={row.reached ? '#57544A' : 'rgba(26,26,26,0.35)'}
              >
                {row.body}
              </text>
              <text
                x={496}
                y={y + 14}
                textAnchor="end"
                fontFamily={MONO}
                fontSize={10}
                fontWeight={row.hit ? 700 : 400}
                fill={row.hit ? BLUE : row.reached ? MUTED : 'rgba(26,26,26,0.3)'}
              >
                {status}
              </text>
            </g>
          )
        })}

        <line
          x1={264}
          y1={rowCenter(hitRow)}
          x2={264}
          y2={204}
          stroke={BLUE}
          strokeWidth={2}
        />
        <line
          x1={276}
          y1={rowCenter(hitRow)}
          x2={264}
          y2={rowCenter(hitRow)}
          stroke={BLUE}
          strokeWidth={2}
        />
        <Arrow x1={264} y1={204} x2={274} y2={204} color={BLUE} />

        <rect x={26} y={156} width={106} height={52} fill={PAPER} stroke={INK} />
        <text x={34} y={172} fontFamily={MONO} fontSize={10} fill={MUTED}>
          score
        </text>
        <text
          x={79}
          y={198}
          textAnchor="middle"
          fontFamily={MONO}
          fontSize={20}
          fontWeight={700}
          fill={INK}
        >
          {score}
        </text>

        <rect x={276} y={178} width={228} height={52} fill={BLUE_SOFT} stroke={BLUE} strokeWidth={2} />
        <text x={288} y={196} fontFamily={MONO} fontSize={10} fill={INK}>
          grade =
        </text>
        <text x={288} y={218} fontFamily={MONO} fontSize={17} fontWeight={700} fill={INK}>
          &apos;{grade}&apos;
        </text>
        <text x={496} y={214} textAnchor="end" fontFamily={MONO} fontSize={9.5} fill={BLUE}>
          仅执行第 {hitRow + 1} 支
        </text>
      </Stage>
    </ModelFrame>
  )
}

/** M-40 循环执行过程 */
function PyLoop({ meta, compact }: ModelProps) {
  const [rawN, setRawN] = useState(5)
  const n = Math.round(clamp(rawN, 1, 10))
  const [rawStep, setRawStep] = useState(0)

  const trace = useMemo(() => {
    const rows: Array<{ i: number | null; total: number; line: number }> = [
      { i: null, total: 0, line: 0 },
    ]
    let total = 0
    for (let i = 0; i < n; i += 1) {
      total += i
      rows.push({ i, total, line: 2 })
    }
    rows.push({ i: null, total, line: 3 })
    return rows
  }, [n])

  const step = clamp(rawStep, 0, trace.length - 1)
  const frame = trace[step]
  const finalTotal = trace[trace.length - 1].total
  const barRatio = finalTotal > 0 ? clamp(frame.total / finalTotal, 0, 1) : 0
  const finished = step === trace.length - 1

  const changeN = (value: number) => {
    const nextN = Math.round(clamp(value, 1, 10))
    setRawN(nextN)
    setRawStep((current) => clamp(current, 0, nextN + 1))
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={() => {
        setRawN(5)
        setRawStep(0)
      }}
      note="每一轮先取 i 的值，再把 i 累加进 total，然后 i 自增回到条件判断；range(n) 不含 n。"
      controls={
        <>
          <Slider
            label="n = range(n)"
            value={n}
            min={1}
            max={10}
            step={1}
            unit=" 轮"
            onChange={changeN}
          />
          <StepButton
            onClick={() => setRawStep((value) => clamp(value + 1, 0, trace.length - 1))}
            disabled={finished}
          />
          <AltButton onClick={() => setRawStep(0)} label="重来" />
        </>
      }
      readouts={[
        { label: 'i', value: frame.i === null ? '—' : String(frame.i) },
        { label: 'total', value: String(frame.total) },
        { label: 'n', value: String(n) },
      ]}
    >
      <Stage label="for 循环的迭代轨迹">
        <text x={26} y={28} fontFamily={MONO} fontSize={10} fill={MUTED} letterSpacing="0.12em">
          SOURCE
        </text>
        <CodeBlock
          x={52}
          y={60}
          rows={['total = 0', 'for i in range(n):', '    total += i', 'print(total)']}
          active={frame.line}
          width={204}
          step={18}
        />
        <text x={270} y={28} fontFamily={MONO} fontSize={10} fill={MUTED} letterSpacing="0.12em">
          STATE
        </text>
        <VarBox
          x={270}
          y={42}
          name="i"
          value={frame.i === null ? '—' : String(frame.i)}
          w={92}
          h={52}
          active={frame.i !== null}
        />
        <VarBox x={374} y={42} name="total" value={String(frame.total)} w={116} h={52} active />

        <text x={270} y={110} fontFamily={MONO} fontSize={10} fill={MUTED} letterSpacing="0.1em">
          迭代轨迹（点格子跳转）
        </text>
        {Array.from({ length: n }, (_, k) => {
          const cell = trace[k + 1]
          const col = k % 5
          const row = Math.floor(k / 5)
          const x = 270 + col * 48
          const y = 118 + row * 28
          const isCurrent = step === k + 1
          const isDone = step > k + 1
          return (
            <g
              key={`iter-${k}`}
              onClick={() => setRawStep(k + 1)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={x}
                y={y}
                width={43}
                height={24}
                fill={isCurrent ? YELLOW : isDone ? BLUE_SOFT : PAPER}
                stroke={isCurrent ? BLUE : 'rgba(26,26,26,0.35)'}
                strokeWidth={isCurrent ? 2 : 1}
              />
              <text x={x + 5} y={y + 9.5} fontFamily={MONO} fontSize={9.5} fill={MUTED}>
                i={cell.i ?? 0}
              </text>
              <text
                x={x + 5}
                y={y + 19.5}
                fontFamily={MONO}
                fontSize={10}
                fontWeight={700}
                fill={INK}
              >
                Σ{cell.total}
              </text>
            </g>
          )
        })}

        <text x={270} y={196} fontFamily={MONO} fontSize={9.5} fill={MUTED}>
          累加进度
        </text>
        <rect x={318} y={188} width={182} height={9} fill="rgba(26,26,26,0.1)" />
        <rect x={318} y={188} width={182 * barRatio} height={9} fill={BLUE} />
        <text x={318} y={210} fontFamily={MONO} fontSize={10} fill={INK}>
          0+1+…+(n−1) = {finalTotal}
        </text>

        <rect x={26} y={168} width={212} height={54} fill={PAPER} stroke={finished ? BLUE : 'rgba(26,26,26,0.3)'} strokeWidth={finished ? 2 : 1} />
        <text x={36} y={184} fontFamily={MONO} fontSize={10} fill={MUTED}>
          终端输出 print(total)
        </text>
        <text
          x={36}
          y={208}
          fontFamily={MONO}
          fontSize={finished ? 20 : 11}
          fontWeight={700}
          fill={finished ? INK : MUTED}
        >
          {finished ? String(finalTotal) : '— 尚未执行'}
        </text>
        <text x={26} y={240} fontFamily={MONO} fontSize={10} fill="#57544A">
          第 {step} / {trace.length - 1} 步 · 每轮 total 都加上当前的 i
        </text>
      </Stage>
    </ModelFrame>
  )
}

/** M-41 列表与索引 */
const LIST_DEFAULT = [12, 27, 5, 41, 8]
const CELL_W = 62
const CELL_GAP = 10
const CELL_Y = 76
const CELL_X0 = 85

function PyListIndex({ meta, compact }: ModelProps) {
  const [values, setValues] = useState<number[]>(LIST_DEFAULT)
  const [rawIndex, setRawIndex] = useState(0)
  const index = clamp(rawIndex, 0, values.length - 1)
  const value = values[index]
  const negative = index - values.length
  const tail = values.slice(index)

  const select = (target: number) => setRawIndex(clamp(target, 0, values.length - 1))

  const bump = (target: number, delta: number) => {
    setValues((current) =>
      current.map((item, position) =>
        position === target ? clamp(item + delta, 0, 99) : item,
      ),
    )
    select(target)
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={() => {
        setValues(LIST_DEFAULT)
        setRawIndex(0)
      }}
      note="索引从 0 开始，负索引从末尾倒着数：lst[-1] 就是最后一个元素。点格子选中，点格子底部的 −/+ 改值。"
      controls={
        <Slider
          label="索引 i"
          value={index}
          min={0}
          max={values.length - 1}
          step={1}
          onChange={setRawIndex}
        />
      }
      readouts={[
        { label: 'lst[i]', value: String(value) },
        { label: '负索引', value: String(negative) },
        { label: 'len(lst)', value: String(values.length) },
        { label: '切片', value: `[${tail.join(', ')}]` },
      ]}
    >
      <Stage label="列表元素与正负索引">
        <text x={26} y={28} fontFamily={MONO} fontSize={10} fill={MUTED} letterSpacing="0.12em">
          lst = [{values.join(', ')}]
        </text>
        <text x={494} y={28} textAnchor="end" fontFamily={MONO} fontSize={10} fill={MUTED}>
          len = {values.length}
        </text>

        {values.map((item, position) => {
          const x = CELL_X0 + position * (CELL_W + CELL_GAP)
          const on = position === index
          return (
            <g key={`cell-${position}`} onClick={() => select(position)} style={{ cursor: 'pointer' }}>
              <text
                x={x + CELL_W / 2}
                y={66}
                textAnchor="middle"
                fontFamily={MONO}
                fontSize={10}
                fontWeight={on ? 700 : 400}
                fill={on ? BLUE : MUTED}
              >
                {position - values.length}
              </text>
              <rect
                x={x}
                y={CELL_Y}
                width={CELL_W}
                height={54}
                fill={on ? YELLOW : PAPER}
                stroke={on ? BLUE : INK}
                strokeWidth={on ? 2 : 1}
              />
              <text
                x={x + CELL_W / 2}
                y={CELL_Y + 26}
                textAnchor="middle"
                fontFamily={MONO}
                fontSize={17}
                fontWeight={700}
                fill={INK}
              >
                {item}
              </text>
              <g onClick={(event) => { event.stopPropagation(); bump(position, -1) }}>
                <rect x={x + 4} y={CELL_Y + 34} width={16} height={14} fill={PAPER} stroke="rgba(26,26,26,0.35)" />
                <text x={x + 12} y={CELL_Y + 44} textAnchor="middle" fontFamily={MONO} fontSize={10} fill={INK}>
                  −
                </text>
              </g>
              <g onClick={(event) => { event.stopPropagation(); bump(position, 1) }}>
                <rect x={x + CELL_W - 20} y={CELL_Y + 34} width={16} height={14} fill={PAPER} stroke="rgba(26,26,26,0.35)" />
                <text x={x + CELL_W - 12} y={CELL_Y + 44} textAnchor="middle" fontFamily={MONO} fontSize={10} fill={INK}>
                  +
                </text>
              </g>
              <text
                x={x + CELL_W / 2}
                y={146}
                textAnchor="middle"
                fontFamily={MONO}
                fontSize={10}
                fontWeight={on ? 700 : 400}
                fill={on ? BLUE : MUTED}
              >
                {position}
              </text>
              {on && (
                <g>
                  <line x1={x + CELL_W - 6} y1={132} x2={x + CELL_W - 6} y2={156} stroke={BLUE} strokeWidth={2} />
                  <polygon points={`${x + CELL_W - 6},158 ${x + CELL_W - 10},152 ${x + CELL_W - 2},152`} fill={BLUE} />
                </g>
              )}
            </g>
          )
        })}

        <rect x={26} y={166} width={468} height={64} fill={BLUE_SOFT} stroke="rgba(26,26,26,0.3)" />
        <text x={38} y={185} fontFamily={MONO} fontSize={10} fill={INK} fontWeight={700}>
          lst[{index}] = {value}
          <tspan fill={MUTED} fontWeight={400}>　·　lst[{negative}] 是同一元素</tspan>
        </text>
        <text x={38} y={204} fontFamily={MONO} fontSize={10.5} fill={INK}>
          lst[{index}:] = [{tail.join(', ')}]
        </text>
        <text x={38} y={221} fontFamily={MONO} fontSize={10} fill="#57544A">
          正索引 0 … {values.length - 1}　|　负索引 {negative} … −1　|　越界 {values.length} 会抛 IndexError
        </text>
      </Stage>
    </ModelFrame>
  )
}

/** M-42 排序算法执行过程（真实的冒泡排序帧序列） */
interface SortFrame {
  arr: number[]
  i: number
  j: number
  pair: [number, number] | null
  swapped: boolean
  comparisons: number
  swaps: number
  sorted: number
  line: number
}

function buildBubbleFrames(input: number[]): SortFrame[] {
  const arr = [...input]
  const n = arr.length
  const frames: SortFrame[] = [
    {
      arr: [...arr],
      i: 0,
      j: 0,
      pair: null,
      swapped: false,
      comparisons: 0,
      swaps: 0,
      sorted: 0,
      line: 0,
    },
  ]
  let comparisons = 0
  let swaps = 0
  for (let i = 0; i < n - 1; i += 1) {
    let passSwapped = false
    for (let j = 0; j < n - 1 - i; j += 1) {
      comparisons += 1
      const willSwap = arr[j] > arr[j + 1]
      if (willSwap) {
        const temp = arr[j]
        arr[j] = arr[j + 1]
        arr[j + 1] = temp
        swaps += 1
        passSwapped = true
      }
      frames.push({
        arr: [...arr],
        i,
        j,
        pair: [j, j + 1],
        swapped: willSwap,
        comparisons,
        swaps,
        sorted: i,
        line: willSwap ? 3 : 2,
      })
    }
    frames.push({
      arr: [...arr],
      i,
      j: -1,
      pair: null,
      swapped: passSwapped,
      comparisons,
      swaps,
      sorted: passSwapped ? i + 1 : n,
      line: 1,
    })
    if (!passSwapped) break
  }
  return frames
}

const SORT_PRESETS = [
  [5, 2, 9, 1, 7, 3],
  [8, 6, 4, 3, 2, 1],
  [2, 4, 6, 8, 9, 7],
]

function PySorting({ meta, compact }: ModelProps) {
  const [presetIndex, setPresetIndex] = useState(0)
  const [rawStep, setRawStep] = useState(0)
  const frames = useMemo(() => buildBubbleFrames(SORT_PRESETS[presetIndex]), [presetIndex])
  const step = clamp(rawStep, 0, frames.length - 1)
  const frame = frames[step]
  const maxValue = Math.max(1, ...SORT_PRESETS[presetIndex])
  const ordered = frame.arr.every((item, k) => k === 0 || frame.arr[k - 1] <= item)
  const done = step === frames.length - 1

  const barW = 54
  const gap = 16
  const x0 = 58
  const baseY = 210
  const centerOf = (k: number) => x0 + k * (barW + gap) + barW / 2
  const sortedFrom = frame.arr.length - frame.sorted

  const changePreset = () => {
    setPresetIndex((current) => (current + 1) % SORT_PRESETS.length)
    setRawStep(0)
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={() => {
        setPresetIndex(0)
        setRawStep(0)
      }}
      note="冒泡排序：相邻两两比较，逆序就交换；每轮结束最大值沉到末尾，尾部有序区逐轮扩大。"
      controls={
        <>
          <Slider
            label="进度"
            value={step}
            min={0}
            max={frames.length - 1}
            step={1}
            unit=" 步"
            onChange={setRawStep}
          />
          <StepButton
            onClick={() => setRawStep((value) => clamp(value + 1, 0, frames.length - 1))}
            disabled={done}
          />
          <AltButton onClick={changePreset} label="换一组" />
        </>
      }
      readouts={[
        { label: 'step', value: `${step}/${frames.length - 1}` },
        { label: '比较', value: String(frame.comparisons) },
        { label: '交换', value: String(frame.swaps) },
        { label: '有序区', value: String(frame.sorted) },
      ]}
    >
      <Stage label="冒泡排序的比较、交换与有序区增长">
        <CodeBlock
          x={52}
          y={52}
          rows={[
            'for i in range(len(a)-1):',
            '  for j in range(len(a)-1-i):',
            '    if a[j] > a[j+1]:',
            '      swap(a, j, j+1)',
          ]}
          active={frame.line}
          width={218}
        />

        <text x={286} y={50} fontFamily={MONO} fontSize={10} fill={MUTED} letterSpacing="0.1em">
          BUBBLE · 升序
        </text>
        <text x={286} y={66} fontFamily={MONO} fontSize={11} fill={INK}>
          比较 {frame.comparisons} · 交换 {frame.swaps}
        </text>
        <text x={286} y={82} fontFamily={MONO} fontSize={10.5} fill={INK}>
          第 {frame.i + 1} 轮 · 有序区 {frame.sorted}
        </text>
        <text
          x={286}
          y={98}
          fontFamily={MONO}
          fontSize={10.5}
          fontWeight={700}
          fill={frame.pair ? (frame.swapped ? RED : BLUE) : MUTED}
        >
          {frame.pair
            ? frame.swapped
              ? `比较 a[${frame.pair[0]}],a[${frame.pair[1]}] → 交换`
              : `比较 a[${frame.pair[0]}],a[${frame.pair[1]}] → 不动`
            : '本轮结束，扫描下一轮'}
        </text>
        <text x={494} y={50} textAnchor="end" fontFamily={MONO} fontSize={10} fill={MUTED}>
          数组 {(presetIndex + 1)}/{SORT_PRESETS.length}
        </text>

        <line x1={26} y1={baseY} x2={494} y2={baseY} stroke={INK} strokeWidth={1} />
        {frame.arr.map((item, k) => {
          const x = x0 + k * (barW + gap)
          const height = 10 + (item / maxValue) * 80
          const inPair = frame.pair !== null && (k === frame.pair[0] || k === frame.pair[1])
          const inSorted = k >= sortedFrom
          const fill = inPair ? (frame.swapped ? RED_SOFT : YELLOW) : inSorted ? BLUE_SOFT : PAPER
          const stroke = inPair ? (frame.swapped ? RED : BLUE) : inSorted ? BLUE : INK
          return (
            <g key={`bar-${k}`}>
              <rect
                x={x}
                y={baseY - height}
                width={barW}
                height={height}
                fill={fill}
                stroke={stroke}
                strokeWidth={inPair ? 2 : 1}
              />
              <text
                x={x + barW / 2}
                y={baseY - height - 5}
                textAnchor="middle"
                fontFamily={MONO}
                fontSize={10.5}
                fontWeight={700}
                fill={INK}
              >
                {item}
              </text>
              <text
                x={x + barW / 2}
                y={baseY + 12}
                textAnchor="middle"
                fontFamily={MONO}
                fontSize={9.5}
                fill={inSorted ? BLUE : MUTED}
              >
                {k}
              </text>
            </g>
          )
        })}

        {frame.pair && (
          <g>
            <text
              x={centerOf(frame.pair[0])}
              y={baseY + 24}
              textAnchor="middle"
              fontFamily={MONO}
              fontSize={10}
              fontWeight={700}
              fill={RED}
            >
              j
            </text>
            <text
              x={centerOf(frame.pair[1])}
              y={baseY + 24}
              textAnchor="middle"
              fontFamily={MONO}
              fontSize={10}
              fill={RED}
            >
              j+1
            </text>
          </g>
        )}

        <text
          x={26}
          y={248}
          fontFamily={MONO}
          fontSize={10.5}
          fontWeight={700}
          fill={ordered ? BLUE : MUTED}
        >
          {done
            ? ordered
              ? `完成：a = [${frame.arr.join(', ')}] 已升序`
              : '未完成'
            : `当前 ${step} / ${frames.length - 1} 步 · 未排序`}
        </text>
        <text x={494} y={248} textAnchor="end" fontFamily={MONO} fontSize={10} fill={MUTED}>
          a = [{frame.arr.join(', ')}]
        </text>
      </Stage>
    </ModelFrame>
  )
}

export const COMPONENTS: Partial<Record<ModelId, ModelComponent>> = {
  'py-assignment': PyAssignment,
  'py-branch': PyBranch,
  'py-loop': PyLoop,
  'py-list-index': PyListIndex,
  'py-sorting': PySorting,
}
