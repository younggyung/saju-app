import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { contentByLocale } from '@/content';
import { todayFortune, type Chart } from '@/engine';
import { useI18n } from '@/i18n';

import { dateKey } from './format';

/**
 * 오늘(기기 현지 날짜)의 운세. 앱을 켜 둔 채 자정이 지나도 바뀌도록
 * 앱이 다시 앞으로 올 때·1분마다 날짜 키를 확인한다 (키가 같으면 다시 계산하지 않음).
 */
export function useTodayFortune(chart: Chart | null) {
  const { locale } = useI18n();
  const [key, setKey] = useState(() => dateKey(new Date()));

  useEffect(() => {
    const check = () => setKey(dateKey(new Date()));
    const sub = AppState.addEventListener('change', (s) => s === 'active' && check());
    const timer = setInterval(check, 60_000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, []);

  return useMemo(() => {
    if (!chart) return null;
    const [y, m, d] = key.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return { date, ...todayFortune(chart, contentByLocale[locale].daily, date) };
  }, [chart, key, locale]);
}
