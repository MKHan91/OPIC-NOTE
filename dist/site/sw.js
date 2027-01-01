// 저장해 둔 파일로 바로 열고(오프라인 포함), 빌드 내용이 바뀌면 새 버전을 통째로 받아 갈아탑니다.
// __VER__는 build.mjs가 파일 내용의 해시로 바꿉니다. 값이 바뀌어야 폰이 새 버전을 알아챕니다.
const APP = 'opic-al-note-', CACHE = APP + 'd31f1aaadaa2', AUDIO = APP + 'audio-2';   // 이미 올린 음성을 고쳐 다시 만들면 숫자를 올림: 폰에 저장된 옛 소리를 비우고 새로 받음
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'manifest.webmanifest', 'icon-hi-192.png', 'icon-hi-512.png'];
// cache: 'reload' = 브라우저가 10분쯤 들고 있는 옛 파일이 새 버전에 섞이지 않게 서버에서 새로 받습니다.
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
// 같은 github.io 주소를 쓰는 다른 앱의 저장분은 건드리지 않도록 이 앱 것만 지웁니다.
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(APP) && k !== CACHE && k !== AUDIO).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // 목소리 파일은 들은 것만 따로 저장하고, 앱이 새 버전이 되어도 남겨 둡니다.
  if (/\/audio\/\w+\/\w+\.mp3$/.test(new URL(e.request.url).pathname)) {
    e.respondWith(caches.open(AUDIO).then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()); return n; }))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
