// 엑셀 → JSON 결과물을 타입과 함께 내보내는 단일 진입점. 앱은 여기서만 import
import raw from "./content.json";
import cal from "./calibration.json";
import type { Calibration, DailyContent, ThemeContent } from "../engine";

export const content = raw as unknown as { version: string; themes: ThemeContent[]; daily: DailyContent[]; factors: string[] };
export const calibration = cal as Calibration;
