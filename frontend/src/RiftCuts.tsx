import { useEffect, useRef } from 'react'
import './rift-cuts.css'

const marks = [
  ['01', 'ISSUE', 'CUT / A'],
  ['02', 'SETTLE', 'CUT / B'],
  ['03', 'VERIFY', 'CUT / C'],
] as const

/** A decorative gutter: scroll moves the paper, never the adjacent reading surface. */
export default function RiftCuts({stage}: {stage: 1 | 2 | 3}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const paint = () => {
      frame = 0
      if (media.matches) { el.style.removeProperty('--rift-p'); return }
      const r = el.getBoundingClientRect(), h = window.innerHeight || 1
      if (r.bottom < 0 || r.top > h) return
      const lastTop = r.top + window.scrollY - Math.max(0, document.documentElement.scrollHeight - h)
      const end = Math.max(h * .42, Math.min(h * .92, lastTop))
      const t = Math.max(0, Math.min(1, (h * .94 - r.top) / (h * .94 - end)))
      el.style.setProperty('--rift-p', (t*t*(3-2*t)).toFixed(4))
    }
    const schedule = () => { if (!frame && !media.matches) frame = requestAnimationFrame(paint) }
    paint()
    addEventListener('scroll', schedule, {passive: true})
    addEventListener('resize', schedule)
    media.addEventListener('change', paint)
    return () => {
      removeEventListener('scroll', schedule); removeEventListener('resize', schedule)
      media.removeEventListener('change', paint); cancelAnimationFrame(frame)
    }
  }, [])
  const [n, label, code] = marks[stage-1]
  return <div ref={ref} className={'q-rift q-rift--'+stage} aria-hidden="true">
    <i className="q-rift__jaw q-rift__jaw--a"/><i className="q-rift__jaw q-rift__jaw--b"/>
    <div className="q-rift__register"><span>{code}</span><b>{label}</b><span>{n} / 03</span></div>
  </div>
}
