// 저장해 둔 파일로 바로 열고(오프라인 포함), 빌드 내용이 바뀌면 새 버전을 통째로 받아 갈아탑니다.
// __VER__는 build.mjs가 파일 내용의 해시로 바꿉니다. 값이 바뀌어야 폰이 새 버전을 알아챕니다.
const APP = 'opic-al-note-', CACHE = APP + '4f7a2839e145';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
// cache: 'reload' = 브라우저가 10분쯤 들고 있는 옛 파일이 새 버전에 섞이지 않게 서버에서 새로 받습니다.
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
// 같은 github.io 주소를 쓰는 다른 앱의 저장분은 건드리지 않도록 이 앱 것만 지웁니다.
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(APP) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
