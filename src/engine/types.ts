import type { EarthlyBranch, FourPillars, Gender, HeavenlyStem, TenGod } from "manseryeok";

export type { EarthlyBranch, Gender, HeavenlyStem, TenGod };

/** 사용자가 입력하는 출생 정보 */
export interface BirthInput {
  year: number;
  month: number;
  day: number;
  /** 태어난 시간을 모르면 null */
  hour: number | null;
  minute: number | null;
  isLunar?: boolean;
  isLeapMonth?: boolean;
  gender: Gender;
}

/** 엔진 내부에서 쓰는 원국. 시간을 모르면 hour = null */
export interface Chart {
  pillars: Omit<FourPillars, "hour"> & { hour: FourPillars["hour"] | null };
  gender: Gender;
  hourKnown: boolean;
}

/** factors 시트의 factor_key 와 1:1로 대응 */
export type FactorKey =
  | "day_master_strength"
  | "bigyeop" | "siksin" | "sanggwan" | "pyeonjae" | "jeongjae"
  | "pyeongwan" | "jeonggwan" | "pyeonin" | "jeongin"
  | "chung" | "hap"
  | "cheoneul" | "dohwa" | "hongyeom" | "yeokma_sal" | "jisal"
  | "spouse_star" | "siksang_saengjae" | "gwanin_saengsaeng" | "water_excess";

export type Factors = Record<FactorKey, number>;
