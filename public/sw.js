// Lưu sẵn game để chơi được khi mất mạng.
// Trang chính: lấy bản mới từ mạng trước, mất mạng thì dùng bản đã lưu.
// Hình, tiếng, mã: dùng bản đã lưu cho nhanh, đồng thời tải bản mới ở nền.
const CACHE = 'hocau-v4';
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png',
  './art/sky.webp', './art/mountains.webp', './art/shore.webp',
  './art/cat-head.webp', './art/cat-head-closed.webp', './art/cat-body.webp', './art/cat-tail.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !fonts) return;
  if (req.mode === 'navigate') {
    // luôn hỏi lại máy chủ, bỏ qua bộ nhớ tạm của trình duyệt, để bản sửa mới hiện ngay
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => {
      const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); return r;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  })));
});
