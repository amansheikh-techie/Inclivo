const simplifyCache = new Map<string, string>()

function makeCacheKey(text: string, lang: string): string {
  return `${(lang || 'en').trim().toLowerCase()}::${text.trim()}`
}

export function getCachedSimpleText(text: string, lang: string): string | undefined {
  return simplifyCache.get(makeCacheKey(text, lang))
}

export function setCachedSimpleText(text: string, lang: string, simplified: string): void {
  simplifyCache.set(makeCacheKey(text, lang), simplified)
}

export function clearSimpleTextCache(): void {
  simplifyCache.clear()
}
