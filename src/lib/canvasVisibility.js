import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Tracks whether a canvas wrapper is near/in the viewport and the page is visible,
 * returning [wrapRef, visibleRef, active] so Three.js loops can pause when idle.
 */
export function useCanvasActive(rootMargin = '120px') {
  const wrapRef = useRef(null)
  const visibleRef = useRef(true)
  const inViewRef = useRef(true)
  const [active, setActive] = useState(true)

  useEffect(() => {
    const el = wrapRef.current
    const updateActive = () => {
      const next = inViewRef.current && !document.hidden
      visibleRef.current = next
      setActive(next)
    }

    let io
    if (el && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        ([entry]) => {
          inViewRef.current = entry.isIntersecting
          updateActive()
        },
        { rootMargin, threshold: 0 },
      )
      io.observe(el)
    }

    document.addEventListener('visibilitychange', updateActive)
    updateActive()

    return () => {
      io?.disconnect()
      document.removeEventListener('visibilitychange', updateActive)
    }
  }, [rootMargin])

  return [wrapRef, visibleRef, active]
}

/**
 * Registers WebGL context loss/restore listeners and returns a cleanup callback.
 */
export function useWebGLContextListeners(label) {
  const cleanupRef = useRef(null)

  useEffect(() => () => cleanupRef.current?.(), [])

  return useCallback(
    ({ gl }) => {
      const canvas = gl.domElement
      if (!canvas) return
      cleanupRef.current?.()
      const onLost = (e) => {
        e.preventDefault()
        console.warn(`[${label}] WebGL context lost`)
      }
      const onRestored = () => {
        console.warn(`[${label}] WebGL context restored`)
      }
      canvas.addEventListener('webglcontextlost', onLost, false)
      canvas.addEventListener('webglcontextrestored', onRestored, false)
      cleanupRef.current = () => {
        canvas.removeEventListener('webglcontextlost', onLost, false)
        canvas.removeEventListener('webglcontextrestored', onRestored, false)
        cleanupRef.current = null
      }
    },
    [label],
  )
}
