// 可选 AI 文案润色适配器。
// 默认未配置时完全本地运行；不要把真实 API Key 放进 VITE_ 环境变量。
const env = import.meta.env || {}
export const assistantAiEndpoint = String(env.VITE_ASSISTANT_AI_ENDPOINT || '').trim()
export const isAssistantAiEnabled = Boolean(assistantAiEndpoint)

function cleanText(value, maxLength) {
  if (typeof value !== 'string') return ''
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength)
}

function buildPayload(report, profile) {
  const includeRawText = Boolean(profile?.settings?.aiConsent && profile?.settings?.aiIncludeRawText)
  return {
    locale: 'zh-CN',
    focus: profile?.explicit?.focus || 'balanced',
    tags: report.overview?.themeLabels || [],
    directions: (report.directions || []).map((item) => ({
      code: item.code,
      name: item.name,
      score: Number(item.score.toFixed(3))
    })),
    mechanisms: (report.mechanisms || []).map((item) => item.name),
    thinkers: (report.thinkers || []).map((item) => item.name),
    books: (report.books || []).map((item) => item.title),
    ...(includeRawText
      ? {
          selfText: profile.explicit?.selfText || '',
          dreamText: profile.explicit?.dreamText || ''
        }
      : {})
  }
}

export async function requestAiNarrative(report, profile, { timeoutMs = 8000 } = {}) {
  if (!isAssistantAiEnabled) return null
  if (!profile?.settings?.aiConsent) return null

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(assistantAiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildPayload(report, profile)),
      signal: controller.signal
    })
    if (!response.ok) throw new Error(`AI endpoint failed (${response.status})`)

    const data = await response.json()
    const summary = cleanText(data?.summary, 600)
    const suggestions = Array.isArray(data?.suggestions)
      ? data.suggestions
          .map((item) => cleanText(item, 240))
          .filter(Boolean)
          .slice(0, 3)
      : []

    if (!summary && !suggestions.length) return null
    return { summary, suggestions }
  } finally {
    window.clearTimeout(timer)
  }
}
