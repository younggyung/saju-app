/**
 * 디자인 토큰 — 화면과 컴포넌트는 색·간격·글자 크기를 숫자/hex로 직접 쓰지 않고 여기서만 가져온다.
 *
 * 컨셉: 먹(ink) + 한지(paper) + 인주(seal).
 * 마스코트 "먹물 정령"의 몸 색이 곧 브랜드 주조색이고, 포인트는 도장 인주의 다홍색.
 */

const palette = {
  ink900: '#16131C',
  ink700: '#2A2533',
  ink500: '#5B5566',
  ink300: '#A39EAD',
  ink100: '#E7E3EC',
  paper: '#FBF7F0',
  paperDeep: '#F3EDE3',
  white: '#FFFFFF',
  seal: '#E0503F',
  sealSoft: '#FCE3DE',
  blush: '#FF8FA3',
} as const;

export const color = {
  bg: palette.paper,
  surface: palette.white,
  surfaceMuted: palette.paperDeep,
  border: '#E9E1D4',

  text: palette.ink900,
  textSecondary: palette.ink500,
  textMuted: '#736D7E', // ink300은 글자엔 대비 부족(2.4:1) → 장식용으로만. 이 값은 paper 위 4.66:1
  textInverse: palette.white,
  textAccent: '#B83A2C', // seal보다 어둡게: 흰 배경에서 본문 대비 4.5:1 이상

  primary: palette.ink900,
  primaryPressed: palette.ink700,
  accent: palette.seal,
  accentSoft: palette.sealSoft,

  ink: palette,
} as const;

/** 테마 6축 + 보너스 카드 색. 키는 content.json의 theme_id */
export const themeColor = {
  mental: '#7C83FD',
  inbok: '#3FA77A',
  money: '#E9A23B',
  love: '#FF7A9A',
  work: '#3A86FF',
  insa: '#FF8A3D',
  pervert: '#C04BD6',
  yeokma: '#2BB3C0',
} as const satisfies Record<string, string>;

/** 친구와 비교하기 그래프: 나 / 친구. 겹쳐도 구분되게 색상 차이를 크게 둔다 */
export const matchColor = { me: '#3A86FF', friend: '#F0527A' } as const;

export type ThemeId = keyof typeof themeColor;

/** 등급 배지 색: 배경(soft) + 글자(strong). 글자색은 soft 배경 위 4.5:1 이상 */
export const gradeColor = {
  S: { bg: '#FCE3DE', fg: '#B83A2C' },
  A: { bg: '#ECE8FF', fg: '#5B47D6' },
  B: { bg: '#E3EEFF', fg: '#1F5FCC' },
  C: { bg: '#E2F4EA', fg: '#23764F' },
  D: { bg: '#EEEBF1', fg: '#5B5566' },
} as const;

export type Grade = keyof typeof gradeColor;

/** 4pt 그리드 */
export const space = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
  pill: 999,
} as const;

/** 글자 스타일 프리셋. 크기·굵기·행간을 묶어서만 쓴다 */
export const typography = {
  display: { fontSize: 32, lineHeight: 40, fontWeight: '800' },
  title: { fontSize: 24, lineHeight: 32, fontWeight: '700' },
  heading: { fontSize: 18, lineHeight: 26, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  bodyStrong: { fontSize: 16, lineHeight: 24, fontWeight: '700' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '700' },
} as const;

export type TypographyVariant = keyof typeof typography;

export const shadow = {
  card: {
    shadowColor: palette.ink900,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
} as const;
