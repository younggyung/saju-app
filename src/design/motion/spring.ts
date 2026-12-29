export type Spring = { damping: number; stiffness: number; mass: number };

/** 0에서 출발해 1로 가는 감쇠 진동의 t초 시점 값 (초기 속도 0, 감쇠비 1 미만만) */
export function springAt({ damping, stiffness, mass }: Spring, t: number): number {
  const omega = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  const damped = omega * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * omega * t) * (Math.cos(damped * t) + ((zeta * omega) / damped) * Math.sin(damped * t));
}

/** 흔들림 폭이 0.5% 아래로 줄어드는 시간(초) */
export function springSettleTime({ damping, mass }: Spring): number {
  return (Math.log(200) * 2 * mass) / damping;
}
