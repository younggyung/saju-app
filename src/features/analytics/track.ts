import type { EventName, TrackArgs } from './events';

/** 네이티브는 아직 통계를 모으지 않는다. 웹 구현은 track.web.ts */
export const analyticsEnabled: boolean = false;
export function track<K extends EventName>(..._args: TrackArgs<K>): void {}
export function forgetVisitor(): void {}
