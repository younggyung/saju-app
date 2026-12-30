import { EARTHLY_BRANCHES, EARTHLY_BRANCHES_HANJA, HEAVENLY_STEMS, HEAVENLY_STEMS_HANJA } from 'manseryeok';

import type { EarthlyBranch, FactorKey, HeavenlyStem, TenGod } from '@/engine';

import type { Messages } from './ko';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const STEM_ROMAN = ['Gap', 'Eul', 'Byeong', 'Jeong', 'Mu', 'Gi', 'Gyeong', 'Sin', 'Im', 'Gye'];
const BRANCH_ROMAN = ['ja', 'chuk', 'in', 'myo', 'jin', 'sa', 'o', 'mi', 'sin', 'yu', 'sul', 'hae'];
const ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];

/** "Yin Water (癸)". 천간은 오행 순서로 양·음이 번갈아 나온다 */
function stem(s: HeavenlyStem): string {
  const i = HEAVENLY_STEMS.indexOf(s);
  return `${i % 2 === 0 ? 'Yang' : 'Yin'} ${ELEMENTS[Math.floor(i / 2)]} (${HEAVENLY_STEMS_HANJA[i]})`;
}

/** "Gyehae day (癸亥)" */
function dayPillar(p: { heavenlyStem: HeavenlyStem; earthlyBranch: EarthlyBranch }): string {
  const s = HEAVENLY_STEMS.indexOf(p.heavenlyStem);
  const b = EARTHLY_BRANCHES.indexOf(p.earthlyBranch);
  return `${STEM_ROMAN[s]}${BRANCH_ROMAN[b]} day (${HEAVENLY_STEMS_HANJA[s]}${EARTHLY_BRANCHES_HANJA[b]})`;
}

const tenGods: Record<TenGod, { name: string; hint: string }> = {
  비견: { name: 'Companion', hint: 'the same energy as yours, standing beside you like a teammate' },
  겁재: { name: 'Rival', hint: 'close to yours but not quite, so it wakes up your competitive side' },
  식신: { name: 'Creator', hint: 'what flows out of you naturally, bringing ease and good food' },
  상관: { name: 'Performer', hint: 'what you let out sharply, giving your words extra edge' },
  편재: { name: 'Windfall Wealth', hint: 'what you take hold of, keeping money on the move' },
  정재: { name: 'Steady Wealth', hint: 'what you handle step by step, letting money add up' },
  편관: { name: 'Challenger', hint: 'what presses hard on you, bringing pressure and challenges' },
  정관: { name: 'Authority', hint: 'what keeps you in line, bringing recognition and rules' },
  편인: { name: 'Intuitive Support', hint: 'what helps you in odd ways, sharpening intuition and focus' },
  정인: { name: 'Nurturing Support', hint: 'what helps you warmly, bringing support and learning' },
};

const factors: Record<FactorKey, string> = {
  day_master_strength: 'Core self',
  bigyeop: 'Companion / Rival',
  siksin: 'Creator',
  sanggwan: 'Performer',
  pyeonjae: 'Windfall Wealth',
  jeongjae: 'Steady Wealth',
  pyeongwan: 'Challenger',
  jeonggwan: 'Authority',
  pyeonin: 'Intuitive Support',
  jeongin: 'Nurturing Support',
  chung: 'Clash between branches',
  hap: 'Harmony between branches',
  cheoneul: 'Guardian Star',
  dohwa: 'Peach Blossom (charm)',
  hongyeom: 'Red Allure (magnetism)',
  yeokma_sal: 'Travel Star',
  jisal: 'Relocation Star',
  spouse_star: 'Partner Star',
  siksang_saengjae: 'Talent-to-wealth flow',
  gwanin_saengsaeng: 'Authority-and-support flow',
  water_excess: 'Overflowing Water energy',
};

