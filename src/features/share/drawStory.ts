import { color, themeColor, type ThemeId } from '@/design';
import { pointOnAxis } from '@/features/result/geometry';
import type { Messages } from '@/i18n';

import { wrapText, type StoryData } from './story';

/** 인스타 스토리 크기. 위아래 약 220px은 스토리 버튼에 가려져서 비워 둔다 */
const W = 1080;
const H = 1920;
const CX = W / 2;
const CARD = { x: 70, y: 220, w: 940, h: 1330, r: 56 };
const FONT = `system-ui, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif`;

const font = (weight: number, size: number) => `${weight} ${size}px ${FONT}`;

/**
 * 결과 공유 이미지(PNG). view-shot이 웹에서 안 돼서 캔버스에 직접 그린다.
 * 화면 캡처 라이브러리를 쓰지 않아 번들이 늘지 않고, 기기 화면 크기와 상관없이 같은 크기로 나온다.
 * 색·좌표 계산은 화면의 결과 카드와 같은 것을 쓴다.
 * "시간 입력" 안내는 본인에게만 쓸모 있어 이미지에는 넣지 않는다.
 */
export async function drawStory(data: StoryData, t: Messages, site: string): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  if (!c) throw new Error('canvas 2d 미지원');

  const text = (s: string, y: number, f: string, fill: string, x = CX) => {
    c.font = f;
    c.fillStyle = fill;
    c.fillText(s, x, y);
  };
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';

  c.fillStyle = color.bg;
  c.fillRect(0, 0, W, H);
  c.save();
  c.shadowColor = 'rgba(22,19,28,0.10)';
  c.shadowBlur = 40;
  c.shadowOffsetY = 12;
  c.fillStyle = color.surface;
  roundRect(c, CARD.x, CARD.y, CARD.w, CARD.h, CARD.r);
  c.fill();
  c.restore();

  // 마스코트를 못 불러와도 나머지는 그린다
  const mascot = await loadImage(assetUri(require('../../../assets/mascot/happy.webp'))).catch(() => null);
  if (mascot) {
    const h = 210;
    const w = (mascot.width / mascot.height) * h;
    c.drawImage(mascot, CX - w / 2, CARD.y + 40, w, h);
  }

  text(t.shareCard.owner(data.nickname), 530, font(500, 40), color.textSecondary);

  // 칭호는 두 줄까지. 넘치면 글자를 줄인다
  const maxWidth = CARD.w - 120;
  let size = 72;
  let lines: string[];
  do {
    c.font = font(800, size);
    lines = wrapText(data.title, maxWidth, (s) => c.measureText(s).width);
    size -= 6;
  } while (lines.length > 2 && size > 40);
  size += 6;
  const lineHeight = size * 1.25;
  const titleTop = 543 + (190 - lines.length * lineHeight) / 2;
  lines.forEach((l, i) => text(l, titleTop + lineHeight * (i + 0.8), font(800, size), color.text));

  drawChips(c, data.top.map((r) => `${r.theme.emoji} ${r.theme.name} ${r.grade.grade}`), 745);
  drawHexagon(c, data, { x: CX, y: 1172 }, 220);

  text(t.share.storyInvite, 1640, font(800, 48), color.text);
  text(site, 1702, font(600, 36), color.textAccent);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG 변환 실패'))), 'image/png'),
  );
}

function drawChips(c: CanvasRenderingContext2D, labels: string[], y: number) {
  c.font = font(700, 32);
  const pad = 28;
  const gap = 16;
  const widths = labels.map((l) => c.measureText(l).width + pad * 2);
  let x = CX - (widths.reduce((a, b) => a + b, 0) + gap * (labels.length - 1)) / 2;
  labels.forEach((l, i) => {
    c.fillStyle = color.surfaceMuted;
    roundRect(c, x, y, widths[i], 60, 30);
    c.fill();
    c.fillStyle = color.textSecondary;
    c.fillText(l, x + widths[i] / 2, y + 42);
    x += widths[i] + gap;
  });
}

function drawHexagon(c: CanvasRenderingContext2D, { main }: StoryData, center: { x: number; y: number }, radius: number) {
  const n = main.length;
  const polygon = (ratio: (i: number) => number) => {
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const p = pointOnAxis(i, n, ratio(i), center, radius);
      if (i === 0) c.moveTo(p.x, p.y);
      else c.lineTo(p.x, p.y);
    }
    c.closePath();
  };

  for (const ring of [0.25, 0.5, 0.75, 1]) {
    polygon(() => ring);
    c.strokeStyle = ring === 1 ? color.ink.ink100 : color.border;
    c.lineWidth = ring === 1 ? 4 : 2.5;
    c.stroke();
  }

  polygon((i) => main[i].display / 100);
  c.globalAlpha = 0.14;
  c.fillStyle = color.primary;
  c.fill();
  c.globalAlpha = 1;
  c.strokeStyle = color.primary;
  c.lineWidth = 6;
  c.lineJoin = 'round';
  c.stroke();

  main.forEach((r, i) => {
    const p = pointOnAxis(i, n, r.display / 100, center, radius);
    c.beginPath();
    c.arc(p.x, p.y, 15, 0, Math.PI * 2);
    c.fillStyle = themeColor[r.theme.theme_id as ThemeId] ?? color.primary;
    c.fill();
    c.strokeStyle = color.surface;
    c.lineWidth = 5;
    c.stroke();

    const l = pointOnAxis(i, n, 1.32, center, radius);
    c.font = font(700, 34);
    c.fillStyle = color.text;
    c.fillText(`${r.theme.emoji} ${r.theme.name}`, l.x, l.y - 2);
    c.font = font(800, 32);
    c.fillStyle = color.textSecondary;
    c.fillText(r.grade.grade, l.x, l.y + 38);
  });
}

/** ctx.roundRect는 iOS 16 미만에 없다 */
function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

const assetUri = (asset: unknown): string => (typeof asset === 'string' ? asset : (asset as { uri: string }).uri);

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
