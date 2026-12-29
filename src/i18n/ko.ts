import { dayPillarLabel, stemLabel, type EarthlyBranch, type FactorKey, type HeavenlyStem, type TenGod } from '@/engine';

type DayPillar = { heavenlyStem: HeavenlyStem; earthlyBranch: EarthlyBranch };

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** 입문자용 요소 이름. 엑셀 factors 시트의 description은 개발 메모라 화면에 쓰지 않는다 */
const factors: Record<FactorKey, string> = {
  day_master_strength: '일간',
  bigyeop: '비견·겁재',
  siksin: '식신',
  sanggwan: '상관',
  pyeonjae: '편재',
  jeongjae: '정재',
  pyeongwan: '편관',
  jeonggwan: '정관',
  pyeonin: '편인',
  jeongin: '정인',
  chung: '지지 충',
  hap: '지지 합',
  cheoneul: '천을귀인',
  dohwa: '도화살',
  hongyeom: '홍염살',
  yeokma_sal: '역마살',
  jisal: '지살',
  spouse_star: '배우자성',
  siksang_saengjae: '식상생재 구조',
  gwanin_saengsaeng: '관인상생 구조',
  water_excess: '물(水) 기운 과다',
};

/** 오늘 기운이 나에게 어떤 관계인지 한 줄 풀이 (십신 입문자용) */
const tenGodHint: Record<TenGod, string> = {
  비견: '나와 똑같은 기운이라, 동료처럼 나란히 서는',
  겁재: '나와 닮았지만 결이 달라서, 경쟁심을 부르는',
  식신: '내가 자연스럽게 흘려보내는 기운이라, 여유와 먹을복이 생기는',
  상관: '내가 날카롭게 내뿜는 기운이라, 말과 표현이 세지는',
  편재: '내가 휘어잡는 기운이라, 활동적인 돈이 도는',
  정재: '내가 차곡차곡 다루는 기운이라, 꾸준한 돈이 쌓이는',
  편관: '나를 세게 누르는 기운이라, 압박과 도전이 오는',
  정관: '나를 반듯하게 다스리는 기운이라, 인정과 원칙이 따르는',
  편인: '나를 엉뚱하게 돕는 기운이라, 직감과 몰입이 살아나는',
  정인: '나를 포근하게 돕는 기운이라, 도움과 배움이 들어오는',
};

/**
 * 화면 문구 원본. 다른 언어는 이 모양을 그대로 따라야 하고, 빠지면 타입체크가 실패한다.
 * 운세 콘텐츠(테마·등급·오늘의 운세)는 여기가 아니라 엑셀에 있다.
 */
