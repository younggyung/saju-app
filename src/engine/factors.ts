import {
  getBranchTenGod,
  getEarthlyBranchElement,
  getHeavenlyStemElement,
  getTenGod,
} from "manseryeok";
import type { Chart, EarthlyBranch, Factors, HeavenlyStem, TenGod } from "./types";

// ── 신살 테이블 ──────────────────────────────────────────────
// 삼합 그룹 기준 (연지·일지 기준으로 각각 확인)
const SAMHAP: { group: EarthlyBranch[]; dohwa: EarthlyBranch; yeokma: EarthlyBranch; jisal: EarthlyBranch }[] = [
  { group: ["신", "자", "진"], dohwa: "유", yeokma: "인", jisal: "신" },
  { group: ["인", "오", "술"], dohwa: "묘", yeokma: "신", jisal: "인" },
  { group: ["사", "유", "축"], dohwa: "오", yeokma: "해", jisal: "사" },
  { group: ["해", "묘", "미"], dohwa: "자", yeokma: "사", jisal: "해" },
];
// 일간 기준
const HONGYEOM: Record<HeavenlyStem, EarthlyBranch> = {
  갑: "오", 을: "오", 병: "인", 정: "미", 무: "진", 기: "진", 경: "술", 신: "유", 임: "자", 계: "신",
};
const CHEONEUL: Record<HeavenlyStem, EarthlyBranch[]> = {
  갑: ["축", "미"], 무: ["축", "미"], 경: ["축", "미"],
  을: ["자", "신"], 기: ["자", "신"],
  병: ["해", "유"], 정: ["해", "유"],
  신: ["인", "오"],
  임: ["사", "묘"], 계: ["사", "묘"],
};
const BRANCHES: EarthlyBranch[] = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];
// 육합 쌍 (인덱스 합이 1 또는 13 → 자축·인해·묘술·진유·사신·오미)
const isHap = (a: EarthlyBranch, b: EarthlyBranch) => {
  const s = BRANCHES.indexOf(a) + BRANCHES.indexOf(b);
  return s === 1 || s === 13;
};
// 충: 인덱스 차이 6
const isChung = (a: EarthlyBranch, b: EarthlyBranch) =>
  Math.abs(BRANCHES.indexOf(a) - BRANCHES.indexOf(b)) === 6;

const pairs = <T,>(xs: T[]) => xs.flatMap((a, i) => xs.slice(i + 1).map((b) => [a, b] as const));

/** 원국 → 요소값. 키는 엑셀 factors 시트의 factor_key 와 같아야 함 */
export function extractFactors(chart: Chart): Factors {
  const { year, month, day, hour } = chart.pillars;
  const dm = day.heavenlyStem; // 일간

  // 일간을 제외한 글자들 (시간 모르면 시주 제외)
  const otherStems = [year.heavenlyStem, month.heavenlyStem, hour?.heavenlyStem].filter(Boolean) as HeavenlyStem[];
  const branches = [year.earthlyBranch, month.earthlyBranch, day.earthlyBranch, hour?.earthlyBranch].filter(Boolean) as EarthlyBranch[];

  const gods: TenGod[] = [
    ...otherStems.map((s) => getTenGod(dm, s)),
    ...branches.map((b) => getBranchTenGod(dm, b)),
  ];
  const count = (...gs: TenGod[]) => gods.filter((g) => gs.includes(g)).length;

  // 신강/신약: 비겁·인성 = 돕는 힘, 나머지 = 빼는 힘. 월지(득령)는 2배
  const monthGod = getBranchTenGod(dm, month.earthlyBranch);
  const helps = (g: TenGod) => ["비견", "겁재", "편인", "정인"].includes(g);
  const support = count("비견", "겁재", "편인", "정인") + (helps(monthGod) ? 1 : 0);
  const total = gods.length + 1;
  const strength = (2 * support - total) / total; // -1 ~ 1

  // 신살: 연지·일지 기준 삼합 그룹에서 찾되, 기준 지지 자신은 제외
  const shinsal = (key: "dohwa" | "yeokma" | "jisal") =>
    [year.earthlyBranch, day.earthlyBranch].some((base, baseIdx) => {
      const target = SAMHAP.find((g) => g.group.includes(base))![key];
      const baseSlot = baseIdx === 0 ? 0 : 2; // branches 배열에서 연지=0, 일지=2
      return branches.some((b, i) => i !== baseSlot && b === target);
    }) ? 1 : 0;

  // 오행 개수 (일간 포함 8글자, 시간 모르면 6글자)
  const elements = [dm, ...otherStems].map(getHeavenlyStemElement)
    .concat(branches.map(getEarthlyBranchElement));
  const water = elements.filter((e) => e === "수").length;

  const jae = count("편재", "정재");
  const gwan = count("편관", "정관");
  const sik = count("식신", "상관");
  const inseong = count("편인", "정인");

  return {
    day_master_strength: Math.round(strength * 100) / 100,
    bigyeop: count("비견", "겁재"),
    siksin: count("식신"),
    sanggwan: count("상관"),
    pyeonjae: count("편재"),
    jeongjae: count("정재"),
    pyeongwan: count("편관"),
    jeonggwan: count("정관"),
    pyeonin: count("편인"),
    jeongin: count("정인"),
    chung: pairs(branches).filter(([a, b]) => isChung(a, b)).length,
    hap: pairs(branches).filter(([a, b]) => isHap(a, b)).length,
    cheoneul: branches.some((b) => CHEONEUL[dm].includes(b)) ? 1 : 0,
    dohwa: shinsal("dohwa"),
    hongyeom: branches.includes(HONGYEOM[dm]) ? 1 : 0,
    yeokma_sal: shinsal("yeokma"),
    jisal: shinsal("jisal"),
    spouse_star: chart.gender === "male" ? jae : gwan,
    siksang_saengjae: sik > 0 && jae > 0 ? 1 : 0,
    gwanin_saengsaeng: gwan > 0 && inseong > 0 ? 1 : 0,
    water_excess: water >= 3 ? 1 : 0,
  };
}
