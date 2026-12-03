import type { ReactNode, SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

function IconBase({ size = 16, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  )
}

export function IconSearch(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </IconBase>
  )
}

export function IconPlus(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 5v14M5 12h14" />
    </IconBase>
  )
}

export function IconClose(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </IconBase>
  )
}

export function IconPencil(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
      <path d="m13.5 6.5 3 3" />
    </IconBase>
  )
}

export function IconTrash(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 7h16" />
      <path d="M9 7V5h6v2" />
      <path d="m6.5 7 .8 12.1A1.9 1.9 0 0 0 9.2 21h5.6a1.9 1.9 0 0 0 1.9-1.9L17.5 7" />
      <path d="M10 11v6M14 11v6" />
    </IconBase>
  )
}

export function IconMenu(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </IconBase>
  )
}

export function IconBold(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M7 5h5.5a3.5 3.5 0 0 1 0 7H7V5Z" />
      <path d="M7 12h6a3.5 3.5 0 0 1 0 7H7v-7Z" />
    </IconBase>
  )
}

export function IconH1(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M5 6v12M12 6v12M5 12h7" />
      <path d="M16.5 10.5 19 9v9" />
    </IconBase>
  )
}

export function IconH2(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 6v12M11 6v12M4 12h7" />
      <path d="M15 10.4c0-1.2.9-2.1 2.1-2.1 1.1 0 2 .8 2 1.9 0 2-4 3-4 6.3h4" />
    </IconBase>
  )
}

export function IconBulletList(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <circle cx="4.5" cy="6" r="1" fill="currentColor" stroke="none" />
      <circle cx="4.5" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="4.5" cy="18" r="1" fill="currentColor" stroke="none" />
    </IconBase>
  )
}

export function IconOrderedList(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M10 6h10M10 12h10M10 18h10" />
      <path d="M4 5.6 5.6 4.7V9" />
      <path d="M3.6 14.1c0-.9.7-1.6 1.6-1.6s1.6.6 1.6 1.4c0 1.6-3.2 2.2-3.2 4.2h3.2" />
    </IconBase>
  )
}

export function IconQuote(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M9.5 15.8c-2.4 0-4.2-1.8-4.2-4.2 0-3.3 2.4-6 5.6-7.1l.7 1.5C9.4 7 7.9 8.8 7.7 10.7c.3-.1.6-.2 1-.2 1.7 0 2.9 1.2 2.9 2.7s-1 2.6-2.1 2.6Z" />
      <path d="M19.3 15.8c-2.4 0-4.2-1.8-4.2-4.2 0-3.3 2.4-6 5.6-7.1l.7 1.5C19.2 7 17.7 8.8 17.5 10.7c.3-.1.6-.2 1-.2 1.7 0 2.9 1.2 2.9 2.7s-1 2.6-2.1 2.6Z" />
    </IconBase>
  )
}

export function IconUndo(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 9h10a5.5 5.5 0 0 1 0 11h-4" />
      <path d="M8 5 4 9l4 4" />
    </IconBase>
  )
}

export function IconRedo(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M20 9H10a5.5 5.5 0 0 0 0 11h4" />
      <path d="m16 5 4 4-4 4" />
    </IconBase>
  )
}

export function IconNotebook(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 4h12a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      <path d="M8 4v16M11 8h5M11 12h5" />
    </IconBase>
  )
}

export function IconCheck(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </IconBase>
  )
}

export function IconConcept(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="6" cy="7" r="2.2" />
      <circle cx="18" cy="7" r="2.2" />
      <circle cx="12" cy="18" r="2.2" />
      <path d="M8.2 7h7.6M7.3 8.8l3.5 7.1M16.7 8.8l-3.5 7.1" />
    </IconBase>
  )
}

export function IconLink(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M10.5 13.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1.2 1.2" />
      <path d="M13.5 10.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1.2-1.2" />
    </IconBase>
  )
}

