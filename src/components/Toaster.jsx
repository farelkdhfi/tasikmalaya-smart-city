import { useEffect, useRef, useState } from 'react'

export default function Toaster() {
  const ref = useRef(null)
  const [item, setItem] = useState(null)
  useEffect(() => {
    let id
    const show = (e) => {
      setItem(e.detail)
      // Popover menaruh pesan di atas dialog yang sedang terbuka.
      ref.current.hidePopover?.()
      ref.current.showPopover?.()
      clearTimeout(id)
      id = setTimeout(() => { setItem(null); ref.current?.hidePopover?.() }, e.detail.tone === 'danger' ? 6000 : 3000)
    }
    window.addEventListener('tsc:toast', show)
    return () => { window.removeEventListener('tsc:toast', show); clearTimeout(id) }
  }, [])
  return (
    <div ref={ref} popover="manual" role="status" aria-live="polite"
      className={`inset-auto bottom-20 left-1/2 m-0 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-full px-5 py-3 text-[15px] font-medium text-white lg:bottom-8 ${item?.tone === 'danger' ? 'bg-danger' : 'border border-line bg-raised'}`}>
      {item?.text}
    </div>
  )
}
