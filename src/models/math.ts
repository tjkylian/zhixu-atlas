/**
 * 动态模型的公共数学函数（纯函数，无 DOM 依赖）
 * 所有函数对非法输入返回 NaN 或安全值，不抛异常。
 */

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function fmt(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '—'
  const text = value.toFixed(digits)
  return text === '-0.00' ? '0.00' : text
}

export function linspace(a: number, b: number, count: number): number[] {
  if (count <= 1) return [a]
  const step = (b - a) / (count - 1)
  return Array.from({ length: count }, (_, index) => a + step * index)
}

export function safeDivide(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator)) return NaN
  if (Math.abs(denominator) < 1e-12) return NaN
  return numerator / denominator
}

/** 差商：割线斜率 */
export function secantSlope(
  f: (x: number) => number,
  a: number,
  h: number,
): number {
  return safeDivide(f(a + h) - f(a), h)
}

/** 数值导数（中心差分） */
export function numericDerivative(
  f: (x: number) => number,
  x: number,
  h = 1e-6,
): number {
  return safeDivide(f(x + h) - f(x - h), 2 * h)
}

/** 数值偏导（中心差分） */
export function numericPartial(
  f: (x: number, y: number) => number,
  x: number,
  y: number,
  h = 1e-6,
): number {
  return safeDivide(f(x + h, y) - f(x - h, y), 2 * h)
}

export function riemannSum(
  f: (x: number) => number,
  a: number,
  b: number,
  n: number,
  mode: 'left' | 'right' | 'mid' = 'left',
): number {
  const count = Math.max(1, Math.round(n))
  const width = safeDivide(b - a, count)
  if (!Number.isFinite(width)) return NaN
  let sum = 0
  for (let i = 0; i < count; i += 1) {
    const offset = mode === 'left' ? 0 : mode === 'right' ? 1 : 0.5
    const x = a + (i + offset) * width
    sum += f(x)
  }
  return sum * width
}

/** sin x 的 n 阶泰勒多项式（在 0 处展开） */
export function taylorSin(x: number, order: number): number {
  let sum = 0
  let sign = 1
  for (let k = 0; k <= Math.max(0, Math.floor(order)); k += 1) {
    const power = 2 * k + 1
    sum += (sign * x ** power) / factorial(power)
    sign *= -1
  }
  return sum
}

export function factorial(n: number): number {
  let result = 1
  for (let i = 2; i <= n; i += 1) result *= i
  return result
}

export function normalPdf(x: number, mu = 0, sigma = 1): number {
  if (!(sigma > 0)) return NaN
  const z = (x - mu) / sigma
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI))
}

/** 标准正态分布函数，Abramowitz–Stegun 7.1.26 近似 */
export function normalCdf(x: number, mu = 0, sigma = 1): number {
  if (!(sigma > 0)) return NaN
  const z = (x - mu) / sigma
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2)
  const erf =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) *
      t +
      0.254829592) *
      t) *
      Math.exp(-((z * z) / 2))
  return z >= 0 ? 0.5 * (1 + erf) : 0.5 * (1 - erf)
}

export function binomialPmf(k: number, n: number, p: number): number {
  if (k < 0 || k > n || p < 0 || p > 1) return NaN
  const coefficient =
    factorial(n) / (factorial(k) * factorial(n - k))
  return coefficient * p ** k * (1 - p) ** (n - k)
}

export function bayesPosterior(
  priorA: number,
  sensitivity: number,
  falsePositive: number,
): number {
  const evidence = sensitivity * priorA + falsePositive * (1 - priorA)
  return safeDivide(sensitivity * priorA, evidence)
}

export function det2(a: number, b: number, c: number, d: number): number {
  return a * d - b * c
}

/** 2×2 线性方程组（Cramer 法则），无解时返回 null */
export function solve2x2(
  a: number,
  b: number,
  c: number,
  d: number,
  e: number,
  f: number,
): { x: number; y: number } | null {
  const det = det2(a, b, c, d)
  if (Math.abs(det) < 1e-12) return null
  return { x: (e * d - b * f) / det, y: (a * f - e * c) / det }
}

/** 实对称 2×2 矩阵的特征值（从大到小） */
export function eigen2(
  a: number,
  b: number,
  d: number,
): { l1: number; l2: number } {
  const trace = a + d
  const delta = Math.sqrt(((a - d) / 2) ** 2 + b * b)
  return { l1: trace / 2 + delta, l2: trace / 2 - delta }
}

export function projectScalar(
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  return safeDivide(ax * bx + ay * by, Math.hypot(bx, by))
}

export function rcCharge(t: number, supply: number, r: number, c: number): number {
  if (!(r > 0) || !(c > 0) || t < 0) return NaN
  return supply * (1 - Math.exp(-t / (r * c)))
}

