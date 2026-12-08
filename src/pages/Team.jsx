import { useState, useRef, useLayoutEffect } from 'react'
import gsap from 'gsap'
import { FaEnvelope, FaGlobe, FaPhoneAlt, FaUser, FaWhatsapp } from 'react-icons/fa'
import SubTabs from '../components/SubTabs.jsx'
import BlurImage from '../components/BlurImage.jsx'
import { useLang } from '../i18n/useLang.js'
import ridamImg from '../assets/team-ridam.jpg'
import anjuImg from '../assets/team-anju-cup-v2.jpg'
import rajeshImg from '../assets/team-rajesh-classroom.jpg'
import ridamAdminImg from '../assets/ridam.jpeg' // used on the Administration tab

// Every team card has a mail icon that opens an email to this inbox.
const TEAM_EMAIL = 'info@manara.org.np'

const tabs = [
  { key: 'project-team', label: 'PROJECT-TEAM', color: 'bg-sky-700' },
  { key: 'administration', label: 'ADMINISTRATION', color: 'bg-gray-500' },
  { key: 'board-members', label: 'BOARD-MEMBERS', color: 'bg-gray-800' },
]

// Accent colour per programme a member handles
const projectColors = {
  'curious-minds': '#1E5AA8',
  'project-28': '#e20066',
  cecs: '#7047A0',
}
const DEFAULT_ACCENT = '#EC8134'

const panels = {
  'project-team': {
    bg: 'bg-sky-700',
    border: 'border-sky-700',
    accent: 'text-sky-700',
    soft: 'bg-sky-50',
    categoryLabel: 'Project Team',
    text: "Our team coordinates and delivers Manara Foundation's programs on the ground, working directly with schools, communities and women's groups.",
    members: [
      {
        name: 'Ridam Gurung',
        image: ridamImg,
        category: 'CECS',
        role: 'CECS Coordinator',
        project: 'cecs',
        phone: '+977 9846984160',
        bio: 'Coordinates the CECS child-sponsorship programme, connecting sponsors with children in the Manaslu region and following their schooling and wellbeing.',
        stats: { projects: '22+', experience: '5 Yrs' },
      },
      {
        name: 'Anju Devkota',
        image: anjuImg,
        category: 'Project 28',
        role: 'Project 28 Coordinator',
        project: 'project-28',
        phone: '+977 9801315990',
        bio: 'Coordinates Project 28, empowering girls and women in Nepal by giving them knowledge and tools they need to embrace the monthly cycle with dignity.',
        stats: { projects: '18+', experience: '4 Yrs' },
      },
      {
        name: 'Rajesh Jacko',
        image: rajeshImg,
        category: 'Curious Minds',
        role: 'Curious Minds Coordinator',
        project: 'curious-minds',
        phone: '+977 9860465506',
        website: 'https://rajeshjyakhwo.com.np',
        bio: 'Coordinates Curious Minds, setting up digital classrooms and training teachers in remote schools across different regions of Nepal.',
        stats: { projects: '35+', experience: '6 Yrs' },
      },
    ],
  },
  administration: {
    bg: 'bg-gray-500',
    border: 'border-gray-500',
    accent: 'text-gray-600',
    soft: 'bg-gray-100',
    categoryLabel: 'Administration',
    text: "Our administration team keeps the Foundation's daily operations, accounting and reporting running smoothly, supporting every project behind the scenes.",
    members: [
      {
        name: 'Ridam Gurung',
        image: ridamAdminImg,
        role: 'Administration Lead',
        phone: '+977 9846984160',
        bio: "Oversees the Foundation's day-to-day operations, accounting and reporting, keeping every programme running smoothly behind the scenes.",
        stats: { projects: '22+', experience: '5 Yrs' },
      },
    ],
  },
  'board-members': {
    bg: 'bg-gray-800',
    border: 'border-gray-800',
    accent: 'text-gray-800',
    soft: 'bg-gray-100',
    categoryLabel: 'Board',
    text: 'Our board members guide the strategic direction of Manara Foundation, bringing years of experience in humanitarian and community development work to oversee our mission.',
    members: [
      {
        name: 'Rupesh Ghale',
        category: 'Board Chair',
        role: 'Managing Director',
        credential: 'Board Chair',
        project: 'Board Chair',
        bio: "Supports Manara’s programs and contributes to the organization’s growth and community impact.",
        stats: { projects: '45+', experience: '14 Yrs' },
      },
      {
        name: 'Chhring Gurung',
        category: 'Board Treasurer',
        role: 'Managing Director',
        credential: 'Board Treasurer',
        project: 'Board Treasurer',
        bio: 'Provides leadership and guidance to support Manara’s mission and community development work.',
        stats: { projects: '30+', experience: '9 Yrs' },
      },
    ],
  },
}

function CategoryBadge({ label, accent }) {
  return (
    <span
      className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide shadow-sm"
      style={{ color: accent }}
    >
      {label}
    </span>
  )
}

