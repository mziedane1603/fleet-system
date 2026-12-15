/* سجلّ — Service Worker (v1.2): الهيكل بيتخزن للتشغيل السريع/الأوفلاين. بيانات Firestore ما بتتخزنش هنا (الكاش بتاعها جوه Firestore نفسه). */
const VER = 'sijill-v1.4';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const CDN = ['cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.hostname.endsWith('googleapis.com') && !url.hostname.startsWith('fonts')) return;   // Firestore / Auth: مباشر
  if (url.origin === location.origin) {
    // صفحات التطبيق: الشبكة أولاً (أحدث نسخة) وإلا الكاش
    e.respondWith(fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(VER).then(c => c.put(req, cp)); } return r; }).catch(() => caches.match(req).then(m => m || caches.match('./index.html'))));
  } else if (CDN.includes(url.hostname)) {
    // مكتبات وخطوط: كاش أولاً + تحديث بالخلفية
    e.respondWith(caches.match(req).then(m => { const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(VER).then(c => c.put(req, cp)); } return r; }).catch(() => m); return m || net; }));
  }
});
