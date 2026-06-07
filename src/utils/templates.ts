import type { StyleState } from '../types'

export interface Template {
  id: string
  name: string
  description: string
  style: Partial<StyleState>
}

export const TEMPLATES: Template[] = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Clean black & white',
    style: {
      dotsType: 'square',
      cornersSquareType: 'square',
      cornersDotType: 'square',
      colorType: 'solid',
      fgColor: '#000000',
      gradientColor1: '#000000',
      gradientColor2: '#000000',
      gradientAngle: 0,
      bgColor: '#ffffff',
      bgTransparent: false,
    },
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Soft gray, rounded',
    style: {
      dotsType: 'rounded',
      cornersSquareType: 'extra-rounded',
      cornersDotType: 'dot',
      colorType: 'solid',
      fgColor: '#374151',
      gradientColor1: '#374151',
      gradientColor2: '#374151',
      gradientAngle: 0,
      bgColor: '#ffffff',
      bgTransparent: false,
    },
  },
  {
    id: 'neon',
    name: 'Neon',
    description: 'Cyan on black',
    style: {
      dotsType: 'dots',
      cornersSquareType: 'extra-rounded',
      cornersDotType: 'dot',
      colorType: 'solid',
      fgColor: '#00ffc8',
      gradientColor1: '#00ffc8',
      gradientColor2: '#00ffc8',
      gradientAngle: 0,
      bgColor: '#0a0a0a',
      bgTransparent: false,
    },
  },
  {
    id: 'pastel',
    name: 'Pastel',
    description: 'Pink-purple gradient',
    style: {
      dotsType: 'rounded',
      cornersSquareType: 'extra-rounded',
      cornersDotType: 'dot',
      colorType: 'gradient',
      fgColor: '#c084fc',
      gradientColor1: '#f472b6',
      gradientColor2: '#a78bfa',
      gradientAngle: 135,
      bgColor: '#ffffff',
      bgTransparent: false,
    },
  },
  {
    id: 'corporate',
    name: 'Corporate',
    description: 'Navy blue, classy',
    style: {
      dotsType: 'classy',
      cornersSquareType: 'square',
      cornersDotType: 'square',
      colorType: 'solid',
      fgColor: '#1e3a5f',
      gradientColor1: '#1e3a5f',
      gradientColor2: '#1e3a5f',
      gradientAngle: 0,
      bgColor: '#ffffff',
      bgTransparent: false,
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    description: 'Orange to pink gradient',
    style: {
      dotsType: 'extra-rounded',
      cornersSquareType: 'extra-rounded',
      cornersDotType: 'dot',
      colorType: 'gradient',
      fgColor: '#f97316',
      gradientColor1: '#f97316',
      gradientColor2: '#ec4899',
      gradientAngle: 45,
      bgColor: '#ffffff',
      bgTransparent: false,
    },
  },
]