export function rlCurrent(t: number, supply: number, r: number, l: number): number {
  if (!(r > 0) || !(l > 0) || t < 0) return NaN
  return (supply / r) * (1 - Math.exp((-r * t) / l))
}

export function parallel(r1: number, r2: number): number {
  const sum = r1 + r2
  return sum === 0 ? NaN : (r1 * r2) / sum
}

export function theveninDivider(
  supply: number,
  r1: number,
  r2: number,
): { vth: number; rth: number } {
  return { vth: safeDivide(supply * r2, r1 + r2), rth: parallel(r1, r2) }
}

export function firstOrderStep(t: number, gain: number, tau: number): number {
  if (!(tau > 0) || t < 0) return NaN
  return gain * (1 - Math.exp(-t / tau))
}

/**
 * 一阶惯性对象 + PID 的连续闭环稳定性判据。
 *
 * 被控对象 G(s)=1/(τs+1)，单位负反馈，理想 PID（微分作用于测量值）。
 * 闭环特征方程：
 *   (τ + Kd)s² + (1 + Kp)s + Ki = 0
 * 三项系数均为正时，二阶系统稳定。因此在本模型假设下，
 * Kp>0、Ki≥0、Kd≥0、τ>0 即闭环稳定；离散欧拉还要求
 * 步长足够小（本模型固定 dt=0.01 s，远小于最快时间常数）。
 */
export function pidStable(
  kp: number,
  ki: number,
  kd: number,
  tau: number,
): boolean {
  if (![kp, ki, kd, tau].every(Number.isFinite) || !(tau > 0)) return false
  return kp > 0 && ki >= 0 && kd >= 0
}

export interface PidSimulation {
  values: number[]
  /** 连续模型的理论稳定性（Routh 判据） */
  stable: boolean
  /** 末段数值是否已进入稳态 */
  settled: boolean
  diverged: boolean
}

/**
 * 一阶惯性对象 + PID 的闭环阶跃响应。
 *
 * 仿真假设：
 * - 对象 G(s)=1/(τs+1)，输出初值为 0，设定值 r 为常数；
 * - 控制器为理想 PID，微分作用于测量值（避免设定值微分冲击），
 *   并加一阶低通滤波，滤波时间常数取 max(τ/20, 2dt)；
 * - 显式欧拉积分；不对输出做人为区间钳制，只对超出 1e6 的数值
 *   判定为发散并停止采样，避免 Infinity 污染图形与指标。
 */
export function pidResponse(
  steps: number,
  dt: number,
  kp: number,
  ki: number,
  kd: number,
  tau = 0.6,
  setpoint = 1,
): PidSimulation {
  const count = Math.max(1, Math.min(20000, Math.round(steps)))
  const valid =
    [dt, kp, ki, kd, tau, setpoint].every(Number.isFinite) &&
    dt > 0 &&
    tau > 0
  if (!valid) {
    return { values: [], stable: false, settled: false, diverged: true }
  }

  const stable = pidStable(kp, ki, kd, tau)
  const filter = Math.max(tau / 20, dt * 2, 1e-3)
  const values: number[] = []
  let y = 0
  let previousY = 0
  let integral = 0
  let derivative = 0
  let diverged = false

  for (let i = 0; i < count; i += 1) {
    const error = setpoint - y
    integral += error * dt
    // 微分作用于测量值：D ≈ dy/dt，经一阶低通后参与控制
    const rawDerivative = (y - previousY) / dt
    derivative += (rawDerivative - derivative) * (dt / filter)
    const u = kp * error + ki * integral - kd * derivative
    previousY = y
    y += ((u - y) / tau) * dt
    if (!Number.isFinite(y) || Math.abs(y) > 1e6) {
      diverged = true
      break
    }
    values.push(y)
  }

  const window = Math.max(5, Math.round(values.length * 0.05))
  let settled = false
  if (!diverged && values.length >= window * 2) {
    const recent = values.slice(-window)
    const earlier = values.slice(-window * 2, -window)
    const recentMean = recent.reduce((sum, value) => sum + value, 0) / window
    const earlierMean = earlier.reduce((sum, value) => sum + value, 0) / window
    const scale = Math.max(1, Math.abs(recentMean))
    settled =
      Math.abs(recentMean - earlierMean) <= 0.005 * scale &&
      Math.abs(values[values.length - 1] - recentMean) <= 0.02 * scale &&
      Math.abs(recentMean) < 100
  }

  return { values, stable, settled, diverged }
}

export interface PidMetrics {
  peak: number
  /** 仅在响应确实越过稳态值并回落后给出；单调上升时为 null */
  peakTime: number | null
  riseTime: number | null
  settlingTime: number | null
  finalValue: number | null
  overshoot: number | null
  steadyError: number | null
  settled: boolean
  stable: boolean
  diverged: boolean
}

