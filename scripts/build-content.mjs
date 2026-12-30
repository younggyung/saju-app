// saju-content.xlsx → src/content/content.json
// 사용: node scripts/build-content.mjs [xlsx경로] [출력경로]
// package.json: "content": "node scripts/build-content.mjs content/saju-content.xlsx src/content/content.json"
import fs from "node:fs";
import path from "node:path";
import XLSX from "xlsx";
import { z } from "zod";

const [, , src = "content/saju-content.xlsx", out = "src/content/content.json"] = process.argv;

const wb = XLSX.read(fs.readFileSync(src));

const rows = (name) => {
  const ws = wb.Sheets[name];
  if (!ws) fail(`시트 "${name}" 가 없어요 (시트 이름을 바꾸지 마세요)`);
  // 엑셀 행 번호를 같이 들고 다녀서 에러 위치를 알려줌
  return XLSX.utils.sheet_to_json(ws, { defval: null }).map((r, i) => ({ ...r, __row: i + 2 }));
};
const errors = [];
const fail = (msg) => { console.error(`❌ ${msg}`); process.exit(1); };
const err = (sheet, row, msg) => errors.push(`[${sheet}${row === "-" ? "" : ` ${row}행`}] ${msg}`);
const bool = z.preprocess((v) => (typeof v === "string" ? v.toUpperCase() === "TRUE" : v), z.boolean());

// 영어 문구(_en 열)는 비어 있어도 된다. 앱이 한국어로 대신 보여준다
const en = z.string().min(1).nullable().default(null);

const Theme = z.object({
  theme_id: z.string().regex(/^[a-z_]+$/, "영문 소문자/_ 만 가능"),
  name: z.string().min(1), name_en: en, emoji: z.string().min(1),
  group: z.enum(["main", "bonus"]), adult: bool, order: z.number(), enabled: bool,
});
const Grade = z.object({
  theme_id: z.string(), grade: z.enum(["S", "A", "B", "C", "D"]),
  min_score: z.number().int().min(0).max(100), max_score: z.number().int().min(0).max(100),
  title: z.string().min(1), oneliner: z.string().min(1), description: z.string().min(1),
  title_en: en, oneliner_en: en, description_en: en,
});
const Factor = z.object({ factor_key: z.string().min(1), description: z.string().nullable() });
const TEN_GODS = ["비견", "겁재", "식신", "상관", "편재", "정재", "편관", "정관", "편인", "정인"];
const Daily = z.object({
  ten_god: z.enum(TEN_GODS), keyword: z.string().min(1), luck_score: z.number().int().min(0).max(100),
  total: z.string().min(1), money: z.string().min(1), love: z.string().min(1), work: z.string().min(1),
  keyword_en: en, total_en: en, money_en: en, love_en: en, work_en: en,
});
// gap 문구는 누가 높은지 이름이 들어가야 뜻이 통한다
const named = (s) => s.includes("{high}") && s.includes("{low}");
const gap = z.string().refine(named, "{high}와 {low}를 모두 넣어 주세요");
const gapEn = en.refine((s) => s === null || named(s), "{high}와 {low}를 모두 넣어 주세요");
const text = z.string().min(1);
const Match = z.object({
  theme_id: z.string(),
  trait_high: text, trait_low: text, trait_gap: gap, synergy_high: text, synergy_low: text, synergy_gap: gap,
  trait_high_en: en, trait_low_en: en, trait_gap_en: gapEn, synergy_high_en: en, synergy_low_en: en, synergy_gap_en: gapEn,
});
const Weight = z.object({ theme_id: z.string(), factor_key: z.string(), weight: z.number(), memo: z.string().nullable() });

const parse = (sheet, schema) =>
  rows(sheet).flatMap((r) => {
    const res = schema.safeParse(r);
    if (res.success) return [res.data];
    res.error.issues.forEach((i) => err(sheet, r.__row, `${i.path.join(".")}: ${i.message}`));
    return [];
  });

const themes = parse("themes", Theme).sort((a, b) => a.order - b.order);
const grades = parse("grades", Grade);
const factors = parse("factors", Factor);
const weights = parse("weights", Weight);
const daily = parse("daily", Daily);
const match = parse("match", Match);

