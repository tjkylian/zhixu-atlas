/**
 * FLOW 快速过词音效：使用 Web Audio 实时合成，不加载任何音频文件。
 * 全部音效由真实操作触发；AudioContext 在首次用户操作时惰性创建，
 * 浏览器不支持或被拦截时静默失败，不影响学习流程。
 */

import type { Familiarity } from '../../types/english'

type AudioContextCtor = typeof AudioContext

let context: AudioContext | null = null

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (context) {
    if (context.state === 'suspended') void context.resume()
    return context
  }
  try {
    const ctor: AudioContextCtor | undefined =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext
    if (!ctor) return null
    context = new ctor()
    return context
  } catch {
    return null
  }
}

function tone(
  frequency: number,
  delay: number,
  duration: number,
  type: OscillatorType = 'sine',
  gain = 0.045,
  slideTo?: number,
) {
  const audio = getContext()
  if (!audio) return
  try {
    const start = audio.currentTime + delay
    const oscillator = audio.createOscillator()
    const volume = audio.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, start)
    if (slideTo) {
      oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(40, slideTo),
        start + duration,
      )
    }
    volume.gain.setValueAtTime(0.0001, start)
    volume.gain.exponentialRampToValueAtTime(gain, start + 0.012)
    volume.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    oscillator.connect(volume)
    volume.connect(audio.destination)
    oscillator.start(start)
    oscillator.stop(start + duration + 0.02)
  } catch {
    // 音效失败不打断练习
  }
}

/** 展开释义：短促的翻页声 */
export function playReveal() {
  tone(560, 0, 0.07, 'sine', 0.028)
  tone(760, 0.055, 0.09, 'sine', 0.022)
}

/** 三档自评的听觉区分：低沉 / 中和 / 明亮上行 */
export function playRating(familiarity: Familiarity) {
  if (familiarity === 'unknown') {
    tone(210, 0, 0.18, 'triangle', 0.05, 145)
    return
  }
  if (familiarity === 'fuzzy') {
    tone(392, 0, 0.12, 'triangle', 0.04)
    tone(494, 0.045, 0.13, 'sine', 0.028)
    return
  }
  ;[523.25, 659.25, 783.99].forEach((frequency, index) => {
    tone(frequency, index * 0.06, 0.16, 'sine', 0.042)
  })
}

/** 撤销：下行短音 */
export function playUndo() {
  tone(470, 0, 0.16, 'sine', 0.034, 330)
}

/** 本组完成：四音上行 */
export function playComplete() {
  ;[523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
    tone(frequency, index * 0.085, 0.22, 'sine', 0.048)
  })
}

/** TYPE 单词提交成功：明亮的三音小跳 */
export function playCorrect() {
  ;[659.25, 880, 1174.66].forEach((frequency, index) => {
    tone(frequency, index * 0.045, 0.13, 'triangle', 0.034)
  })
}
