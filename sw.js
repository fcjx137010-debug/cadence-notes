/**
 * Cadence PWA · 自动热更新离线缓存 Service Worker
 * 策略：
 * - 页面与核心静态资源（HTML/CSS/JS/JSON）采用「网络优先（带超时）+ 断网瞬间回落离线缓存」：
 *   有网时首次打开即可拉取电脑最新推送的改动，断网或弱网时无缝走本地离线缓存。
 * - 图片/图标采用缓存优先 + 后台静默刷新。
 * - 支持页面通过 postMessage({ type: 'SKIP_WAITING' }) 立即激活新版本。
 */

const CACHE_NAME = "cadence-pwa-2026.12.07.2327";
const NETWORK_TIMEOUT_MS = 3500;
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./data.js",
  "./online-data.js",
  "./exam-data.js",
  "./glossary-data.js",
  "./crossborder-data.js",
  "./spicy-lines-data.js",
  "./dynamics-data.js",
  "./reply-rescue-data.js",
  "./playbooks-games-data.js",
  "./daily-checkins-data.js",
  "./assessment-data.js",
  "./manifest.webmanifest",
  "./ota-manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        PRECACHE_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: "reload" })).catch(() => null)
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

function fetchWithTimeout(request, timeoutMs) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), timeoutMs);
    fetch(request)
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // ota-manifest.json 始终直连网络检查版本（断网回退缓存）
  if (url.pathname.endsWith("/ota-manifest.json")) {
    event.respondWith(
      fetch(new Request(req, { cache: "no-store" }))
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./ota-manifest.json", copy));
          }
          return res;
        })
        .catch(() => caches.match("./ota-manifest.json"))
    );
    return;
  }

  // 页面导航与核心代码（HTML / CSS / JS / WebManifest）：网络优先（3.5s 超时回落缓存）实现首次打开即热更新
  const isCoreAsset =
    req.mode === "navigate" ||
    /\.(html|css|js|webmanifest)$/i.test(url.pathname) ||
    url.pathname.endsWith("/");

  if (isCoreAsset) {
    event.respondWith(
      fetchWithTimeout(new Request(req, { cache: "no-cache" }), NETWORK_TIMEOUT_MS)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            const cacheKey = req.mode === "navigate" ? "./index.html" : req;
            caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then((hit) => {
            if (hit) return hit;
            if (req.mode === "navigate") {
              return caches.match("./index.html").then((idx) => idx || caches.match("./"));
            }
            return hit;
          })
        )
    );
    return;
  }

  // 图标与其他静态资源：缓存优先 + 后台刷新
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const net = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => null);
      return cached || net;
    })
  );
});
