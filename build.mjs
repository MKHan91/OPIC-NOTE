// 빌드: TypeScript 묶기 → dist/site(호스팅용 폴더), dist/opic-al-note.html(파일 하나짜리)
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync } from 'node:fs';

mkdirSync('dist/site', { recursive: true });
// 담아 둔 목소리: 모든 목소리에 파일이 있는 문장만 앱에 알려 줍니다(scripts/voices.py가 만듦).
const clips = [...readFileSync('src/voice.ts', 'utf8').matchAll(/\{ id: '(\w+)'/g)].map(m => 'dist/site/audio/' + m[1]).map(d => new Set(existsSync(d) ? readdirSync(d).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)) : []));
const recKeys = [...clips[0]].filter(k => clips.every(c => c.has(k))).sort().join(' ');
await build({ entryPoints: ['src/main.ts'], define: { REC_KEYS: JSON.stringify(recKeys) }, bundle: true, format: 'iife', target: ['es2018'], charset: 'utf8', minify: process.argv.includes('--minify'), outfile: 'dist/site/app.js', logLevel: 'warning' });

const css = readFileSync('src/base.css', 'utf8') + '\n' + readFileSync('src/extra.css', 'utf8');
const shell = readFileSync('src/shell.html', 'utf8');
const js = readFileSync('dist/site/app.js', 'utf8');
const head = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>OPIc Note</title>
<meta name="claude:search" content="OPIc 영어 말하기 시험의 AL 등급을 목표로 매일 연습하는 개인용 학습 앱. 홈의 주간 학습 경로에서 오늘 레슨을 열면 진행 막대가 있는 전체 화면에서 배우기, 연습, 실전 순서로 질문 듣기, AL 추천 답변 따라 말하기, 큰 마이크로 답하기, 자가 점검을 한 단계씩 넘긴다. 연속 학습일, 표현 복습 카드, 기록, 분석, 모의고사 탭이 있다. 남색 잉크와 세리프 영어 지문. 스피킹 코치, 오픽 연습 노트.">
<meta name="theme-color" content="#2447D6">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+KR:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,400;6..72,500&display=swap" rel="stylesheet">`;

// 1) 호스팅용: 파일이 나뉘어 있고 홈 화면 설치와 오프라인 캐시를 지원
writeFileSync('dist/site/styles.css', css);
writeFileSync('dist/site/index.html', `<!DOCTYPE html>
<html lang="ko">
<head>
${head}
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-hi-192.png">
<link rel="apple-touch-icon" href="icon-hi-192.png">
<link rel="stylesheet" href="styles.css">
</head>
<body>
${shell}<script src="app.js"></script>
</body>
</html>
`);
for (const f of readdirSync('public')) copyFileSync('public/' + f, 'dist/site/' + f);
// 파일 내용이 바뀐 빌드에서만 버전이 바뀌고, 그때만 폰이 새로 받습니다.
const ver = createHash('sha256');
for (const f of readdirSync('dist/site', { withFileTypes: true }).filter(f => f.isFile()).map(f => f.name).sort()) ver.update(readFileSync('dist/site/' + f));
writeFileSync('dist/site/sw.js', readFileSync('public/sw.js', 'utf8').replace("'__VER__'", `'${ver.digest('hex').slice(0, 12)}'`));

// 2) 파일 하나짜리: 이 파일만 있으면 어디서든 열림
writeFileSync('dist/opic-al-note.html', `<!DOCTYPE html>
<html lang="ko">
<head>
${head}
<style>
${css}</style>
</head>
<body>
${shell}<script>
${js.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>
`);
console.log(`빌드 완료: dist/site/, dist/opic-al-note.html · 담아 둔 목소리 문장 ${recKeys ? recKeys.split(' ').length : 0}개`);
