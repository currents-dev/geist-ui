import { GeistUIThemes, GeistUIThemesPalette, GeistUIThemesExpressiveness } from './index'
import { defaultFont, defaultBreakpoints, defaultLayout } from './shared'

export const palette: GeistUIThemesPalette = {
  shadowTint: '215deg 15% 30%',
  outline: 'hsl(215,45%,90%)',
  hover: 'rgba(0, 0, 0, 0.04)',
  accents_1: '#fafafa',
  accents_2: '#eaeaea',
  accents_3: '#999',
  accents_4: '#888',
  accents_5: '#666',
  accents_6: '#444',
  accents_7: '#333',
  accents_8: '#111',
  background: '#fff',
  foreground: '#000',
  selection: '#79ffe1',
  secondary: '#666',
  code: '#f81ce5',
  border: '#eaeaea',

  errorDark: 'hsl(360, 90%, 45%)',
  error: 'hsl(360, 90%, 60%)',
  errorLight: 'hsl(360, 90%, 65%)',
  errorLighter: 'hsl(355, 100%, 80%)',

  successDark: 'hsl(210, 90%, 45%)',
  success: 'hsl(210, 100%, 50%)',
  successLight: 'hsl(210, 80%, 65%)',
  successLighter: 'hsl(210, 95%, 70%)',

  warningDark: 'hsl(30, 90%, 45%)',
  warning: 'hsl(30, 90%, 50%)',
  warningLight: 'hsl(30, 90%, 65%)',
  warningLighter: 'hsl(30, 95%, 70%)',

  cyan: '#50e3c2',
  cyanLighter: '#aaffec',
  cyanLight: '#79ffe1',
  cyanDark: '#29bc9b',
  violet: '#7928ca',
  violetLighter: '#e3d7fc',
  violetLight: '#8a63d2',
  violetDark: '#4c2889',
  purple: '#f81ce5',
  alert: '#ff0080',
  magenta: '#eb367f',
  link: '#0070f3',
}

export const expressiveness: GeistUIThemesExpressiveness = {
  linkStyle: 'none',
  linkHoverStyle: 'none',
  dropdownBoxShadow: '0 4px 4px 0 rgba(0, 0, 0, 0.02)',
  scrollerStart: 'rgba(255, 255, 255, 1)',
  scrollerEnd: 'rgba(255, 255, 255, 0)',
  shadowSmall: `
    0px 1px 0px hsl(var(--geist-shadow-color) / 0.05),
    0px 0px 8px hsl(var(--geist-shadow-color) / 0.1)
  `,
  shadowMedium: `
    0px 4px 16px hsl(var(--geist-shadow-color) / 0.1), 
    0px 8px 32px hsl(var(--geist-shadow-color) / 0.05)
  `,
  shadowLarge: `
    0px 4px 16px hsl(var(--geist-shadow-color) / 0.1),
    0px 8px 24px hsl(var(--geist-shadow-color) / 0.1),
    0px 16px 56px hsl(var(--geist-shadow-color) / 0.1)
  `,
  portalOpacity: 0.25,
}

export const font = defaultFont

export const breakpoints = defaultBreakpoints

export const layout = defaultLayout

export const themes: GeistUIThemes = {
  type: 'light',
  font,
  layout,
  palette,
  breakpoints,
  expressiveness,
}

export default themes
