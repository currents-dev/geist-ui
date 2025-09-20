import { GeistUIThemes, GeistUIThemesPalette, GeistUIThemesExpressiveness } from './index'
import { defaultFont, defaultBreakpoints, defaultLayout } from './shared'

export const palette: GeistUIThemesPalette = {
  background: 'hsl(215,15%,12%)',
  foreground: 'hsl(215,12%,90%)',
  secondary: 'hsl(215,15%,60%)',
  border: 'hsl(215,15%,25%)',

  shadowTint: '215deg 15% 30%',
  hover: 'hsl(215,15%,20%)',
  outline: 'hsl(215,15%,40%)',

  accents_1: 'hsl(215,13%,15%)',
  accents_2: 'hsl(215,13%,20%)',
  accents_3: 'hsl(215,13%,30%)',
  accents_4: 'hsl(215,13%,40%)',
  accents_5: 'hsl(215,13%,50%)',
  accents_6: 'hsl(215,13%,60%)',
  accents_7: 'hsl(215,13%,70%)',
  accents_8: 'hsl(215,13%,80%)',

  selection: '#f81ce5',
  code: '#79ffe1',

  errorDark: 'hsl(360, 90%, 45%)',
  error: 'hsl(360, 90%, 60%)',
  errorLight: 'hsl(360, 90%, 65%)',
  errorLighter: 'hsl(355, 100%, 80%)',

  successDark: 'hsl(210, 90%, 45%)',
  success: 'hsl(205, 100%, 50%)',
  successLight: 'hsl(210, 90%, 65%)',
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
  link: '#3291ff',
}

export const expressiveness: GeistUIThemesExpressiveness = {
  linkStyle: 'none',
  linkHoverStyle: 'none',
  dropdownBoxShadow: '0 0 0 1px #333',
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
  portalOpacity: 0.75,
}

export const font = defaultFont

export const breakpoints = defaultBreakpoints

export const layout = defaultLayout

export const themes: GeistUIThemes = {
  type: 'dark',
  font,
  layout,
  palette,
  breakpoints,
  expressiveness,
}

export default themes
