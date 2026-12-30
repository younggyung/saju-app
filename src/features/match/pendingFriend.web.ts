const KEY = 'saju-app:friend';
let memory: string | null = null;

/** 입력 중 새로고침해도 남도록 탭이 열려 있는 동안 보관한다 */
export function setPendingFriend(code: string | null) {
  memory = code;
  try {
    if (code) sessionStorage.setItem(KEY, code);
    else sessionStorage.removeItem(KEY);
  } catch {
    // 저장이 막힌 브라우저: 새로고침하지 않으면 메모리 값으로 이어진다
  }
}

export function getPendingFriend(): string | null {
  try {
    return sessionStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}