function Team() {
  const { t } = useLang()
  const [active, setActive] = useState('project-team')
  const panel = panels[active]
  const bandRef = useRef(null)
  const listRef = useRef(null)

  useLayoutEffect(() => {
    // Same treatment as the Manara / Projects tab bands: the background colour
    // eases via CSS (transition-colors) while the copy glides in from the right,
    // so switching tabs feels directional.
    if (bandRef.current) {
      gsap.fromTo(
        bandRef.current,
        { x: 44, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }
      )
    }
    if (listRef.current) {
      gsap.fromTo(
        listRef.current.children,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.1, clearProps: 'transform,opacity' }
      )
    }
  }, [active])

  return (
    <div>
      <SubTabs tabs={tabs} active={active} onChange={setActive} />
      <div
        className={`overflow-x-hidden px-6 py-8 sm:py-10 text-white transition-colors duration-500 ease-out ${panel.bg}`}
      >
        <div
          ref={bandRef}
          className="mx-auto max-w-3xl space-y-1 text-center text-sm sm:text-base leading-relaxed"
        >
          <p>{t(panel.text)}</p>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-6 py-10 sm:py-14">
        <ul ref={listRef} className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {panel.members.map((member) => {
            const accent = projectColors[member.project] || DEFAULT_ACCENT
            return (
            <li
              key={member.name}
              className="group relative flex flex-col overflow-hidden rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 [transition:translate_.5s_ease-out,box-shadow_.5s_ease-out] will-change-transform hover:-translate-y-1.5 hover:shadow-lg"
            >
              {/* Accent line strongest in the middle, fading out to nothing at
                  both ends — colour-codes the card without a hard edge. */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-0.5"
                style={{
                  background: `linear-gradient(90deg, transparent 0%, ${accent} 30%, ${accent} 70%, transparent 100%)`,
                }}
              />
              {member.image ? (
                <BlurImage
                  src={member.image}
                  alt={member.name}
                  width="600"
                  height="720"
                  className="h-72 w-full rounded-xl"
                  imgClassName="h-72 w-full rounded-xl object-cover object-top [transition:scale_.6s_ease-out] group-hover:scale-105"
                >
                  <CategoryBadge label={t(member.category || panel.categoryLabel)} accent={accent} />
                </BlurImage>
              ) : (
                // No photo yet: a neutral silhouette in the card's accent colour,
                // same size as a photo so the cards still line up.
                <div
                  role="img"
                  aria-label={member.name}
                  className="relative flex h-72 w-full items-end justify-center overflow-hidden rounded-xl"
                  style={{ background: `linear-gradient(180deg, ${accent}14 0%, ${accent}2E 100%)` }}
                >
                  <FaUser
                    aria-hidden="true"
                    className="h-56 w-56 translate-y-6 [transition:scale_.6s_ease-out] group-hover:scale-105"
                    style={{ color: `${accent}40` }}
                  />
                  <CategoryBadge label={t(member.category || panel.categoryLabel)} accent={accent} />
                </div>
              )}

              <h3 className="mt-4 text-base font-bold leading-tight text-gray-900">
                {member.name}
              </h3>
              <p className="mt-1 text-sm font-bold" style={{ color: accent }}>
                {t(member.role)}
              </p>
              {member.credential && (
                <p className="mt-0.5 text-xs text-gray-500">{t(member.credential)}</p>
              )}

              <hr className="my-3 border-gray-200" />

              <div className="mb-3 flex flex-wrap items-center gap-2">
                {member.phone && (
                  <>
                    <a
                      href={`tel:${member.phone.replace(/[^\d+]/g, '')}`}
                      className="inline-flex w-fit items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-bold transition-opacity hover:opacity-80"
                      style={{ color: accent, backgroundColor: `${accent}1A` }}
                    >
                      <FaPhoneAlt size={11} />
                      {member.phone}
                    </a>
                    <a
                      href={`https://wa.me/${member.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`WhatsApp ${member.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#25D366]/15 text-[#128C7E] transition-opacity hover:opacity-80"
                    >
                      <FaWhatsapp size={15} />
                    </a>
                  </>
                )}
                {/* Everyone can be reached through the foundation's inbox. */}
                <a
                  href={`mailto:${TEAM_EMAIL}`}
                  aria-label={`${t('Email Us')}: ${TEAM_EMAIL}`}
                  title={TEAM_EMAIL}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg transition-opacity hover:opacity-80"
                  style={{ color: accent, backgroundColor: `${accent}1A` }}
                >
                  <FaEnvelope size={14} />
                </a>
                {/* Personal portfolio / website, for members who have one. */}
                {member.website && (
                  <a
                    href={member.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} — ${t('Portfolio')}`}
                    title={member.website.replace(/^https?:\/\//, '')}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg transition-opacity hover:opacity-80"
                    style={{ color: accent, backgroundColor: `${accent}1A` }}
                  >
                    <FaGlobe size={14} />
                  </a>
                )}
              </div>

              <p className="text-sm leading-relaxed text-gray-500">
                {t(
                  member.bio ||
                    'Part of the Manara Foundation team, working with schools and communities in the Manaslu region and beyond.'
                )}
              </p>
            </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

export default Team