/**
 * 从仿真序列提取指标。
 * 未进入稳态时不返回稳态值、超调量等具有误导性的指标。
 */
export function pidMetrics(
  simulation: PidSimulation,
  dt: number,
  setpoint = 1,
): PidMetrics {
  const values = simulation.values
  const empty: PidMetrics = {
    peak: NaN,
    peakTime: null,
    riseTime: null,
    settlingTime: null,
    finalValue: null,
    overshoot: null,
    steadyError: null,
    settled: false,
    stable: simulation.stable,
    diverged: simulation.diverged,
  }
  if (values.length === 0 || !(dt > 0)) return empty

  let peak = values[0]
  let peakIndex = 0
  values.forEach((value, index) => {
    if (value > peak) {
      peak = value
      peakIndex = index
    }
  })

  const window = Math.max(5, Math.round(values.length * 0.05))
  const tail = values.slice(-window)
  const finalValue = tail.reduce((sum, value) => sum + value, 0) / tail.length
  const settled = simulation.settled
  // 峰值落在稳态窗口内且未高于稳态值时，只说明曲线仍在单调逼近，
  // 不存在真实超调；此时不得报「峰值时间」，也不得用末点冒充峰值。
  const peakInTail = peakIndex >= values.length - window
  const genuineOvershoot =
    settled &&
    finalValue > 1e-6 &&
    !peakInTail &&
    peak > finalValue * (1 + 1e-6)
  const peakTime = genuineOvershoot ? peakIndex * dt : null
  const overshoot = settled
    ? genuineOvershoot
      ? ((peak - finalValue) / finalValue) * 100
      : 0
    : null

  let riseTime: number | null = null
  let settlingTime: number | null = null
  if (settled) {
    const low = 0.1 * finalValue
    const high = 0.9 * finalValue
    const lowIndex = values.findIndex((value) => value >= low)
    const highIndex = values.findIndex((value) => value >= high)
    if (lowIndex >= 0 && highIndex > lowIndex) {
      riseTime = (highIndex - lowIndex) * dt
    }
    const band = Math.max(0.02 * Math.abs(finalValue), 1e-3)
    let index = values.length - 1
    while (
      index >= 0 &&
      Math.abs(values[index] - finalValue) <= band
    ) {
      index -= 1
    }
    settlingTime = index >= 0 ? (index + 1) * dt : 0
  }

  return {
    peak,
    peakTime,
    riseTime,
    settlingTime,
    finalValue: settled ? finalValue : null,
    overshoot,
    steadyError: settled ? setpoint - finalValue : null,
    settled,
    stable: simulation.stable,
    diverged: simulation.diverged,
  }
}

export function projectile(
  t: number,
  v0: number,
  angleDeg: number,
  g = 9.8,
): { x: number; y: number } {
  const angle = (angleDeg * Math.PI) / 180
  return {
    x: v0 * Math.cos(angle) * t,
    y: v0 * Math.sin(angle) * t - 0.5 * g * t * t,
  }
}

export function shm(t: number, amplitude: number, omega: number, phi = 0): number {
  return amplitude * Math.sin(omega * t + phi)
}

export function waveSum(
  x: number,
  t: number,
  amplitude: number,
  k: number,
  omega: number,
  phase = 0,
): number {
  return (
    amplitude * Math.sin(k * x - omega * t) +
    amplitude * Math.sin(k * x - omega * t + phase)
  )
}

export function springEnergy(
  k: number,
  x: number,
  m: number,
  v: number,
): { potential: number; kinetic: number; total: number } {
  const potential = 0.5 * k * x * x
  const kinetic = 0.5 * m * v * v
  return { potential, kinetic, total: potential + kinetic }
}

/** 线性映射：把数据域映射到屏幕坐标 */
export function scaleLinear(
  domain: [number, number],
  range: [number, number],
): (value: number) => number {
  const [d0, d1] = domain
  const [r0, r1] = range
  return (value) =>
    Math.abs(d1 - d0) < 1e-12
      ? r0
      : r0 + ((value - d0) / (d1 - d0)) * (r1 - r0)
}

/** 生成函数曲线路径；越界点断开，避免虚假竖线 */
export function svgFunctionPath(
  f: (x: number) => number,
  xMin: number,
  xMax: number,
  sx: (x: number) => number,
  sy: (y: number) => number,
  steps = 160,
): string {
  let path = ''
  let penDown = false
  for (const x of linspace(xMin, xMax, steps)) {
    const y = f(x)
    if (!Number.isFinite(y) || Math.abs(y) > 1e6) {
      penDown = false
      continue
    }
    const command = penDown ? 'L' : 'M'
    path += `${command}${sx(x).toFixed(2)},${sy(y).toFixed(2)}`
    penDown = true
  }
  return path
}

