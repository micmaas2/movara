// Installeerbaar en offline. Bevat geen gegevens van de gebruiker. De build vult versie en bestandenlijst in.
const CACHE = "movara-__BUILD__", FILES = __FILES__;

self.addEventListener("install", (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  // Bestanden met een hash in de naam veranderen nooit: neem ze over uit de vorige versie.
  await Promise.all(FILES.map(async (f) => {
    const old = f.startsWith("./assets/") && (await caches.match(f, { ignoreVary: true }));
    if (old) await cache.put(f, old); else await cache.add(new Request(f, { cache: "reload" }));
  }));
  await self.skipWaiting();
})()));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("movara-") && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url), scope = new URL(self.registration.scope);
  if (e.request.method !== "GET" || url.origin !== location.origin || !url.pathname.startsWith(scope.pathname)) return;
  if (url.pathname.startsWith(`${scope.pathname}assets/`)) { e.respondWith(caches.match(e.request, { ignoreVary: true }).then((hit) => hit ?? fetch(e.request))); return; }
  const key = e.request.mode === "navigate" ? "./index.html" : e.request;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).catch(async () => (await caches.match(key, { ignoreVary: true })) ?? Response.error()));
});
// Een verslag van de privé-repo. De tekst komt versleuteld binnen en staat verder nergens.
self.addEventListener("push", (e) => {
  let m = {};
  try { m = e.data.json(); } catch { /* dan de algemene tekst */ }
  e.waitUntil(self.registration.showNotification(m.title || "Nieuw verslag in Movara", { body: m.body || "Tik om het te lezen.", icon: "./icon-192.png", lang: "nl", tag: m.url || "movara", renotify: true, data: { url: m.url } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  // Alleen een pagina binnen de app.
  const hash = String(e.notification.data?.url ?? ""), url = new URL(/^#\/[\w/?=&-]*$/.test(hash) ? hash : "#/", self.registration.scope).href;
  e.waitUntil((async () => {
    const [open] = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (!open) { await self.clients.openWindow(url); return; }
    await open.focus();
    open.postMessage({ open: hash });
  })());
});