export function IconVolume(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 9.5h3L12 5v14l-5-4.5H4z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18 6a8.5 8.5 0 0 1 0 12" />
    </IconBase>
  )
}

export function IconVolumeOff(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 9.5h3L12 5v14l-5-4.5H4z" />
      <path d="M16 9.5l5 5M21 9.5l-5 5" />
    </IconBase>
  )
}

export function IconKeyboard(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3" y="6" width="18" height="12" rx="1" />
      <path d="M6.5 9.5h.01M9.5 9.5h.01M12.5 9.5h.01M15.5 9.5h.01M18 9.5h.01M6.5 12.5h.01M9.5 12.5h.01M12.5 12.5h.01M15.5 12.5h.01M18 12.5h.01M7 15.5h10" />
    </IconBase>
  )
}

export function IconArrowLeft(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </IconBase>
  )
}

export function IconHome(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 10.5 12 4l8 6.5" />
      <path d="M6.5 9.5V20h11V9.5" />
      <path d="M10 20v-5h4v5" />
    </IconBase>
  )
}

export function IconImport(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 4v10" />
      <path d="m8 10 4 4 4-4" />
      <path d="M5 15v3.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V15" />
    </IconBase>
  )
}

export function IconArchive(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4.5 7.5 6 4h12l1.5 3.5" />
      <path d="M4 7.5h16V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19V7.5Z" />
      <path d="M9.5 12h5" />
    </IconBase>
  )
}

export function IconFormula(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M18 5H7l5 7-5 7h11" />
    </IconBase>
  )
}

export function IconGraph(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="2.4" />
      <circle cx="5" cy="5.5" r="1.9" />
      <circle cx="19" cy="6.5" r="1.9" />
      <circle cx="6.5" cy="18.5" r="1.9" />
      <circle cx="18" cy="17.5" r="1.9" />
      <path d="m6.6 7 3.6 3M17.4 7.8l-3.6 2.7M10.3 13.8 7.8 16.7M13.8 13.8l2.7 2.4" />
    </IconBase>
  )
}

export function IconPanelLeft(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.2" />
      <path d="M9.5 4.8v14.4" />
      <path d="M5.8 8h1.6M5.8 11h1.6M5.8 14h1.6" />
    </IconBase>
  )
}

export function IconChevron(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m8 10 4 4 4-4" />
    </IconBase>
  )
}

export function IconStar(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m12 4 2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8L12 4Z" />
    </IconBase>
  )
}

export function IconStarFilled(props: IconProps) {
  return (
    <IconBase {...props} fill="currentColor">
      <path d="m12 4 2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8L12 4Z" />
    </IconBase>
  )
}

export function IconFootprint(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3.5" y="3.5" width="6.3" height="6.3" />
      <rect x="12.2" y="3.5" width="6.3" height="6.3" />
      <rect x="3.5" y="12.2" width="6.3" height="6.3" />
      <rect x="12.2" y="12.2" width="6.3" height="6.3" />
    </IconBase>
  )
}

export function IconInfo(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8.2" />
      <path d="M12 11v5.2" />
      <path d="M12 7.7v.1" />
    </IconBase>
  )
}

export function IconFocus(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 9V5.8A1.8 1.8 0 0 1 5.8 4H9" />
      <path d="M15 4h3.2A1.8 1.8 0 0 1 20 5.8V9" />
      <path d="M20 15v3.2a1.8 1.8 0 0 1-1.8 1.8H15" />
      <path d="M9 20H5.8A1.8 1.8 0 0 1 4 18.2V15" />
      <circle cx="12" cy="12" r="2.4" />
    </IconBase>
  )
}

export function IconShuffle(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 7h3.2c4 0 5.6 10 9.6 10H20" />
      <path d="M17 4l3 3-3 3" />
      <path d="M4 17h3.2c1.4 0 2.5-1.2 3.5-2.8" />
      <path d="M17 14l3 3-3 3" />
    </IconBase>
  )
}

