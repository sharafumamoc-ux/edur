// ============================================================
// EduR Service Worker v3 - Offline-capable PWA
// Strategy:
//   - Pre-cache app shell at install; SKIP_WAITING immediately
//   - Cache-first for static assets (JS, CSS, images, fonts)
//   - Network-first with cache fallback for navigation (HTML)
//   - Skip /api/* and ICP canister URLs (always network-only)
//   - Broadcast NEW_VERSION to all clients on activate
//   - Delete all old caches on activate
// ============================================================

const CACHE_NAME = "edur-v3";
const OFFLINE_URL = "/index.html";

// Core app shell files to pre-cache on install
const APP_SHELL = [
  "/",
  "/index.html",
  "/manifest.json",
  "/favicon.ico",
];

// ICP / canister URL patterns — never cache these
function isICPRequest(url) {
  return (
    url.includes("/api/v2/") ||
    url.includes("/api/v3/") ||
    url.includes("icp0.io") ||
    url.includes("ic0.app") ||
    url.includes("raw.icp0.io") ||
    url.includes(".icp0.io") ||
    url.includes(".ic0.app")
  );
}

// Static asset extensions — cache aggressively
function isStaticAsset(url) {
  return /\.(js|css|woff2?|ttf|otf|eot|svg|png|jpg|jpeg|gif|webp|ico|json)(\?.*)?$/.test(
    url,
  );
}

// ---- Install: pre-cache app shell + SKIP_WAITING immediately ----
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(APP_SHELL).catch((err) => {
          // Partial failures (e.g. favicon missing) should not block install
          console.warn("[SW] Some shell assets failed to cache:", err);
        }),
      )
      .then(() => self.skipWaiting()),
  );
});

// ---- Activate: clean up old caches + claim clients + broadcast NEW_VERSION ----
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME)
            .map((name) => {
              console.log("[SW] Deleting old cache:", name);
              return caches.delete(name);
            }),
        ),
      )
      .then(() => self.clients.claim())
      .then(() => {
        // Notify all open tabs that a new version is active
        return self.clients.matchAll({ type: "window" }).then((clients) => {
          for (const client of clients) {
            client.postMessage({ type: "NEW_VERSION" });
          }
        });
      }),
  );
});

// ---- Message: handle SKIP_WAITING for manual updates ----
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// ---- Fetch: request interception ----
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = request.url;

  // Only handle GET requests
  if (request.method !== "GET") return;

  // Skip cross-origin requests
  if (!url.startsWith(self.location.origin)) return;

  // Skip ICP canister / API calls — always go to network, never cache
  if (isICPRequest(url)) return;

  // Skip legacy /api/ path — always network
  if (url.includes("/api/")) return;

  // Navigation requests (HTML pages) — network-first, fallback to cached index.html
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Cache the fresh navigation response
          if (response && response.status === 200) {
            const clone = response.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(request, clone))
              .catch(() => {/* ignore cache write errors */});
          }
          return response;
        })
        .catch(() =>
          // Offline: serve cached index.html so the SPA still loads
          caches
            .match(OFFLINE_URL)
            .then((cached) => cached || caches.match("/")),
        ),
    );
    return;
  }

  // Static assets (JS, CSS, images, fonts) — cache-first, update in background
  if (isStaticAsset(url)) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(request).then((cached) => {
          // Kick off a background network update regardless
          const networkFetch = fetch(request)
            .then((response) => {
              if (response && response.status === 200) {
                cache.put(request, response.clone()).catch(() => {/* ignore */});
              }
              return response;
            })
            .catch(() => cached);

          // Serve from cache immediately if available, else wait for network
          return cached ?? networkFetch;
        }),
      ),
    );
    return;
  }

  // Everything else — network-first, fall back to cache
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(request, clone))
            .catch(() => {/* ignore */});
        }
        return response;
      })
      .catch(() => caches.match(request)),
  );
});
