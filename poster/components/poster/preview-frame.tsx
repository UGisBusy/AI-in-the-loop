"use client"

import { useEffect, useRef, useState } from "react"

export function PreviewFrame({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const frame = ref.current
    if (!frame) return
    const observer = new ResizeObserver(([entry]) => {
      setScale(Math.min(1, entry.contentRect.width / (210 * 96 / 25.4)))
    })
    observer.observe(frame)
    return () => observer.disconnect()
  }, [])
  return <div className="preview-frame" ref={ref} style={{height: 297 * 96 / 25.4 * scale}}>
    <div style={{transform: `scale(${scale})`, transformOrigin: "top left"}}>{children}</div>
  </div>
}
