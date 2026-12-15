import AsyncStorage from '@react-native-async-storage/async-storage';

import { DEFAULT_SAVED, STORAGE_KEY, parseSaved, serialize, type Saved } from './persist';

/**
 * 기기 저장소 읽기/쓰기. 웹에선 localStorage.
 * 저장소를 못 쓰는 환경(사생활 보호 모드 등)이어도 앱은 메모리만으로 동작해야 하므로 오류는 삼킨다.
 */
export async function loadSaved(): Promise<Saved> {
  try {
    return parseSaved(await AsyncStorage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_SAVED;
  }
}

export async function writeSaved(saved: Saved): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, serialize(saved));
  } catch {
    // 저장 실패는 다음 실행 때 다시 입력하면 되는 수준이라 사용자에게 알리지 않는다
  }
}

export async function clearSaved(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // 위와 같음
  }
}
