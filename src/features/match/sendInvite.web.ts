import type { ShareOutcome } from '@/features/share/shareResult';
import { shareResult } from '@/features/share/webShare';

export const canInvite: boolean = true;

export const inviteUrl = (origin: string, code: string) => `${origin}/match?ref=match#${code}`;

export const sendInvite = (code: string, text: (url: string) => string): Promise<ShareOutcome> =>
  shareResult(null, text(inviteUrl(window.location.origin, code)));
