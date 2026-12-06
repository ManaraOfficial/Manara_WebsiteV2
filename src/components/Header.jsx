import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import Logo from './Logo.jsx'
import LangSwitch from './LangSwitch.jsx'
import { navItems } from './navItems.js'
import { useLang } from '../i18n/useLang.js'
// Hero slides: every photo in assets/landing, in file-name order — drop a photo
// into that folder to add a slide. Full-bleed, so each is built at several
// widths and the browser picks the sharpest one the screen needs (a single
// fixed width looked soft on large or high-DPI screens and wasted data on phones).
const heroSrc = import.meta.glob('../assets/landing/*.{jpg,JPG,jpeg,JPEG,png,PNG,webp,jfif}', {
  eager: true,
  import: 'default',
  query: { w: 1920, quality: 82, format: 'webp' },
})
const heroSrcSet = import.meta.glob('../assets/landing/*.{jpg,JPG,jpeg,JPEG,png,PNG,webp,jfif}', {
  eager: true,
  import: 'default',
  query: { w: '828;1280;1920;2880', quality: 82, format: 'webp', as: 'srcset' },
})

// When a wide screen forces a crop, which part of the photo to keep, as a % from
// the top (0 = keep the top, 100 = keep the bottom). Set per photo by ending its
// file name with "--top", "--center", "--bottom" or "--focus-NN", e.g.
// "football-match--bottom.jpg" or "group-photo--focus-60.jpg". Add "--still"
// (e.g. "close-up--still--top.jpg") to skip the slow zoom-in for photos that
// are already tightly framed.
const DEFAULT_FOCUS = 20 // faces are usually in the upper part of a photo
const NAMED_FOCUS = { top: 0, center: 50, bottom: 100 }
function focusFromFileName(path) {
  const name = path
    .split('/')
    .pop()
    .replace(/\.[^.]+$/, '')
    .replace(/--still/i, '')
  const named = name.match(/--(top|center|bottom)$/i)
  if (named) return NAMED_FOCUS[named[1].toLowerCase()]
  const pct = name.match(/--focus-(\d{1,3})$/i)
  return pct ? Math.min(100, Number(pct[1])) : DEFAULT_FOCUS
}

const heroImages = Object.keys(heroSrc).map((key) => ({
  src: heroSrc[key],
  srcSet: heroSrcSet[key],
  focus: focusFromFileName(key),
  still: /--still/i.test(key),
}))

// Each photo stays on screen this long, slowly zooming in (.hero-zoom in
// index.css), then cross-fades to the next.
const HERO_SLIDE_MS = 15000

function Header() {
  const { t } = useLang()
  // The slide on show, and the one fading out behind it (it keeps its zoom
  // while it fades, instead of snapping back to full size).
  const [slide, setSlide] = useState({ active: 0, prev: null })
  // Only mount <img> tags for slides that have actually started loading, so slow
  // connections aren't forced to fetch all hero images at once — each one loads
  // one at a time, in the background, ahead of when the rotation needs it.
  const [mountedIndices, setMountedIndices] = useState(() => new Set([0]))

  useEffect(() => {
    let cancelled = false
    // Preload the remaining slides sequentially, after the first (visible) one
    // has finished loading, so it never competes for bandwidth with the hero
    // image the visitor sees immediately.
    const firstImg = new Image()
    firstImg.sizes = '100vw'
    firstImg.srcset = heroImages[0].srcSet
    firstImg.src = heroImages[0].src
    const preloadRest = async () => {
      for (let i = 1; i < heroImages.length; i++) {
        if (cancelled) return
        await new Promise((resolve) => {
          const img = new Image()
          img.onload = resolve
          img.onerror = resolve
          img.sizes = '100vw'
          img.srcset = heroImages[i].srcSet
          img.src = heroImages[i].src
        })
        if (cancelled) return
        setMountedIndices((prev) => new Set(prev).add(i))
      }
    }
    if (firstImg.complete) {
      preloadRest()
    } else {
      firstImg.onload = preloadRest
      firstImg.onerror = preloadRest
    }
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide(({ active, prev }) => {
        const next = (active + 1) % heroImages.length
        return mountedIndices.has(next) ? { active: next, prev: active } : { active, prev }
      })
    }, HERO_SLIDE_MS)
    return () => clearInterval(timer)
  }, [mountedIndices])

  return (
    // The photos' own 16:9 shape (6000×3376 camera files), but never taller
    // than the screen below the nav, so the header always fits on screen. On
    // phones that's the full photo. On wide, short windows the photo still
    // fills edge to edge (object-cover) and only a thin strip comes off,
    // mostly the bottom (keeping faces — see focusFromFileName).
    <header className="relative aspect-video w-full overflow-hidden sm:aspect-auto sm:h-[min(56.25vw,calc(100vh-var(--nav-h)))]">
      {heroImages.map((img, i) =>
        mountedIndices.has(i) ? (
          <img
            key={img.src}
            src={img.src}
            srcSet={img.srcSet}
            sizes="100vw"
            alt={t('Children of the Manaslu region')}
            fetchPriority={i === 0 ? 'high' : 'low'}
            loading={i === 0 ? 'eager' : 'lazy'}
            // Zoom towards the same point the crop keeps (usually faces).
            style={{ objectPosition: `50% ${img.focus}%`, transformOrigin: `50% ${img.focus}%` }}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[3000ms] ease-in-out ${
              i === slide.active ? 'opacity-100' : 'opacity-0'
            } ${!img.still && (i === slide.active || i === slide.prev) ? 'hero-zoom' : ''}`}
          />
        ) : null
      )}
      <div className="absolute bottom-2 right-2 sm:bottom-6 sm:right-8">
        <Logo />
      </div>
    </header>
  )
}

export function Nav() {
  const { t } = useLang()
  const navRef = useRef(null)

  // Publish the nav's real height as --nav-h so anything pinning beneath it (the
  // sticky sub-tab bars) sits flush. A hardcoded offset silently rots whenever
  // the nav's contents change size — this session's flag and chevron additions
  // did exactly that, leaving a visible gap between the nav and the tab bar.
  //
  // getBoundingClientRect().height (sub-pixel, a float) rather than offsetHeight
  // (rounds to a whole pixel) — on a display with OS scaling the rounding error
  // alone can show up as a hairline gap or overlap.
  useLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const update = () =>
      document.documentElement.style.setProperty(
        '--nav-h',
        `${nav.getBoundingClientRect().height}px`
      )
    update()
    const observer = new ResizeObserver(update)
    observer.observe(nav)
    return () => observer.disconnect()
  }, [])

  return (
    <nav
      ref={navRef}
      className="sticky top-0 z-50 flex border-b border-gray-300 bg-white text-[11px] sm:text-base"
    >
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            // min-w-0 + truncate, NOT whitespace-nowrap: a flex item defaults to
            // min-width:auto and so refuses to shrink below its text. With the long
            // Nepali labels that pushed the nav wider than a phone screen, making the
            // whole page scroll sideways and pinch-zoom out.
            `min-w-0 flex-1 truncate px-1 py-2 sm:px-3 sm:py-3 text-center tracking-wide border-r border-gray-300 last:border-r-0 transition-all duration-200 ease-out active:scale-95 ${
              isActive
                ? 'bg-[#404040] text-white font-extrabold'
                : 'bg-white text-gray-700 font-medium hover:bg-gray-100'
            }`
          }
        >
          {t(item.label).toUpperCase()}
        </NavLink>
      ))}
      <LangSwitch />
    </nav>
  )
}

export default Header
