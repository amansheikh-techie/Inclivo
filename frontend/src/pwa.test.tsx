import fs from 'node:fs'
import path from 'node:path'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import './i18n'
import en from './i18n/en.json'
import { InstallAppButton } from './components/InstallAppButton'

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath)
  // Verify PNG signature and IHDR chunk width/height
  expect(buf.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  expect(buf.subarray(12, 16).toString('ascii')).toBe('IHDR')
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  }
}

describe('PWA manifest, icons, and install prompt (P4-4)', () => {
  it('provides a valid web manifest with 192, 512, and maskable icons', () => {
    const publicDir = path.resolve(__dirname, '../public')
    const manifestPath = path.join(publicDir, 'manifest.webmanifest')
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))

    expect(manifest.name).toContain('Inclivo')
    expect(manifest.short_name).toBe('Inclivo')
    expect(manifest.display).toBe('standalone')
    expect(manifest.start_url).toBe('/')
    expect(typeof manifest.theme_color).toBe('string')
    expect(manifest.theme_color).toMatch(/^#[0-9a-f]{6}$/i)

    const icons = manifest.icons as { src: string; sizes: string; type: string; purpose: string }[]
    const icon192 = icons.find((i) => i.sizes === '192x192' && i.purpose === 'any')
    const icon512 = icons.find((i) => i.sizes === '512x512' && i.purpose === 'any')
    const maskable = icons.find((i) => i.sizes === '512x512' && i.purpose === 'maskable')

    expect(icon192).toBeDefined()
    expect(icon512).toBeDefined()
    expect(maskable).toBeDefined()

    expect(readPngDimensions(path.join(publicDir, icon192!.src.replace(/^\//, '')))).toEqual({
      width: 192,
      height: 192,
    })
    expect(readPngDimensions(path.join(publicDir, icon512!.src.replace(/^\//, '')))).toEqual({
      width: 512,
      height: 512,
    })
    expect(readPngDimensions(path.join(publicDir, maskable!.src.replace(/^\//, '')))).toEqual({
      width: 512,
      height: 512,
    })
  })

  it('links manifest and PWA meta tags in index.html', () => {
    const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8')
    expect(html).toContain('rel="manifest"')
    expect(html).toContain('/manifest.webmanifest')
    expect(html).toContain('name="theme-color"')
    expect(html).toContain('rel="apple-touch-icon"')
  })

  it('stays hidden until beforeinstallprompt fires, prompts on click, and hides after accept', async () => {
    render(<InstallAppButton />)
    expect(screen.queryByRole('button', { name: en.pwa.install_app })).not.toBeInTheDocument()

    const promptMock = vi.fn().mockResolvedValue(undefined)
    const event = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
      platforms: string[]
      prompt: () => Promise<void>
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
    }
    event.platforms = ['web']
    event.prompt = promptMock
    event.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'web' })

    act(() => {
      window.dispatchEvent(event)
    })

    expect(event.defaultPrevented).toBe(true)
    const installBtn = screen.getByRole('button', { name: en.pwa.install_app })
    expect(installBtn).toBeInTheDocument()

    fireEvent.click(installBtn)
    await waitFor(() => {
      expect(promptMock).toHaveBeenCalledTimes(1)
    })
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: en.pwa.install_app })).not.toBeInTheDocument()
    })
  })
})
