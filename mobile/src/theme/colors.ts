export const lightColors = {
  background: '#FFF8E9',
  primary: '#527B9A',
  primaryDark: '#416D8A',
  secondary: '#A9D0EA',
  navy: '#203C52',
  ink: '#172E40',
  card: '#FFFFFF',
  border: '#DED8C9',
  muted: '#89969C',
  landscape: '#DCEBF3',
  dialSky: '#D9ECF8',
  hillBack: '#B7D6EA',
  hillFront: '#9FC0DA',
  backpack: '#7295B3',
  backpackLight: '#8FB2CB',
  cheek: '#F4C9B8',
  accent: '#F4B45E',
  cardFill: '#FBF4E3',
  cardFillSelected: '#FAF3E1',
  cardSelectedBorder: '#4E5B60',
  textMuted: '#7C7768',
  dotInactive: '#D0CABC',
  hillMid: '#7296B8',
  hillMidEdge: '#5D7E9C',
  star: '#F6C453',
  dashboardProgress: '#C9DFF1',
  dashboardProgressLine: '#416681',
  dashboardProgressFill: '#4F7B9B',
  dashboardProgressTrack: '#A9C7DE',
  dashboardRingTrack: '#D8E8F4',
  dashboardRingCenter: '#FFF8E8',
  dashboardStat: '#FDF6E4',
  dashboardTaskHighlight: '#E5EDF1',
  dashboardDivider: '#E6DECC',
  dashboardNav: '#FFF8E8',
  dashboardNavBorder: '#24465B',
  dashboardNavActive: '#D4E6F2',
  dashboardLandscapeBack: '#D9E9F3',
  dashboardLandscapeFront: '#B1D2E8',
  dashboardSprig: '#6F97B5',
  switchTrack: '#D6D0C0',
  switchThumb: '#F4EFE2',
  checkboxBorder: '#A7B2B8',
  error: '#A8472F',
  errorSoft: '#F3D8CF',
  modalScrim: 'rgba(23, 46, 64, 0.38)',
} as const;

export type ThemeColors = {
  [Key in keyof typeof lightColors]: string;
};

export const darkColors: ThemeColors = {
  background: '#111A21',
  primary: '#8DB7D3',
  primaryDark: '#A7CDE5',
  secondary: '#31546A',
  navy: '#E7EFF4',
  ink: '#F4F8FA',
  card: '#1A2730',
  border: '#354852',
  muted: '#95A3AB',
  landscape: '#1B2E3C',
  dialSky: '#1F3846',
  hillBack: '#284557',
  hillFront: '#315469',
  backpack: '#5B809A',
  backpackLight: '#7399B3',
  cheek: '#D9A08E',
  accent: '#F2B766',
  cardFill: '#1C2B35',
  cardFillSelected: '#223540',
  cardSelectedBorder: '#B8C6CD',
  textMuted: '#A2ADB3',
  dotInactive: '#4A5861',
  hillMid: '#3C607B',
  hillMidEdge: '#315069',
  star: '#F6C453',
  dashboardProgress: '#244455',
  dashboardProgressLine: '#8DB7D3',
  dashboardProgressFill: '#7EB0D0',
  dashboardProgressTrack: '#2C4B5D',
  dashboardRingTrack: '#2A4656',
  dashboardRingCenter: '#16232C',
  dashboardStat: '#1B2A34',
  dashboardTaskHighlight: '#243B49',
  dashboardDivider: '#2D424D',
  dashboardNav: '#14212A',
  dashboardNavBorder: '#88AFC7',
  dashboardNavActive: '#27495E',
  dashboardLandscapeBack: '#1F3644',
  dashboardLandscapeFront: '#2B4D62',
  dashboardSprig: '#8DB3C9',
  switchTrack: '#3B4B54',
  switchThumb: '#D7E0E4',
  checkboxBorder: '#718087',
  error: '#F0A08E',
  errorSoft: '#4A2B27',
  modalScrim: 'rgba(0, 0, 0, 0.62)',
};

export type ResolvedTheme = 'light' | 'dark';

type ThemeColorKey = keyof ThemeColors;
type ThemeColorValue = string;

let activeTheme: ResolvedTheme = 'light';
let activeColors: ThemeColors = lightColors;
let themeVersion = 0;

const LIGHT_TO_KEY = new Map<string, ThemeColorKey>();

for (const key of Object.keys(lightColors) as ThemeColorKey[]) {
  LIGHT_TO_KEY.set(lightColors[key].toLowerCase(), key);
}

const COLOR_PROPERTY_NAMES = new Set([
  'color',
  'backgroundColor',
  'borderColor',
  'borderTopColor',
  'borderRightColor',
  'borderBottomColor',
  'borderLeftColor',
  'borderStartColor',
  'borderEndColor',
  'shadowColor',
  'textShadowColor',
  'tintColor',
  'overlayColor',
]);

export function setActiveTheme(theme: ResolvedTheme): void {
  if (theme === activeTheme) {
    return;
  }

  activeTheme = theme;
  activeColors = theme === 'dark' ? darkColors : lightColors;
  themeVersion += 1;
}

export function getActiveTheme(): ResolvedTheme {
  return activeTheme;
}

export function getActiveColors(): ThemeColors {
  return activeColors;
}

export function getThemeVersion(): number {
  return themeVersion;
}

export function resolveThemeColor(
  value: ThemeColorValue,
  property?: string
): ThemeColorValue {
  const normalized = value.toLowerCase();

  if (normalized === '#ffffff' && property && COLOR_PROPERTY_NAMES.has(property)) {
    if (property === 'backgroundColor') {
      return activeColors.card;
    }

    if (property.toLowerCase().includes('border')) {
      return activeColors.border;
    }

    if (property === 'shadowColor') {
      return activeColors.navy;
    }

    return value;
  }

  const key = LIGHT_TO_KEY.get(normalized);

  if (key) {
    return activeColors[key];
  }

  return value;
}

function defineColorGetters(): ThemeColors {
  const colors = {} as ThemeColors;

  for (const key of Object.keys(lightColors) as ThemeColorKey[]) {
    Object.defineProperty(colors, key, {
      enumerable: true,
      configurable: false,
      get: () => activeColors[key],
    });
  }

  return colors;
}

export const Colors = defineColorGetters();
