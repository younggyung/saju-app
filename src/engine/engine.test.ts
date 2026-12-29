import { describe, expect, it } from "vitest";
import { calibration as cal, content } from "../content";
import { analyze, dayPillarLabel, extractFactors, stemLabel, toChart, todayFortune, toPercentile } from "./index";

const themes = content.themes;
// manseryeok README 예시: 1992-10-24 05:30 → 임신 / 경술 / 계유 / 을묘
const base = { year: 1992, month: 10, day: 24, hour: 5, minute: 30, gender: "female" as const };

describe("원국", () => {
  it("라이브러리 예시와 같은 원국이 나온다", () => {
    const { pillars } = toChart(base);
    const s = (p: { heavenlyStem: string; earthlyBranch: string } | null) => p && p.heavenlyStem + p.earthlyBranch;
    expect([s(pillars.year), s(pillars.month), s(pillars.day), s(pillars.hour)]).toEqual(["임신", "경술", "계유", "을묘"]);
  });

  it("시간을 모르면 시주를 빼고, 연·월·일주는 그대로", () => {
    const c = toChart({ ...base, hour: null, minute: null });
    expect(c.hourKnown).toBe(false);
    expect(c.pillars.hour).toBeNull();
    expect(c.pillars.day.heavenlyStem).toBe("계");
  });
});

describe("출생 시각 기준 (30분 보정 · 서머타임 · 자시)", () => {
  const at = (year: number, month: number, day: number, hour: number, minute: number) => {
    const { day: d, hour: h } = toChart({ year, month, day, hour, minute, gender: "female" }).pillars;
    return `${d.heavenlyStem}${d.earthlyBranch} ${h?.heavenlyStem}${h?.earthlyBranch}`;
  };

  it("07:10은 06:40으로 보아 묘시 (시중 만세력과 대조함)", () => {
    expect(at(1998, 4, 29, 7, 10)).toBe("병오 신묘");
    expect(at(1998, 4, 29, 7, 30)).toBe("병오 임진");
  });

  it("23:30부터 다음 날 자시, 자정을 넘겨도 같은 날·같은 시주", () => {
    expect(at(1998, 4, 29, 23, 29)).toBe("병오 기해");
    expect(at(1998, 4, 29, 23, 30)).toBe("정미 경자");
    expect(at(1998, 4, 30, 0, 10)).toBe("정미 경자");
    expect(at(1998, 4, 30, 1, 29)).toBe("정미 경자");
    expect(at(1998, 4, 30, 1, 30)).toBe("정미 신축");
  });

  it("서머타임(1988년 여름)은 1시간 더 뺀다", () => {
    // 10:10 → 1988년은 08:40(진시), 서머타임이 없던 1998년은 09:40(사시)
    expect(at(1988, 7, 1, 10, 10).slice(-1)).toBe("진");
    expect(at(1998, 7, 1, 10, 10).slice(-1)).toBe("사");
  });
});

describe("요소 추출 — 계유일주 (임신·경술·계유·을묘)", () => {
  // 일간 계(수-). 임=겁재, 경=정인, 을=식신 / 신=정인, 술=정관, 유=편인, 묘=식신
  const f = extractFactors(toChart(base));
  it("십신 개수", () => {
    expect(f.bigyeop).toBe(1);
    expect(f.jeongin).toBe(2);
    expect(f.pyeonin).toBe(1);
    expect(f.siksin).toBe(2);
    expect(f.jeonggwan).toBe(1);
    expect(f.pyeonjae + f.jeongjae).toBe(0);
  });
  it("충·합: 묘유충 1, 묘술합 1", () => {
    expect(f.chung).toBe(1);
    expect(f.hap).toBe(1);
  });
  it("신살: 천을귀인(계→묘), 도화(신자진→유, 연지 신 기준)", () => {
    expect(f.cheoneul).toBe(1);
    expect(f.dohwa).toBe(1);
  });
  it("구조: 관인상생 O, 식상생재 X, 배우자성(여→관성) 1", () => {
    expect(f.gwanin_saengsaeng).toBe(1);
    expect(f.siksang_saengjae).toBe(0);
    expect(f.spouse_star).toBe(1);
  });
});

describe("점수", () => {
  it("백분위는 0~100, 컷 아래면 0 근처, 위면 100 근처", () => {
    const cuts = Array.from({ length: 100 }, (_, i) => i);
    expect(toPercentile(-5, cuts)).toBe(0);
    expect(toPercentile(500, cuts)).toBe(100);
    expect(toPercentile(49.5, cuts)).toBe(50);
  });

  it("analyze: main 6축, 등급이 모두 매칭되고, 19금은 옵션일 때만", () => {
    const off = analyze(base, { themes }, cal);
    expect(off.main).toHaveLength(6);
    expect(off.bonus.map((r) => r.theme.theme_id)).toEqual(["yeokma"]);
    off.main.forEach((r) => {
      expect(r.grade).toBeDefined();
      expect(r.display).toBeGreaterThanOrEqual(20);
    });
    const on = analyze(base, { themes }, cal, { adult: true });
    expect(on.bonus.map((r) => r.theme.theme_id)).toContain("pervert");
    expect(on.title.label).toContain(" × ");
  });
});

describe("오늘의 운세", () => {
  it("일간 대비 오늘 일진의 십신으로 콘텐츠를 고른다", () => {
    const chart = toChart(base);
    const r = todayFortune(chart, content.daily, new Date(2026, 11, 2));
    expect(r.total.length).toBeGreaterThan(0);
    expect(["비견", "겁재", "식신", "상관", "편재", "정재", "편관", "정관", "편인", "정인"]).toContain(r.tenGod);
    expect(r.myStem).toBe(chart.pillars.day.heavenlyStem);
  });

  it("같은 날이면 시각과 무관하게 같은 일진", () => {
    const a = todayFortune(toChart(base), content.daily, new Date(2026, 11, 15, 0, 5));
    const b = todayFortune(toChart(base), content.daily, new Date(2026, 11, 15, 23, 55));
    expect(a.dayPillar).toEqual(b.dayPillar);
    expect(dayPillarLabel(a.dayPillar)).toBe("계해일(癸亥日)");
  });

  it("천간 표기", () => {
    expect(stemLabel("갑")).toBe("갑목(甲木)");
    expect(stemLabel("계")).toBe("계수(癸水)");
  });
});
