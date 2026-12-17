export const metrics = ['session','home','case','resume','demo','hiring','project','other'] as const
export type Metric = typeof metrics[number]
export type Daily = { day: string; metric: Metric; hits: number }

export function count(metric: Metric) {
  if (typeof window === 'undefined' || location.pathname.startsWith('/admin') || navigator.doNotTrack === '1') return
  void fetch('/api/metrics', {
    method: 'POST', body: metric, credentials: 'omit', keepalive: true,
  }).catch(() => {})
}

export function recordView(path: string) {
  if (path !== '/' && !/^\/projects\/[a-z0-9-]+$/.test(path)) return
  try {
    const last = Number(sessionStorage.getItem('portfolio-visit'))
    const now = Date.now()
    if (!last || now-last > 1800000) count('session')
    sessionStorage.setItem('portfolio-visit',String(now))
  } catch { /* Views still work when storage is blocked. */ }
  count(path === '/' ? 'home' : 'case')
}
