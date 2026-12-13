import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Stop } from 'react-native-svg';

import { color } from '../tokens';
import type { MascotMood } from './types';

/**
 * 먹물 정령 — 2.5D SVG 버전.
 * 붓끝에서 떨어진 먹물 한 방울이 살아난 정령. 방사형 그라데이션 + 하이라이트로 입체감을 낸다.
 * Blender 렌더 이미지가 준비되면 이 파일만 이미지 구현으로 교체한다 (Mascot.tsx의 인터페이스는 유지).
 */

export const VIEWBOX = { width: 120, height: 128 } as const;

const INK = color.ink.ink900;
const EYE = color.ink.white;

export function MascotShadow() {
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`}>
      <Ellipse cx={60} cy={120} rx={30} ry={4.5} fill={INK} opacity={0.12} />
    </Svg>
  );
}

export function MascotBody({ mood }: { mood: MascotMood }) {
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`}>
      <Defs>
        <RadialGradient id="mascot-body" cx="38%" cy="42%" r="70%">
          <Stop offset="0" stopColor="#544D63" />
          <Stop offset="0.55" stopColor={color.ink.ink700} />
          <Stop offset="1" stopColor={INK} />
        </RadialGradient>
      </Defs>

      {/* 붓끝 삐침 */}
      <Path d="M60 26 C57 17 62 10 71 9" stroke={INK} strokeWidth={4.5} strokeLinecap="round" fill="none" />

      {/* 몸: 먹물 방울 */}
      <Path
        d="M60 24 C74 36 99 50 99 78 C99 100 82 114 60 114 C38 114 21 100 21 78 C21 50 46 36 60 24 Z"
        fill="url(#mascot-body)"
      />

      {/* 광택: 큰 반사 + 작은 반짝임 */}
      <Ellipse cx={40} cy={60} rx={9} ry={5} fill={EYE} opacity={0.28} transform="rotate(-35 40 60)" />
      <Circle cx={50} cy={49} r={2} fill={EYE} opacity={0.5} />

      {/* 볼터치 */}
      <Ellipse cx={37} cy={90} rx={6.5} ry={3.5} fill={color.ink.blush} opacity={0.6} />
      <Ellipse cx={83} cy={90} rx={6.5} ry={3.5} fill={color.ink.blush} opacity={0.6} />

      <Face mood={mood} />
    </Svg>
  );
}

function Face({ mood }: { mood: MascotMood }) {
  const line = { stroke: EYE, strokeWidth: 3.5, strokeLinecap: 'round' as const, fill: 'none' };

  switch (mood) {
    case 'happy':
      return (
        <G>
          <Path d="M39 80 Q46 71 53 80" {...line} />
          <Path d="M67 80 Q74 71 81 80" {...line} />
          <Path d="M53 91 Q60 100 67 91 Z" fill={EYE} />
        </G>
      );
    case 'surprised':
      return (
        <G>
          <Ellipse cx={46} cy={78} rx={8.5} ry={10} fill={EYE} />
          <Ellipse cx={74} cy={78} rx={8.5} ry={10} fill={EYE} />
          <Circle cx={46} cy={79} r={3.5} fill={INK} />
          <Circle cx={74} cy={79} r={3.5} fill={INK} />
          <Ellipse cx={60} cy={97} rx={3.5} ry={4.5} fill={EYE} />
        </G>
      );
    case 'sleepy':
      return (
        <G>
          <Path d="M39 80 Q46 84 53 80" {...line} />
          <Path d="M67 80 Q74 84 81 80" {...line} />
          <Path d="M56 94 Q60 96 64 94" {...line} strokeWidth={2.5} />
          {/* z z */}
          <Path d="M86 34 H94 L86 42 H94" stroke={color.ink.ink500} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d="M98 22 H103 L98 27 H103" stroke={color.ink.ink300} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </G>
      );
    case 'default':
    default:
      return (
        <G>
          <Ellipse cx={46} cy={79} rx={7} ry={8.5} fill={EYE} />
          <Ellipse cx={74} cy={79} rx={7} ry={8.5} fill={EYE} />
          <Circle cx={47} cy={81} r={4.5} fill={INK} />
          <Circle cx={75} cy={81} r={4.5} fill={INK} />
          <Circle cx={49} cy={78} r={1.6} fill={EYE} />
          <Circle cx={77} cy={78} r={1.6} fill={EYE} />
          <Path d="M55 93 Q60 98 65 93" {...line} strokeWidth={2.5} />
        </G>
      );
  }
}
