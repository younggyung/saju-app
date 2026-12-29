// 엑셀 → JSON 결과물을 타입과 함께 내보내는 단일 진입점. 앱은 여기서만 import
import raw from "./content.json";
import cal from "./calibration.json";
import type { Calibration } from "../engine";
import type { Locale } from "../i18n/locale";
import { localizeContent, type Content } from "./localize";

/** 한국어 원본 */
export const content = raw as unknown as Content;
/** 언어별 콘텐츠. 화면에서는 useI18n()의 locale로 고른다 */
export const contentByLocale: Record<Locale, Content> = { ko: content, en: localizeContent(content, "en") };
export const calibration = cal as Calibration;
