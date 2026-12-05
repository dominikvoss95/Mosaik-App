import type { ReactNode, SVGProps } from 'react'

function Svg({ children, ...props }: SVGProps<SVGSVGElement> & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {children}
    </svg>
  )
}

export function SunIcon() {
  return (
    <Svg>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </Svg>
  )
}
export function MosaicIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" fill="currentColor" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" fill="currentColor" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" fill="currentColor" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.6" fill="currentColor" />
    </svg>
  )
}
export function MirrorIcon() {
  return (
    <Svg>
      <ellipse cx="12" cy="10.5" rx="6" ry="7.5" />
      <path d="M8.5 21h7M12 18v3M9.5 8.5c.6-1.2 1.6-2 2.8-2.2" />
    </Svg>
  )
}
export function MoreIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="5.5" cy="12" r="1.8" fill="currentColor" />
      <circle cx="12" cy="12" r="1.8" fill="currentColor" />
      <circle cx="18.5" cy="12" r="1.8" fill="currentColor" />
    </svg>
  )
}
export function ChevronLeft() {
  return (
    <Svg className="h-7 w-7">
      <path d="M15 5 8 12l7 7" />
    </Svg>
  )
}
export function ChevronRight() {
  return (
    <Svg className="h-4 w-4">
      <path d="m9 6 6 6-6 6" />
    </Svg>
  )
}
export function CheckIcon() {
  return (
    <Svg className="h-3.5 w-3.5" strokeWidth="2.6">
      <path d="m5 12.5 5 5 9-10" />
    </Svg>
  )
}
export function ArrowIcon() {
  return (
    <Svg className="h-4 w-4" strokeWidth="2.2">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  )
}
export function PlusIcon() {
  return (
    <Svg>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  )
}
export function BookIcon() {
  return (
    <Svg>
      <path d="M4 19.2A2.4 2.4 0 0 1 6.4 17H20" />
      <path d="M6.4 3h13.6v16H6.4A2.4 2.4 0 0 0 4 21.4V5.4A2.4 2.4 0 0 1 6.4 3z" />
    </Svg>
  )
}
export function QuoteIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5" fill="currentColor">
      <path d="M8.5 18c-2.5 0-4.5-2-4.5-4.8C4 9.4 7.2 6.2 11 5.2v2.4C8.8 8.4 7 10.5 7 12.8c.5-.3 1.1-.5 1.8-.5 1.8 0 3.2 1.3 3.2 3.1S10.5 18 8.5 18zm10 0c-2.5 0-4.5-2-4.5-4.8 0-3.8 3.2-7 7-8v2.4c-2.2.8-4 2.9-4 5.2.5-.3 1.1-.5 1.8-.5 1.8 0 3.2 1.3 3.2 3.1S20.3 18 18.5 18z" />
    </svg>
  )
}
export function EyeIcon() {
  return (
    <Svg>
      <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
      <circle cx="12" cy="12" r="2.5" />
    </Svg>
  )
}
export function HeartIcon() {
  return (
    <Svg>
      <path d="M12 19.5S4.5 14.2 4.5 9.8A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.2c0 4.4-7.5 9.7-7.5 9.7z" />
    </Svg>
  )
}
export function FlagIcon() {
  return (
    <Svg>
      <path d="M6 4v16" />
      <path d="M6 5h11l-2.2 4.2L17 13.5H6" />
    </Svg>
  )
}
export function ImageIcon() {
  return (
    <Svg>
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="m3.8 17.2 5-4.2 3.2 2.7 3-3.3 5.2 4.8" />
    </Svg>
  )
}
export function CloseIcon() {
  return (
    <Svg className="h-4 w-4">
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  )
}
export function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true" fill="currentColor">
      <rect x="6.5" y="5" width="4" height="14" rx="1.2" />
      <rect x="13.5" y="5" width="4" height="14" rx="1.2" />
    </svg>
  )
}
