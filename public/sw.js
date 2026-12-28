// Biozoe service worker.
// - Pages: network first, so every visit online gets the newest release; the
//   cached app shell is used only when the network is unavailable.
// - Hashed build files under assets/: cached on first use (they never change).
// - Other files in this app's scope (icons, manifest): served from cache and
//   refreshed in the background.
// Only GET requests inside this app's own scope are handled. Nothing from other
// sites is cached, and nothing is sent anywhere.
// The build stamps BUILD so that every release installs as an update.

const BUILD = "__BIOZOE_BUILD__";
const SHELL_CACHE = "biozoe-shell-" + BUILD;
const ASSET_CACHE = "biozoe-assets-v1";
const ASSET_CACHE_LIMIT = 80;
const SCOPE = new URL(self.registration.scope);
const SHELL_URL = new URL("./", SCOPE).href;
const SHELL_FILES = [
  "./",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
].map((path) => new URL(path, SCOPE).href);

self.addEventListener("install", (event) => {
  // A previous release may still be fresh in the browser HTTP cache. Do not
  // seed a new build-labelled cache with the previous release’s HTML.
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_FILES.map((url) => new Request(url, { cache: "reload" })))));
  // A new release waits until the page asks for it (the "update available"
  // prompt), so an open session is never swapped out mid-use.
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith("biozoe-shell-") && name !== SHELL_CACHE)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "biozoe:apply-update") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;

  if (request.mode === "navigate") {
    event.respondWith(pageFromNetworkFirst(request));
  } else if (url.pathname.startsWith(SCOPE.pathname + "assets/")) {
    event.respondWith(assetFromCacheFirst(request));
  } else {
    event.respondWith(fileFromCacheThenRefresh(request, event));
  }
});

async function pageFromNetworkFirst(request) {
  try {
    const response = await fetch(request, { cache: "reload" });
    if (response.ok && request.url === SHELL_URL) {
      const cache = await caches.open(SHELL_CACHE);
      await cache.put(SHELL_URL, response.clone());
    }
    return response;
  } catch (error) {
    const cache = await caches.open(SHELL_CACHE);
    const cached = (await cache.match(request)) || (await cache.match(SHELL_URL));
    if (cached) return cached;
    throw error;
  }
}

async function assetFromCacheFirst(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
    await trimCache(cache, ASSET_CACHE_LIMIT);
  }
  return response;
}

async function fileFromCacheThenRefresh(request, event) {
  const cache = await caches.open(SHELL_CACHE);
  const cached = await cache.match(request);
  const refresh = fetch(request)
    .then(async (response) => {
      if (response.ok) await cache.put(request, response.clone());
      return response;
    })
    .catch(() => undefined);
  if (cached) {
    event.waitUntil(refresh);
    return cached;
  }
  const response = await refresh;
  return response || Response.error();
}

async function trimCache(cache, limit) {
  const keys = await cache.keys();
  const excess = keys.length - limit;
  for (let index = 0; index < excess; index += 1) {
    await cache.delete(keys[index]);
  }
}
