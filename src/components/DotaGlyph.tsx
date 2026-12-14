import type { ReactNode, SVGProps } from 'react'

export type DotaGlyphKind =
  | 'sigil' | 'flame' | 'search' | 'attribute' | 'species' | 'position'
  | 'spark' | 'trophy' | 'lock' | 'eye' | 'share' | 'arrow'
  | 'check' | 'cross' | 'partial' | 'up' | 'shield'
  | 'swords' | 'voice' | 'ability' | 'artwork' | 'cube' | 'dota'

type Props = SVGProps<SVGSVGElement> & {
  kind: DotaGlyphKind
  size?: number
  framed?: boolean
}

const icons: Record<DotaGlyphKind, ReactNode> = {
  sigil: <><path d="M12 3 21 8v8l-9 5-9-5V8z"/><path d="m8 10 8 8m0-8-8 8"/></>,
  flame: <path d="M8.5 14.5c0-3.5 2.5-5 3.5-9 2.5 2 5 4.5 5 8a4 4 0 0 1-8 1Zm-3 2.5a6.5 6.5 0 1 0 13 0c0-1.3-.4-2.4-1.1-3.5"/>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
  attribute: <><path d="m12 2 2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2Z"/><path d="M19 14v6m-3-3h6"/></>,
  species: <><path d="M12 3 3 20h18L12 3Z"/><path d="m12 9 4 8H8l4-8Z"/></>,
  position: <><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/></>,
  spark: <path d="m12 3 1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9L12 3Z"/>,
  trophy: <><path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5v2a4 4 0 0 0 4 4m7-6h3v2a4 4 0 0 1-4 4m-3 1v4m-4 3h8m-7-3h6"/></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
  share: <><path d="M12 16V3m-5 5 5-5 5 5"/><path d="M5 13v7h14v-7"/></>,
  arrow: <><path d="M5 12h14m-6-6 6 6-6 6"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  cross: <path d="m6 6 12 12M18 6 6 18"/>,
  partial: <><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/></>,
  up: <><path d="M12 19V5m-6 6 6-6 6 6"/></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
  swords: <><path d="m14.5 17.5 3 3L22 16l-3-3"/><path d="m3 3 7.5 7.5"/><path d="M13 7 7 13"/><path d="m8 8 8 8"/><path d="m2 2 5 5"/><path d="m16 8 6-6"/><path d="m14 10 8 8"/><path d="m2 22 6-6"/></>,
  voice: <><path d="M2 10v4m4-8v12m4-15v18m4-13v8m4-11v14m4-9v4"/></>,
  ability: <><path d="m13 2-3 9H4l7 11 3-9h6L13 2Z"/></>,
  artwork: <><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></>,
  cube: <><path d="m12 2 9 5v10l-9 5-9-5V7l9-5Z"/><path d="m3 7 9 5 9-5m-9 5v10"/></>,
  dota: <><path d="M4 3h11l6 6v12H9l-6-6V3Z"/><path d="m8 7 9 10m-2-13-7 7m7 6-4 4"/><path d="M4 3v12l5 6"/></>,
}

export function DotaGlyph({ kind, size = 24, framed = false, className, ...props }: Props) {
  return (
    <svg
      className={['dota-glyph', framed ? 'dota-glyph--framed' : '', className].filter(Boolean).join(' ')}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {icons[kind]}
    </svg>
  )
}
