/**
 * 语音朗读：只使用浏览器原生 Web Speech API。
 * 音色全部来自当前设备；没有可用英语音色时明确提示，不伪造可用状态。
 * 部分系统语音服务可能依赖网络，因此界面不宣称完全离线。
 */

export interface EnglishVoice {
  uri: string
  name: string
  lang: string
  local: boolean
}

let voicesListener: (() => void) | null = null

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

function readEnglishVoices(): EnglishVoice[] {
  if (!speechSupported()) return []
  return window.speechSynthesis
    .getVoices()
    .filter((voice) => voice.lang.toLowerCase().startsWith('en'))
    .map((voice) => ({
      uri: voice.voiceURI,
      name: voice.name,
      lang: voice.lang,
      local: voice.localService,
    }))
    .sort((a, b) => {
      const score = (lang: string) => {
        const lower = lang.toLowerCase()
        if (lower.startsWith('en-us')) return 0
        if (lower.startsWith('en-gb')) return 1
        return 2
      }
      return score(a.lang) - score(b.lang) || a.name.localeCompare(b.name)
    })
}

export function listEnglishVoices(): EnglishVoice[] {
  return readEnglishVoices()
}

/** 订阅音色列表加载完成；返回取消函数 */
export function onVoicesChanged(callback: () => void): () => void {
  if (!speechSupported()) return () => {}
  voicesListener = callback
  const handler = () => {
    if (voicesListener === callback) callback()
  }
  window.speechSynthesis.addEventListener('voiceschanged', handler)
  return () => {
    window.speechSynthesis.removeEventListener('voiceschanged', handler)
    if (voicesListener === callback) voicesListener = null
  }
}

export interface SpeakResult {
  ok: boolean
  reason?: string
}

export function speak(
  text: string,
  options: { voiceURI?: string | null; rate?: number } = {},
): SpeakResult {
  if (!speechSupported()) {
    return { ok: false, reason: '当前浏览器不支持语音朗读' }
  }
  const trimmed = text.trim()
  if (!trimmed) return { ok: false, reason: '没有可朗读的内容' }

  const synth = window.speechSynthesis
  const voices = synth.getVoices()
  const english = voices.filter((voice) => voice.lang.toLowerCase().startsWith('en'))
  if (english.length === 0) {
    return { ok: false, reason: '当前设备没有可用的英语语音' }
  }

  const preferred =
    english.find((voice) => voice.voiceURI === options.voiceURI) ??
    english.find((voice) => voice.lang.toLowerCase().startsWith('en-us')) ??
    english.find((voice) => voice.lang.toLowerCase().startsWith('en-gb')) ??
    english[0]

  synth.cancel()
  const utterance = new SpeechSynthesisUtterance(trimmed)
  utterance.voice = preferred
  utterance.lang = preferred.lang
  utterance.rate = Math.min(1.5, Math.max(0.5, options.rate ?? 0.95))
  synth.speak(utterance)
  return { ok: true }
}

export function cancelSpeak(): void {
  if (!speechSupported()) return
  window.speechSynthesis.cancel()
}
