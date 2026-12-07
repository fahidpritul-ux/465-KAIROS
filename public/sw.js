const cacheName = 'kairos-v2'
const offline = '/offline.html'
const shell = ['/', offline, '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/media/logo.png', '/media/terminal.webp', '/media/odyssey-0.webp']

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll(shell)
    const document = await cache.match('/')
    const html = await document.text()
    const entryAssets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(match => match[1])
    await cache.addAll(entryAssets)
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('kairos-') && key !== cacheName).map(key => caches.delete(key)))).then(() => self.clients.claim()))
})

self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  if (request.mode !== 'navigate' && !/^\/(assets|media)\//.test(url.pathname) && !shell.includes(url.pathname)) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    const cached = await cache.match(request)
    if (cached && request.mode !== 'navigate') return cached
    try {
      const response = await fetch(request)
      if (response.ok) await cache.put(request, response.clone()).catch(() => {})
      return response
    } catch {
      if (cached && request.mode === 'navigate') return cached
      return request.mode === 'navigate' ? cache.match(offline) : Response.error()
    }
  })())
})
