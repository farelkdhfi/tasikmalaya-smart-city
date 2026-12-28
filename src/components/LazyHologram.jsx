import { lazy, Suspense } from 'react'

const Hologram = lazy(() => import('./Hologram'))

export default function LazyHologram(props) {
  return <Suspense fallback={<div className={props.className} />}><Hologram {...props} /></Suspense>
}
