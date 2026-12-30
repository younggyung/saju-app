/** 비교 링크로 처음 온 사람이 자기 정보를 입력하는 동안 친구 코드를 맡아 둔다. 웹은 pendingFriend.web.ts */
let pending: string | null = null;

export const setPendingFriend = (code: string | null) => {
  pending = code;
};
export const getPendingFriend = (): string | null => pending;
