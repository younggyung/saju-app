// Blender를 찾아 scripts/mascot/render.py 를 헤드리스로 실행한다.
// 사용: npm run mascot [-- happy sleepy]   (표정 이름을 주면 그것만 렌더)
// Blender 위치: 환경변수 BLENDER > PATH의 blender > OS별 기본 설치 경로
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, 'render.py');

function findBlender() {
  if (process.env.BLENDER) return process.env.BLENDER;
  const probe = spawnSync(process.platform === 'win32' ? 'where' : 'which', ['blender'], { encoding: 'utf8' });
  if (probe.status === 0) return probe.stdout.split(/\r?\n/)[0].trim();

  const candidates = [];
  if (process.platform === 'win32') {
    const base = 'C:\\Program Files\\Blender Foundation';
    if (fs.existsSync(base)) {
      for (const dir of fs.readdirSync(base).sort().reverse()) candidates.push(path.join(base, dir, 'blender.exe'));
    }
  } else if (process.platform === 'darwin') {
    candidates.push('/Applications/Blender.app/Contents/MacOS/Blender');
  }
  return candidates.find((p) => fs.existsSync(p));
}

const blender = findBlender();
if (!blender) {
  console.error('Blender를 찾지 못했어요. 설치하거나 BLENDER 환경변수에 실행 파일 경로를 넣어주세요.');
  process.exit(1);
}

const moods = process.argv.slice(2);
const result = spawnSync(blender, ['--background', '--factory-startup', '--python', script, '--', ...moods], {
  stdio: 'inherit',
});
process.exit(result.status ?? 1);
