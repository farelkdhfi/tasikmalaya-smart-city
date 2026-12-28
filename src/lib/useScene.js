import { useEffect, useId, useRef } from 'react'
import { setScene, setVisible } from '../world/bridge'

const EMPTY = {}

// Kirim isi panggung 3D untuk halaman ini. `scene` harus di-memo.
export function useScene(scene) {
  useEffect(() => { setScene(scene ?? EMPTY) }, [scene])
  useEffect(() => () => setScene(EMPTY), [])
}

// Dunia 3D berhenti menggambar kalau panggungnya sudah tidak terlihat.
export function useStage() {
  const ref = useRef(null)
  const id = useId()
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(id, e.isIntersecting))
    io.observe(ref.current)
    return () => { io.disconnect(); setVisible(id, false) }
  }, [id])
  return ref
}