export const en: Messages = {
  meta: { title: 'Saju Hexagon — your birth chart in six scores' },
  common: {
    backToResult: '← Results',
    back: '← Back',
    cancel: 'Cancel',
    close: 'Close',
    grade: (g) => `Grade ${g}`,
    topPercent: (n) => `Top ${n}%`,
    more: 'See details',
    date: (d) => `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`,
  },
  mascot: {
    default: 'Ink spirit',
    happy: 'Happy ink spirit',
    surprised: 'Surprised ink spirit',
    sleepy: 'Sleepy ink spirit',
  },
  onboarding: {
    greetingDefault: "Hi! I'm the ink spirit.\nLet me brush out your saju, your Korean birth chart",
    greetingEdit: "Change whatever you need. I'll write it again",
    greetingReady: (nickname) => `${nickname}! All set. Let me grind the ink`,
    greetingError: 'Hmm, could you check that again?',
    nickname: 'Nickname',
    nicknamePlaceholder: 'Inky',
    calendar: 'Calendar',
    solar: 'Solar',
    lunar: 'Lunar',
    birthDate: 'Date of birth (YYYY.MM.DD)',
    leapMonth: "It's a leap month",
    birthTime: 'Time of birth (Korean time)',
    birthTimeUnknownPlaceholder: "It's okay not to know",
    birthTimeHelper: 'Use the 24-hour clock',
    birthTimeUnknownHelper: "We'll skip the time. Add it later for a more accurate reading",
    timeUnknown: "I don't know the time",
    gender: 'Gender',
    female: 'Female',
    male: 'Male',
    submit: 'See my saju',
    submitEdit: 'Read it again',
  },
  errors: {
    nicknameRequired: 'Please enter a nickname',
    nicknameTooLong: (max) => `Nicknames can be up to ${max} characters`,
    genderRequired: 'Please choose a gender',
    dateIncomplete: 'Enter all 8 digits (e.g. 1998.04.29)',
    yearTooEarly: (min) => `Only dates from ${min} onward are supported`,
    monthRange: 'Month must be between 01 and 12',
    noLeapMonth: (year, month) => `${year} has no leap month ${month}`,
    noLunarDate: "That lunar date doesn't exist",
    noDate: "That date doesn't exist",
    futureDate: "The date can't be in the future",
    timeIncomplete: 'Enter all 4 digits (e.g. 14:30)',
    hourRange: 'Hour must be between 00 and 23',
    minuteRange: 'Minutes must be between 00 and 59',
  },
  birth: { solar: 'solar', lunar: 'lunar', lunarLeap: 'lunar, leap month', timeUnknown: 'time unknown' },
  loading: {
    steps: ['Grinding the ink…', 'Writing your eight characters…', 'Weighing six kinds of energy…'],
    subtitle: (nickname) => `Reading ${nickname}'s saju`,
  },
  result: {
    settings: '⚙️ Settings',
    share: 'Share my result',
    saveImage: 'Save image',
    copyLink: 'Copy link',
    linkCopied: 'Link copied. Send it to a friend!',
    longPressToSave: 'Press and hold the image to save it',
    imageAlt: 'My saju hexagon result image',
    copied: 'Copied the text and link. Paste it anywhere!',
    shareUnavailable: "This browser doesn't support sharing",
    shareFailed: "Couldn't share. Please try again in a moment",
    themes: 'Your six themes',
    bonus: 'Bonus cards',
    coverAgain: '🙈 Cover the hidden card',
    edit: 'Edit my info',
    chartLabel: (axes) => `Six-theme hexagon chart. ${axes}`,
  },
  match: {
    entry: 'Compare with a friend',
    entryNote: 'Overlap your hexagons and see your synergy',
    inviteTitle: "Overlap with a friend's hexagon?",
    inviteBody: 'When your friend opens the link and adds their info, your hexagons overlap and you both see your traits and synergy.',
    ownTitle: 'This is your own link!',
    brokenTitle: 'This link looks cut off',
    brokenBody: 'Ask your friend to send it again, or send them your link first.',
    send: 'Send my compare link',
    sendBack: 'Send my link back',
    copied: 'Link copied. Paste it to your friend!',
    privacy: 'The link holds only your nickname and six scores. Your birth info is not included.',
    inviteText: (nickname, url) => `👯 ${nickname} wants to overlap saju hexagons with you!\nWhat's our synergy? → ${url}`,
    invitedTitle: (nickname) => `${nickname} wants to\noverlap hexagons!`,
    invitedBody: "Just add your info and you'll see what you two are like together.",
    start: 'Make mine and compare',
    pair: (me, friend) => `${me} × ${friend}`,
    headline: (n) =>
      n >= 80 ? 'Basically Twins' : n >= 68 ? 'Pretty Alike' : n >= 55 ? 'Alike, But Not Quite' : 'Opposites, and Fun',
    similarity: (n) => `${n}% alike`,
    me: (nickname) => `${nickname} (you)`,
    friendSuffix: ' (friend)',
    traits: 'What you two are like',
    synergy: 'Your synergy',
    kind: { high: 'both on the high side', low: 'both on the low side', gap: 'different' },
    axis: (name, me, friend) => `${name} you ${me}, friend ${friend}`,
    chartLabel: (me, friend, axes) => `Overlapping hexagons of ${me} and ${friend}. ${axes}`,
    myResult: 'See my result',
  },
  shareCard: {
    owner: (nickname) => `${nickname} is`,
    timeUnknown: '⏰ Add your birth time for accuracy',
    footer: '🖌️ Saju Hexagon · Ink Spirit',
  },
  share: {
    dialogTitle: 'Share my saju hexagon',
    heading: (nickname) => `🖌️ ${nickname}'s saju hexagon`,
    title: (title) => `“${title}”`,
    storyInvite: "What's your hexagon?",
    tryIt: (url) => `Try yours → ${url}`,
  },
  hidden: {
    label: 'Hidden card. Adults only',
    title: '🔒 Hidden card',
    tag: 'Adults only',
    teaser: "There's one more stat you don't show just anyone.",
    open: 'Flip it over',
    confirm: 'Nobody behind you? 🫣',
    no: 'Not now',
    yes: "I'm an adult, open it",
  },
  theme: {
    reasons: 'Why you got this',
    up: 'Raised it',
    down: 'Lowered it',
    noReasons: 'No single energy stands out here. Pleasantly average.',
    noHour: "Your birth time is unknown, so the hour pillar (時柱) isn't included.",
    otherGrades: 'Other grades',
    me: 'You',
  },
  factors,
  factor: {
    count: (label, n) => `${label} ×${n}`,
    strong: 'Strong core self',
    weak: 'Gentle core self',
  },
  today: {
    title: "Today's fortune",
    owner: (nickname) => `Today for ${nickname}`,
    luck: "Today's luck",
    score: (n) => `${n}/100`,
    money: 'Money',
    love: 'Love',
    work: 'Work',
    why: 'Why this fortune?',
    dayPillar,
    whyStart: (me, day, god) =>
      `Your core self is ${stem(me)}, and today is a ${stem(day)} day. To you, that energy is ${tenGods[god].hint}. In saju, we call it the `,
    tenGod: (god) => tenGods[god].name,
    whyEnd: '.',
    footer: 'Your fortune changes every midnight. See you tomorrow!',
  },
  settings: {
    title: 'Settings',
    language: 'Language (언어)',
    myInfo: 'My info',
    data: 'Data',
    dataNote: 'What you enter stays on this device. Nothing is sent to a server.',
    statsNote: "To improve the app, we anonymously count screen views and button taps. Your nickname, birth info and results are never sent.",
    resetConfirm: 'Delete your nickname, birth info and settings?',
    resetYes: 'Delete',
    reset: 'Delete my info',
    basis: 'How we calculate',
    basisTime:
      'Clocks in Korea run about 30 minutes ahead of the actual sun, so we subtract 30 minutes from your birth time. Past daylight saving time is corrected too.',
    basisDay: 'From 11:30 p.m., we count it as the next day. Other calendars use different rules, so results may vary.',
    version: (app, content) => `Saju Hexagon v${app} · Content ${content}`,
    disclaimer: 'This is just for fun. Big decisions are yours!',
  },
  purchase: {
    title: 'Remove ads',
    name: 'Go ad-free',
    description: 'Pay once and every ad is gone. No subscription.',
    buy: (price) => `Remove ads for ${price}`,
    buyDemo: 'Try a demo purchase',
    restore: 'Restore purchase',
    owned: "✅ You're ad-free",
    ownedNote: "Thank you! You won't see ads anymore.",
    undoDemo: 'Undo demo purchase',
    unavailable: "This isn't available right now. Please check back later.",
    storeNote: 'Payments are handled by the app store and RevenueCat. Your birth info is never sent.',
    demoNote: "This is a web demo, so you won't be charged. In the app, the store's payment sheet opens.",
    notice: {
      pending: 'Waiting for payment approval. Ads will disappear once it goes through',
      alreadyOwned: 'You already own this. Tap “Restore purchase”',
      notActivated: "Your payment went through but isn't active yet. Don't pay again. Tap “Restore purchase”",
      nothing: 'No purchase to restore',
      failed: "That didn't work. Please try again in a moment",
    },
  },
  ad: { remove: 'Remove ads', tag: 'Ad', label: 'Ad space. No ads are shown in the web demo', text: 'AD · A banner ad appears here in the app' },
};