// --- 교차 검증 ---
const themeIds = new Set();
themes.forEach((t) => { if (themeIds.has(t.theme_id)) err("themes", "-", `theme_id 중복: ${t.theme_id}`); themeIds.add(t.theme_id); });
const mainCount = themes.filter((t) => t.enabled && t.group === "main").length;
if (mainCount !== 6) err("themes", "-", `육각형이라 main은 정확히 6개여야 해요 (현재 ${mainCount}개)`);

const factorKeys = new Set(factors.map((f) => f.factor_key));
weights.forEach((w) => {
  if (!themeIds.has(w.theme_id)) err("weights", "-", `없는 theme_id: ${w.theme_id}`);
  if (!factorKeys.has(w.factor_key)) err("weights", "-", `없는 factor_key: ${w.factor_key}`);
});

for (const t of themes.filter((t) => t.enabled)) {
  const gs = grades.filter((g) => g.theme_id === t.theme_id).sort((a, b) => a.min_score - b.min_score);
  if (!weights.some((w) => w.theme_id === t.theme_id)) err("weights", "-", `${t.theme_id}: 가중치가 하나도 없어요`);
  if (new Set(gs.map((g) => g.grade)).size !== gs.length) err("grades", "-", `${t.theme_id}: 같은 등급이 중복돼요`);
  // 점수 구간이 0~100을 빈틈·겹침 없이 덮는지
  let next = 0;
  for (const g of gs) {
    if (g.min_score !== next) err("grades", "-", `${t.theme_id} ${g.grade}: ${next}점부터 시작해야 하는데 ${g.min_score}점이에요 (빈틈 또는 겹침)`);
    next = g.max_score + 1;
  }
  if (next !== 101) err("grades", "-", `${t.theme_id}: 점수 구간이 100점까지 안 덮여요`);
}
grades.forEach((g) => { if (!themeIds.has(g.theme_id)) err("grades", "-", `없는 theme_id: ${g.theme_id}`); });

const dailyGods = new Set(daily.map((d) => d.ten_god));
TEN_GODS.forEach((g) => { if (!dailyGods.has(g)) err("daily", "-", `십신 "${g}" 행이 없어요`); });
if (daily.length !== TEN_GODS.length) err("daily", "-", `십신 10개가 한 번씩만 있어야 해요 (현재 ${daily.length}행)`);

const mainIds = themes.filter((t) => t.enabled && t.group === "main").map((t) => t.theme_id);
mainIds.forEach((id) => {
  const n = match.filter((m) => m.theme_id === id).length;
  if (n !== 1) err("match", "-", `${id}: 한 행씩 있어야 해요 (현재 ${n}행)`);
});
match.forEach((m) => { if (!mainIds.includes(m.theme_id)) err("match", "-", `main 테마가 아니에요: ${m.theme_id}`); });

if (errors.length) { console.error(`❌ 검증 실패 ${errors.length}건\n` + errors.join("\n")); process.exit(1); }

// 빠진 영어 문구는 실패가 아니라 경고
const missing = [["themes", themes, "theme_id"], ["grades", grades, "theme_id"], ["daily", daily, "ten_god"], ["match", match, "theme_id"]].flatMap(([sheet, list, id]) =>
  list.flatMap((r) => Object.keys(r).filter((k) => k.endsWith("_en") && !r[k]).map((k) => `[${sheet}] ${r[id]}${r.grade ? ` ${r.grade}` : ""}: ${k}`)),
);
if (missing.length) console.warn(`⚠️ 영어 문구가 비어 있어 한국어로 나와요 (${missing.length}개)\n` + missing.join("\n"));

// --- 출력 ---
const content = {
  version: new Date().toISOString(),
  themes: themes.filter((t) => t.enabled).map(({ enabled, ...t }) => ({
    ...t,
    grades: grades.filter((g) => g.theme_id === t.theme_id)
      .sort((a, b) => b.min_score - a.min_score)
      .map(({ theme_id, ...g }) => g),
    weights: Object.fromEntries(weights.filter((w) => w.theme_id === t.theme_id).map((w) => [w.factor_key, w.weight])),
  })),
  daily,
  match,
  factors: factors.map((f) => f.factor_key),
};
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(content, null, 2));
console.log(`✅ ${out} 생성 — 테마 ${content.themes.length}개, 등급 ${grades.length}개, 가중치 ${weights.length}개, 오늘의 운세 ${daily.length}개`);
