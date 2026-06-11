import { describe, it, expect } from 'vitest'
import { buildQROptions, toBlob } from './qrExport'

const baseStyle = {
  dotsType: 'square',
  cornersSquareType: 'square',
  cornersDotType: 'square',
  colorType: 'solid',
  fgColor: '#111111',
  gradientColor1: '#000000',
  gradientColor2: '#ffffff',
  gradientAngle: 90,
  bgColor: '#ffffff',
  bgTransparent: false,
  size: 400,
  margin: 10,
}
const noLogo = { image: null, size: 15, margin: 5, hidden: false }

describe('buildQROptions', () => {
  it('uses style.size by default and the override when given', () => {
    expect(buildQROptions(baseStyle, 'x', noLogo).width).toBe(400)
    expect(buildQROptions(baseStyle, 'x', noLogo, { size: 300 }).height).toBe(300)
  })

  it('applies a solid color', () => {
    const opts = buildQROptions(baseStyle, 'x', noLogo)
    expect(opts.dotsOptions.color).toBe('#111111')
    expect(opts.dotsOptions.gradient).toBeUndefined()
  })

  it('applies a gradient when colorType is gradient', () => {
    const opts = buildQROptions({ ...baseStyle, colorType: 'gradient' }, 'x', noLogo)
    expect(opts.dotsOptions.gradient.colorStops).toHaveLength(2)
    expect(opts.dotsOptions.gradient.rotation).toBeCloseTo(Math.PI / 2)
  })

  it('uses error correction H only when a visible logo is present', () => {
    expect(buildQROptions(baseStyle, 'x', noLogo).qrOptions.errorCorrectionLevel).toBe('M')
    const withLogo = { ...noLogo, image: 'data:image/png;base64,AAA' }
    expect(buildQROptions(baseStyle, 'x', withLogo).qrOptions.errorCorrectionLevel).toBe('H')
    const hiddenLogo = { ...withLogo, hidden: true }
    expect(buildQROptions(baseStyle, 'x', hiddenLogo).qrOptions.errorCorrectionLevel).toBe('M')
  })

  it('uses a transparent background when requested', () => {
    expect(buildQROptions({ ...baseStyle, bgTransparent: true }, 'x', noLogo).backgroundOptions.color)
      .toBe('transparent')
  })

  it('falls back to example.com for empty data', () => {
    expect(buildQROptions(baseStyle, '', noLogo).data).toBe('https://example.com')
  })
})

describe('toBlob', () => {
  it('returns a Blob unchanged', () => {
    const b = new Blob(['x'], { type: 'image/png' })
    expect(toBlob(b, 'image/png')).toBe(b)
  })
  it('wraps raw data in a Blob', () => {
    const out = toBlob(new Uint8Array([1, 2, 3]), 'image/png')
    expect(out).toBeInstanceOf(Blob)
    expect(out.type).toBe('image/png')
  })
})
