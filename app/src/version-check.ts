declare const __BUILD_ID__: string

const RELOAD_KEY = 'salam-build-reload'

async function clearClientCache() {
  if ('serviceWorker' in navigator) {
    const regs = await navigator.serviceWorker.getRegistrations()
    await Promise.all(regs.map((reg) => reg.unregister()))
  }
  if ('caches' in window) {
    const keys = await caches.keys()
    await Promise.all(keys.map((key) => caches.delete(key)))
  }
}

/**
 * 对比服务器上的 version.json，发现新构建时清掉 Service Worker 与缓存并刷新一次。
 * 旧版页面被缓存后用户不会自动看到新内容，这一步保证部署后一个页面周期内生效。
 */
export async function syncBuildVersion(): Promise<void> {
  if (!import.meta.env.PROD) return
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}version.json?t=${Date.now()}`, {
      cache: 'no-store',
    })
    if (!res.ok) return
    const data = (await res.json()) as { buildId?: string }
    if (!data.buildId || data.buildId === __BUILD_ID__) return
    if (sessionStorage.getItem(RELOAD_KEY) === data.buildId) return
    sessionStorage.setItem(RELOAD_KEY, data.buildId)
    await clearClientCache()
    window.location.reload()
  } catch {
    // 离线或请求失败时沿用当前缓存
  }
}
