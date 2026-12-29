import { describe, expect, it } from 'vitest'
import i18n from './i18n'
import bn from './i18n/bn.json'
import en from './i18n/en.json'
import hi from './i18n/hi.json'
import kn from './i18n/kn.json'
import mr from './i18n/mr.json'
import ta from './i18n/ta.json'
import te from './i18n/te.json'

function flattenKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = []
  for (const [key, value] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      keys.push(...flattenKeys(value as Record<string, unknown>, full))
    } else {
      keys.push(full)
    }
  }
  return keys.sort()
}

function getByPath(obj: Record<string, unknown>, keyPath: string): unknown {
  return keyPath.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object') {
      return (acc as Record<string, unknown>)[part]
    }
    return undefined
  }, obj)
}

function extractTokens(text: string): string[] {
  return (text.match(/\{\{[^}]+\}\}|\{[^}]+\}/g) ?? []).sort()
}

describe('i18n key parity (P4-1 & P4-2)', () => {
  const packs: Record<string, Record<string, unknown>> = { en, hi, te, ta, kn, mr, bn }
  const enKeys = flattenKeys(en)

  it('keeps identical non-empty keys and placeholder tokens across all 7 language packs', () => {
    for (const [code, pack] of Object.entries(packs)) {
      const keys = flattenKeys(pack)
      expect(keys, `${code} keys should match en`).toEqual(enKeys)
      for (const key of enKeys) {
        const value = getByPath(pack, key)
        const enValue = getByPath(en, key) as string
        expect(typeof value, `${code}.${key} should be a string`).toBe('string')
        expect((value as string).trim().length, `${code}.${key} should not be empty`).toBeGreaterThan(0)
        expect(extractTokens(value as string), `${code}.${key} tokens should match en`).toEqual(
          extractTokens(enValue)
        )
      }
    }
  })

  it('switches cleanly between en, hi, te, ta, kn, mr, and bn', async () => {
    for (const [code, pack] of Object.entries(packs)) {
      await i18n.changeLanguage(code)
      expect(i18n.t('states.loading')).toBe(getByPath(pack, 'states.loading'))
      expect(i18n.t('finder.map_aria')).toBe(getByPath(pack, 'finder.map_aria'))
    }
    await i18n.changeLanguage('en')
  })
})
