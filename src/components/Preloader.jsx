import { useEffect, useRef, useState } from 'react'

export default function Preloader({ onDone }) {
  const [n, setN] = useState(0)
  const [out, setOut] = useState(false)
  const [gone, setGone] = useState(false)
  const onDoneRef = useRef(onDone)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    try {
      if (sessionStorage.getItem('portfolio_booted') === '1') {
        onDoneRef.current?.()
        setGone(true)
        return
      }
    } catch {
      // Ignore sessionStorage errors
    }

    let cancelled = false
    let v = 0
    let outTimer = 0
    let goneTimer = 0

    const id = setInterval(() => {
      v += Math.random() * 15 + 7
      if (v >= 100) {
        v = 100
        clearInterval(id)
        try {
          sessionStorage.setItem('portfolio_booted', '1')
        } catch {}
        outTimer = setTimeout(() => {
          if (cancelled) return
          setOut(true)
          onDoneRef.current?.()
        }, 300)
        goneTimer = setTimeout(() => {
          if (!cancelled) setGone(true)
        }, 1400)
      }
      setN(Math.floor(v))
    }, 100)

    return () => {
      cancelled = true
      clearInterval(id)
      clearTimeout(outTimer)
      clearTimeout(goneTimer)
    }
  }, [])

  if (gone) return null

  return (
    <div className={`preloader${out ? ' out' : ''}`}>
      <span className="pre-corner pc-tl mono">LAVISH RAHANGDALE</span>
      <span className="pre-corner pc-tr mono">PORTFOLIO_OS v2.0</span>
      <span className="pre-corner pc-bl mono">AI × WEB × ML</span>
      <div className="pre-inner">
        <div className="pre-num grad">{n}%</div>
        <p className="pre-label mono">INITIALIZING NEURAL INTERFACE</p>
        <div className="pre-bar">
          <i style={{ width: `${n}%` }} />
        </div>
      </div>
    </div>
  )
}
