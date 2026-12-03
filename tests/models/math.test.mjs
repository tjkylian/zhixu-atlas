/**
 * 动态模型数学函数的独立测试。
 * 运行：node tests/models/math.test.mjs
 * 只依赖 Node 内置能力，不引入测试框架。
 */
import assert from 'node:assert/strict'
import {
  bayesPosterior,
  binomialPmf,
  clamp,
  det2,
  eigen2,
  factorial,
  firstOrderStep,
  linspace,
  normalCdf,
  normalPdf,
  numericDerivative,
  numericPartial,
  parallel,
  pidMetrics,
  pidResponse,
  pidStable,
  projectile,
  projectScalar,
  rcCharge,
  riemannSum,
  rlCurrent,
  safeDivide,
  scaleLinear,
  secantSlope,
  shm,
  solve2x2,
  springEnergy,
  svgFunctionPath,
  taylorSin,
  theveninDivider,
  waveSum,
} from '../../src/models/math.ts'

let passed = 0
const failures = []

function check(name, fn) {
  try {
    fn()
    passed += 1
  } catch (error) {
    failures.push(`${name}: ${error.message}`)
  }
}

function near(actual, expected, tolerance, label) {
  if (!Number.isFinite(actual)) {
    throw new Error(`${label} 不是有限数值：${actual}`)
  }
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label} 期望 ${expected}，实际 ${actual}`,
  )
}

check('clamp 限制区间并处理 NaN', () => {
  assert.equal(clamp(5, 0, 1), 1)
  assert.equal(clamp(-5, 0, 1), 0)
  assert.equal(clamp(NaN, 0, 1), 0)
})

check('safeDivide 除零返回 NaN 而不是 Infinity', () => {
  assert.ok(Number.isNaN(safeDivide(1, 0)))
  assert.equal(safeDivide(6, 3), 2)
})

check('割线斜率逼近 x² 在 1 处的导数 2', () => {
  near(secantSlope((x) => x * x, 1, 1e-4), 2, 3e-4, '割线斜率')
})

check('中心差分求 sin 在 0 处的导数 ≈ 1', () => {
  near(numericDerivative(Math.sin, 0), 1, 1e-5, '数值导数')
})

check('偏导数 ∂(x²+y²)/∂x = 2x', () => {
  near(
    numericPartial((x, y) => x * x + y * y, 1.5, 2),
    3,
    1e-4,
    '偏导数',
  )
})

check('黎曼和收敛到 ∫₀²(x²+1)dx = 14/3', () => {
  near(riemannSum((x) => x * x + 1, 0, 2, 4000), 14 / 3, 1e-2, '黎曼和')
})

check('sin 的 9 阶泰勒多项式逼近 sin(2)', () => {
  near(taylorSin(2, 9), Math.sin(2), 1e-6, '泰勒展开')
  assert.equal(taylorSin(0.5, 0), 0.5)
})

check('阶乘', () => {
  assert.equal(factorial(0), 1)
  assert.equal(factorial(5), 120)
})

check('正态分布密度与分布函数', () => {
  near(normalPdf(0), 1 / Math.sqrt(2 * Math.PI), 1e-9, '标准正态密度')
  near(normalCdf(0), 0.5, 1e-9, 'Φ(0)')
  near(normalCdf(1.96), 0.975, 2e-3, 'Φ(1.96)')
  assert.ok(Number.isNaN(normalCdf(0, 0, 0)))
})

check('二项分布概率和为 1', () => {
  let sum = 0
  for (let k = 0; k <= 10; k += 1) sum += binomialPmf(k, 10, 0.3)
  near(sum, 1, 1e-9, 'Σ pmf')
  near(binomialPmf(0, 10, 0.5), 1 / 1024, 1e-12, 'P(X=0)')
  assert.ok(Number.isNaN(binomialPmf(11, 10, 0.5)))
})

check('贝叶斯后验 P(H|E)', () => {
  near(bayesPosterior(0.01, 0.99, 0.05), 1 / 6, 1e-9, '后验概率')
})

check('二阶行列式与线性方程组', () => {
  assert.equal(det2(1, 2, 3, 4), -2)
  const solution = solve2x2(1, 1, 1, -1, 3, 1)
  assert.ok(solution)
  near(solution.x, 2, 1e-12, 'x')
  near(solution.y, 1, 1e-12, 'y')
  assert.equal(solve2x2(1, 1, 2, 2, 1, 3), null)
})

check('实对称 2×2 矩阵特征值', () => {
  const { l1, l2 } = eigen2(2, 1, 2)
  near(l1, 3, 1e-12, 'λ1')
  near(l2, 1, 1e-12, 'λ2')
})

check('投影长度与零向量保护', () => {
  near(projectScalar(1, 0, 2, 0), 1, 1e-12, '投影')
  near(projectScalar(0, 2, 3, 0), 0, 1e-12, '垂直投影')
  assert.ok(Number.isNaN(projectScalar(1, 1, 0, 0)))
})

check('RC 充电到 τ 时刻为 63.2%', () => {
  near(rcCharge(1, 10, 1, 1), 10 * (1 - Math.exp(-1)), 1e-12, 'u_C(τ)')
  assert.ok(Number.isNaN(rcCharge(-1, 10, 1, 1)))
})

check('RL 电流到 τ 时刻为 63.2%', () => {
  near(rlCurrent(1, 10, 2, 2), 5 * (1 - Math.exp(-1)), 1e-12, 'i(τ)')
  assert.ok(Number.isNaN(rlCurrent(1, 10, 0, 2)))
})

check('并联电阻与戴维南等效', () => {
  near(parallel(2, 2), 1, 1e-12, '并联')
  assert.ok(Number.isNaN(parallel(0, 0)))
  const { vth, rth } = theveninDivider(10, 1, 1)
  near(vth, 5, 1e-12, 'U_oc')
  near(rth, 0.5, 1e-12, 'R_th')
})

check('一阶系统阶跃响应', () => {
  near(firstOrderStep(1, 1, 1), 1 - Math.exp(-1), 1e-12, 'y(τ)')
  assert.ok(Number.isNaN(firstOrderStep(1, 1, 0)))
})

check('PID 稳定判据与参数定义域', () => {
  assert.equal(pidStable(2.4, 0.9, 0.8, 0.6), true)
  assert.equal(pidStable(0, 0.9, 0.8, 0.6), false)
  assert.equal(pidStable(2, -0.1, 0, 0.6), false)
  assert.equal(pidStable(2, 0, 0, 0), false)
})

check('PID 默认闭环响应收敛到设定值，无异常钳制', () => {
  const sim = pidResponse(1201, 0.01, 2.4, 0.9, 0.8, 0.6, 1)
  const metrics = pidMetrics(sim, 0.01, 1)
  assert.equal(sim.stable, true)
  assert.equal(sim.settled, true)
  assert.equal(sim.diverged, false)
  assert.equal(sim.values.length, 1201)
  assert.ok(sim.values.every((value) => Number.isFinite(value)))
  assert.ok(metrics.finalValue !== null)
  near(metrics.finalValue, 1, 0.01, '稳态值')
  assert.ok(metrics.peak < 1.2, `峰值应接近 1，实际 ${metrics.peak}`)
  assert.equal(metrics.overshoot, 0, '单调逼近时不应报出非零超调')
  assert.equal(metrics.peakTime, null, '无真实超调时峰值时间应为空')
  assert.ok(metrics.riseTime !== null && metrics.riseTime > 0.2, '上升时间应可计算')
})

check('PID 真实超调时给出峰值时间', () => {
  const sim = pidResponse(1201, 0.01, 6, 0.9, 0, 0.6, 1)
  const metrics = pidMetrics(sim, 0.01, 1)
  assert.equal(sim.stable, true)
  if (metrics.overshoot !== null && metrics.overshoot > 0.5) {
    assert.ok(metrics.peakTime !== null && metrics.peakTime > 0, '存在超调时应有峰值时间')
  }
  assert.ok(metrics.peakTime === null || Number.isFinite(metrics.peakTime))
})

check('PID 大增益不再出现 5.0 饱和与周期性跳变', () => {
  const sim = pidResponse(1201, 0.01, 6, 0.9, 2.5, 0.6, 1)
  const metrics = pidMetrics(sim, 0.01, 1)
  assert.equal(sim.diverged, false)
  assert.ok(sim.values.every((value) => value < 3), '响应不应被钳制在 5.0')
  assert.ok(metrics.overshoot !== null && metrics.overshoot < 20)
})

check('PID 未进入稳态时不返回稳态指标', () => {
  const sim = pidResponse(12, 0.01, 2.4, 0.9, 0.8, 0.6, 1)
  const metrics = pidMetrics(sim, 0.01, 1)
  assert.equal(metrics.settled, false)
  assert.equal(metrics.finalValue, null)
  assert.equal(metrics.overshoot, null)
})

check('PID 合法性与退化的步长输入', () => {
  const sim = pidResponse(100, 0, 2, 1, 0, 0.6, 1)
  assert.equal(sim.diverged, true)
  assert.equal(sim.values.length, 0)
  const metrics = pidMetrics(sim, 0.02, 1)
  assert.equal(metrics.finalValue, null)
  assert.equal(metrics.overshoot, null)
})

check('抛体运动射程与落点', () => {
  const v0 = 10
  const flight = (2 * v0 * Math.sin(Math.PI / 4)) / 9.8
  const end = projectile(flight, v0, 45)
  near(end.y, 0, 1e-9, '落点高度')
  near(end.x, (v0 * v0) / 9.8, 1e-9, '射程')
})

check('简谐振动与波叠加', () => {
  near(shm(0, 2, 1), 0, 1e-12, 'x(0)')
  near(shm(0, 2, 1, Math.PI / 2), 2, 1e-12, 'x(0) 带初相')
  near(waveSum(0.3, 0.2, 1.5, 2, 3, 0), 3 * Math.sin(0.6 - 0.6), 1e-12, '同相叠加')
})

check('弹簧振子能量守恒', () => {
  const energy = springEnergy(2, 1, 1, 1)
  near(energy.potential, 1, 1e-12, 'Ep')
  near(energy.kinetic, 0.5, 1e-12, 'Ek')
  near(energy.total, 1.5, 1e-12, 'E')
  const atAmplitude = springEnergy(2, 1, 1, 0)
  near(atAmplitude.total, 0.5 * 2 * 1 * 1, 1e-12, 'E = ½kA²')
})

check('线性映射与退化区间', () => {
  const map = scaleLinear([0, 10], [0, 100])
  near(map(5), 50, 1e-12, '中点')
  const degenerate = scaleLinear([1, 1], [7, 9])
  assert.equal(degenerate(1), 7)
})

check('曲线路径在间断处断开，不画虚假竖线', () => {
  const sx = scaleLinear([-1, 1], [0, 100])
  const sy = scaleLinear([-5, 5], [100, 0])
  const path = svgFunctionPath((x) => 1 / x, -1, 1, sx, sy, 101)
  const moveCount = (path.match(/M/g) ?? []).length
  assert.ok(moveCount >= 2, `应当断开为多段，实际 M 数量 ${moveCount}`)
})

check('linspace 边界', () => {
  assert.deepEqual(linspace(0, 1, 1), [0])
  const values = linspace(0, 1, 5)
  assert.equal(values.length, 5)
  near(values[4], 1, 1e-12, '末项')
})

if (failures.length > 0) {
  console.error(`失败 ${failures.length} 项：`)
  failures.forEach((item) => console.error(`- ${item}`))
  process.exit(1)
}

console.log(`数学函数测试全部通过：${passed} 项`)
