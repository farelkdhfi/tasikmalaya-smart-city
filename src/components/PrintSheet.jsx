import { createPortal } from 'react-dom'

export default function PrintSheet({ children }) {
  return createPortal(<div className="print-only text-[12pt] leading-relaxed text-black">{children}</div>, document.body)
}