export const ko = {
  meta: { title: '사주 육각형 — 내 사주를 6가지 점수로' },
  common: {
    backToResult: '← 결과로',
    back: '← 뒤로',
    cancel: '취소',
    grade: (g: string) => `${g}등급`,
    topPercent: (n: number) => `상위 ${n}%`,
    more: '자세히 보기',
    date: (d: Date) => `${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEKDAYS[d.getDay()]}요일`,
  },
  mascot: { default: '먹물 정령', happy: '기뻐하는 먹물 정령', surprised: '놀란 먹물 정령', sleepy: '졸린 먹물 정령' },
  onboarding: {
    greetingDefault: '안녕! 나는 먹물 정령이야.\n네 사주를 먹으로 적어줄게',
    greetingEdit: '고칠 곳이 있으면 바꿔줘. 다시 적어볼게',
    greetingReady: (nickname: string) => `${nickname}! 준비 다 됐어. 먹을 갈아볼게`,
    greetingError: '어라, 다시 한 번 확인해 줄래?',
    nickname: '닉네임',
    nicknamePlaceholder: '먹물이',
    calendar: '달력',
    solar: '양력',
    lunar: '음력',
    birthDate: '생년월일',
    leapMonth: '윤달이에요',
    birthTime: '태어난 시간',
    birthTimeUnknownPlaceholder: '몰라도 괜찮아요',
    birthTimeHelper: '24시간제로 입력해 주세요',
    birthTimeUnknownHelper: '시간 없이 볼게요. 나중에 입력하면 더 정확해져요',
    timeUnknown: '시간을 몰라요',
    gender: '성별',
    female: '여성',
    male: '남성',
    submit: '내 사주 보기',
    submitEdit: '이대로 다시 보기',
  },
  errors: {
    nicknameRequired: '닉네임을 입력해 주세요',
    nicknameTooLong: (max: number) => `닉네임은 ${max}자까지 쓸 수 있어요`,
    genderRequired: '성별을 골라 주세요',
    dateIncomplete: '생년월일 8자리를 입력해 주세요 (예: 1998.04.29)',
    yearTooEarly: (min: number) => `${min}년 이후 날짜만 볼 수 있어요`,
    monthRange: '월은 01~12 사이로 입력해 주세요',
    noLeapMonth: (year: number, month: number) => `${year}년에는 윤${month}월이 없어요`,
    noLunarDate: '없는 음력 날짜예요',
    noDate: '없는 날짜예요',
    futureDate: '미래 날짜는 입력할 수 없어요',
    timeIncomplete: '시간 4자리를 입력해 주세요 (예: 14:30)',
    hourRange: '시는 00~23 사이로 입력해 주세요',
    minuteRange: '분은 00~59 사이로 입력해 주세요',
  },
  birth: {
    solar: '양력',
    lunar: '음력',
    lunarLeap: '음력, 윤달',
    timeUnknown: '시간 모름',
  },
  loading: {
    steps: ['먹을 가는 중…', '사주팔자를 적는 중…', '여섯 가지 기운을 재는 중…'],
    subtitle: (nickname: string) => `${nickname}님의 사주를 풀고 있어요`,
  },
  result: {
    settings: '⚙️ 설정',
    share: '결과 공유하기',
    copied: '공유 문구와 링크를 복사했어요. 붙여넣기 해 보세요!',
    shareUnavailable: '이 브라우저에서는 공유를 지원하지 않아요',
    shareFailed: '공유하지 못했어요. 잠시 뒤에 다시 시도해 주세요',
    themes: '테마별 풀이',
    bonus: '보너스 카드',
    coverAgain: '🙈 히든 카드 다시 덮기',
    edit: '정보 수정하기',
    chartLabel: (axes: string) => `테마 육각형 그래프. ${axes}`,
  },
  shareCard: {
    owner: (nickname: string) => `${nickname}님은`,
    timeUnknown: '⏰ 시간 입력 시 더 정확해요',
    footer: '🖌️ 사주 육각형 · 먹물 정령',
  },
  share: {
    dialogTitle: '내 사주 육각형 공유',
    heading: (nickname: string) => `🖌️ ${nickname}님의 사주 육각형`,
    title: (title: string) => `「${title}」`,
    tryIt: (url: string) => `나도 해보기 → ${url}`,
  },
  hidden: {
    label: '히든 카드. 19세 이상만 열어볼 수 있어요',
    title: '🔒 히든 카드',
    tag: '19금',
    teaser: '아무에게나 보여주지 않는 능력치가 하나 더 있어요.',
    open: '뒤집어 보기',
    confirm: '뒤에 아무도 없나요? 🫣',
    no: '아니요',
    yes: '네, 열어볼래요',
  },
  theme: {
    reasons: '내 사주 속 근거',
    up: '올려줬어요',
    down: '깎았어요',
    noReasons: '이 테마에 두드러진 기운은 없어요. 고르게 평범한 편이에요.',
    noHour: '태어난 시간을 몰라서 시주(時柱)는 빼고 계산했어요.',
    otherGrades: '다른 등급은?',
    me: '나',
  },
  factors,
  factor: {
    count: (label: string, n: number) => `${label} ${n}개`,
    strong: '일간이 강한 편 (신강)',
    weak: '일간이 약한 편 (신약)',
  },
  today: {
    title: '오늘의 운세',
    owner: (nickname: string) => `${nickname}님의 오늘은`,
    luck: '오늘의 운',
    score: (n: number) => `${n}점`,
    money: '돈',
    love: '연애',
    work: '일',
    why: '왜 이런 운세일까?',
    dayPillar: (p: DayPillar) => dayPillarLabel(p),
    /** 뒤에 십신 이름(굵게)과 whyEnd가 이어진다 */
    whyStart: (me: HeavenlyStem, day: HeavenlyStem, god: TenGod) =>
      `내 일간은 ${stemLabel(me)}, 오늘은 ${stemLabel(day)}의 날이에요. 오늘 기운은 ${tenGodHint[god]} `,
    tenGod: (god: TenGod): string => god,
    whyEnd: '이에요.',
    footer: '운세는 매일 자정에 바뀌어요. 내일 또 만나요!',
  },
  settings: {
    title: '설정',
    language: '언어 (Language)',
    myInfo: '내 정보',
    data: '데이터',
    dataNote: '입력한 정보는 이 기기에만 저장돼요. 서버로 보내지 않아요.',
    resetConfirm: '닉네임·생년월일과 설정을 모두 지울까요?',
    resetYes: '지우기',
    reset: '내 정보 지우기',
    basis: '계산 기준',
    basisTime:
      '한국 시계는 실제 해의 위치보다 30분쯤 빨라서, 태어난 시간에서 30분을 빼고 봐요. 옛 서머타임도 함께 바로잡아요.',
    basisDay: '밤 11시 30분부터는 다음 날로 봐요. 만세력마다 기준이 달라 결과가 다를 수 있어요.',
    version: (app: string, content: string) => `사주 육각형 v${app} · 콘텐츠 ${content}`,
    disclaimer: '재미로 보는 사주예요. 중요한 결정은 스스로!',
  },
  ad: { tag: '광고', label: '광고 자리. 웹 데모에서는 광고가 표시되지 않아요', text: 'AD · 앱에서는 이 자리에 배너 광고가 나와요' },
};

/** 모든 언어가 채워야 하는 모양 */
export type Messages = typeof ko;
