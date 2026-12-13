export const MASCOT_MOODS = ['default', 'happy', 'surprised', 'sleepy'] as const;

export type MascotMood = (typeof MASCOT_MOODS)[number];
