/**
 * 배너 광고 단위 ID 고르기. 개발 빌드이거나 실제 ID가 없으면 무조건 구글 테스트 ID.
 * 실제 ID로 개발 중 광고를 누르면 계정 정지 사유라서, "실제 ID + 배포 빌드"일 때만 실제 ID를 쓴다.
 */
export function pickBannerUnit({ isDev, realId, testId }: { isDev: boolean; realId?: string; testId: string }): string {
  return !isDev && realId ? realId : testId;
}
