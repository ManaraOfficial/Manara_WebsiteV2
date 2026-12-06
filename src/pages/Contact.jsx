import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import emailjs from '@emailjs/browser'
import { FaMapMarkerAlt } from 'react-icons/fa'
import useScrollReveal from '../hooks/useScrollReveal.js'
import { useLang } from '../i18n/useLang.js'
import { INQUIRY_TOPICS, DEFAULT_TOPIC, findTopic } from '../lib/inquiryTopics.js'
import { OFFICE_MAP_URL, OFFICE_MAP_EMBED, OFFICE_DIRECTIONS_URL } from '../lib/office.js'

const CONTACT_EMAIL = 'info@manara.org.np'

// EmailJS credentials — see .env.example. The public key is meant to be visible
// in client code; lock the form down by allow-listing your domain in the
// EmailJS dashboard rather than by hiding this.
const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
// Confirmation email sent back to the visitor (when they give an email). Falls
// back to the live template so it works even where the hosting environment
// doesn't define the variable — template IDs aren't secret (they ship in the
// browser bundle anyway).
const EMAILJS_AUTOREPLY_TEMPLATE_ID =
  import.meta.env.VITE_EMAILJS_AUTOREPLY_TEMPLATE_ID || 'template_fjf6p0f'
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

const isConfigured = Boolean(EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY)

const details = [
  { label: 'Email', value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
  {
    label: 'Phone',
    // Both numbers on one line, each its own tap-to-call link.
    links: [
      { value: '+977 9860465506', href: 'tel:+9779860465506' },
      { value: '+977 9846984160', href: 'tel:+9779846984160' },
    ],
  },
  { label: 'Office', value: 'Baniyatar, Tokha, Kathmandu 44600', href: OFFICE_MAP_URL, external: true, translate: true },
  { label: 'Working Hours', value: 'Monday – Friday: 10:00 AM – 5:00 PM' },
]

const socials = [
  { label: 'Facebook', href: '#' },
  { label: 'Instagram', href: '#' },
]

const REQUIRED_FIELDS = {
  name: 'Full Name is required.',
  phone: 'Phone number is required.',
  address: 'Address is required.',
  message: 'Message is required.',
}

// Every field checked on submit. Email is optional (not everyone has one — the
// phone number is the required contact), but if given it must be valid.
const VALIDATED_FIELDS = ['name', 'email', 'phone', 'address', 'message']

const fieldBase =
  'w-full border-0 border-b bg-transparent px-0 py-2 text-sm text-gray-800 outline-none transition-colors placeholder:text-gray-400'
const labelClass = 'block text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1'

function Contact() {
  const ref = useScrollReveal('.reveal')
  const { t } = useLang()
  const [status, setStatus] = useState('idle') // idle | sending | success | error
  const [errors, setErrors] = useState({})
  // Project pages link here with ?topic=<id> to preselect the topic.
  const [searchParams] = useSearchParams()
  const initialTopic = findTopic(searchParams.get('topic')).label

  const validateField = (name, rawValue) => {
    const value = String(rawValue || '').trim()
    if (REQUIRED_FIELDS[name] && !value) return t(REQUIRED_FIELDS[name])
    if (!value) return ''

    if (name === 'name') {
      // Letters (any script, incl. Devanagari), spaces, . ' - only; at least two
      // parts of 2+ letters each — i.e. a first and last name.
      const parts = value.split(/\s+/).filter(Boolean)
      const looksLikeName = parts.every((p) => /^[\p{L}\p{M}][\p{L}\p{M}.'-]*$/u.test(p))
      const enoughParts =
        parts.length >= 2 && parts.filter((p) => p.replace(/[.'-]/g, '').length >= 2).length >= 2
      if (!looksLikeName || !enoughParts) {
        return t('Please enter your full name (first and last).')
      }
    }

    if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      return t('Please enter a valid email address.')
    }

    if (name === 'phone' && !/^(977)?9\d{9}$/.test(value.replace(/[\s\-()+]/g, ''))) {
      return t('Enter a valid Nepali phone number (10 digits starting with 9).')
    }

    if (name === 'address') {
      // Letters/digits (any script), spaces and the punctuation real addresses
      // use: , . - / # ( ) _ ' & : ; — e.g. "Ittachhen, Bhaktapur-2, Province_3".
      const validChars = /^[\p{L}\p{M}\p{N}\s,.\-/#()_'&:;]+$/u
      const alnum = value.replace(/[^\p{L}\p{N}]/gu, '').length
      if (alnum < 3 || !/\p{L}/u.test(value) || !validChars.test(value)) {
        return t('Please enter a valid address.')
      }
    }

    if (name === 'message' && (value.length < 10 || !/\p{L}/u.test(value))) {
      return t('Please write a little more (at least 10 characters).')
    }

    return ''
  }

  // Live validation: check the field on every keystroke and on blur.
  const handleFieldChange = (e) => {
    const { name, value } = e.target
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) || undefined }))
  }

  const inputClass = (name) =>
    `${fieldBase} ${errors[name] ? 'border-red-400' : 'border-gray-300 focus:border-[#EC8134]'}`

  const handleSubmit = async (e) => {
    e.preventDefault()
    const data = new FormData(e.target)

    const nextErrors = {}
    for (const name of VALIDATED_FIELDS) {
      const err = validateField(name, data.get(name))
      if (err) nextErrors[name] = err
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }
    setErrors({})

    // Never report success we can't back up: with no credentials the form fails
    // loudly and points at the email address, rather than silently binning a
    // real enquiry behind a green tick.
    if (!isConfigured) {
      setStatus('error')
      return
    }

    setStatus('sending')
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name: data.get('name'),
          // Set the EmailJS template's "Reply To" to {{reply_to}} so replying
          // in the inbox goes straight to the visitor.
          user_email: data.get('email') || '—',
          reply_to: data.get('email') || CONTACT_EMAIL,
          phone_number: data.get('phone'),
          user_address: data.get('address'),
          subject: data.get('topic'),
          message: data.get('message'),
          to_email: CONTACT_EMAIL,
        },
        { publicKey: EMAILJS_PUBLIC_KEY }
      )

      // Confirmation to the visitor — only if they gave an email, and only once
      // the real message is through. Best-effort: the enquiry has already been
      // delivered, so a failed auto-reply must not show the visitor an error.
      const visitorEmail = data.get('email')
      if (EMAILJS_AUTOREPLY_TEMPLATE_ID && visitorEmail) {
        emailjs
          .send(
            EMAILJS_SERVICE_ID,
            EMAILJS_AUTOREPLY_TEMPLATE_ID,
            {
              // The visitor's address under every name an Auto-Reply template
              // commonly uses for "To Email" — EmailJS's default one is {{email}}.
              to_email: visitorEmail,
              email: visitorEmail,
              user_email: visitorEmail,
              // Visitor's name, likewise ({{name}} in the default template).
              to_name: data.get('name'),
              name: data.get('name'),
              from_name: 'Manara Foundation',
              reply_to: CONTACT_EMAIL,
              subject: data.get('topic'),
              title: data.get('topic'),
              message: data.get('message'),
            },
            { publicKey: EMAILJS_PUBLIC_KEY }
          )
          .catch((err) => console.error('EmailJS auto-reply failed:', err?.status, err?.text || err))
      }

      setStatus('success')
      e.target.reset()
    } catch (err) {
      // EmailJS explains rejections (bad template ID, domain not allow-listed,
      // quota reached…) in err.text — surface it for whoever is debugging.
      console.error('EmailJS send failed:', err?.status, err?.text || err)
      setStatus('error')
    }
  }

  return (
    <div ref={ref} className="px-6 py-12 sm:py-16">
      <h1 className="reveal text-center text-2xl sm:text-3xl font-medium text-gray-800">
        {t('Contact')}
      </h1>
      <p className="reveal mx-auto mt-4 max-w-3xl text-center text-sm sm:text-base leading-relaxed text-gray-600">
        {t(
          'Get in touch with the Manara Foundation — we welcome questions, partnership ideas and support from anyone who shares our vision.'
        )}
      </p>

      <div className="mx-auto mt-14 grid max-w-4xl gap-12 md:grid-cols-[1fr_1.3fr] md:gap-16">
        {/* Details */}
        <div className="reveal space-y-7">
          {details.map((row, i) => (
            <div key={i}>
              <div className={labelClass}>{t(row.label)}</div>
              {row.links ? (
                <div className="text-sm text-gray-800">
                  {row.links.map((link, j) => (
                    <span key={link.href}>
                      {j > 0 && <span className="mx-1.5 text-gray-400">/</span>}
                      <a href={link.href} className="whitespace-nowrap transition-colors hover:text-[#EC8134]">
                        {link.value}
                      </a>
                    </span>
                  ))}
                </div>
              ) : row.href ? (
                <a
                  href={row.href}
                  {...(row.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="text-sm text-gray-800 transition-colors hover:text-[#EC8134]"
                >
                  {row.translate ? t(row.value) : row.value}
                  {row.external && <span className="ml-1 text-xs text-gray-400">↗</span>}
                </a>
              ) : (
                <div className="text-sm text-gray-800">{t(row.value)}</div>
              )}
            </div>
          ))}

          <div>
            <div className={labelClass}>{t('Follow Us:')}</div>
            <div className="flex gap-4 text-sm text-gray-800">
              {socials.map((s) => (
                <a key={s.label} href={s.href} className="transition-colors hover:text-[#EC8134]">
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="reveal">
          {status === 'success' ? (
            <div className="py-2 text-center sm:text-left">
              {/* Shown only once the send has really succeeded (the loader runs
                  while it's in flight): the ring draws round, the circle fills
                  light green, a green tick draws itself, then waves ripple out.
                  Timings live in index.css. */}
              <span className="relative mx-auto flex h-20 w-20 items-center justify-center sm:mx-0">
                {/* Three staggered waves rippling out, looping gently. */}
                {[0, 1, 2].map((n) => (
                  <span
                    key={n}
                    className="success-wave absolute inset-0 rounded-full border-2 border-green-400"
                    style={{ animationDelay: `${1.6 + n * 0.6}s` }}
                    aria-hidden="true"
                  />
                ))}
                <svg viewBox="0 0 52 52" className="relative h-20 w-20" aria-hidden="true">
                  <circle className="success-fill" cx="26" cy="26" r="24" fill="#dcfce7" />
                  <circle cx="26" cy="26" r="24" fill="none" stroke="#dcfce7" strokeWidth="3" />
                  <circle
                    className="success-ring"
                    cx="26"
                    cy="26"
                    r="24"
                    fill="none"
                    stroke="#16a34a"
                    strokeWidth="3"
                  />
                  <path
                    className="success-check"
                    fill="none"
                    stroke="#16a34a"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 27l7 7 15-16"
                  />
                </svg>
              </span>
              <h3 className="success-text mt-7 text-lg font-semibold text-gray-900">
                {t('Message Sent Successfully!')}
              </h3>
              <p
                className="success-text mt-2 max-w-sm text-sm leading-relaxed text-gray-500 mx-auto sm:mx-0"
                style={{ animationDelay: '1.55s' }}
              >
                {t('Thank you for reaching out. Your message has been routed to')}{' '}
                <span className="font-semibold text-gray-700">{CONTACT_EMAIL}</span>.{' '}
                {t('We will get back to you shortly!')}
              </p>
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="success-text mt-5 text-sm font-semibold text-[#EC8134] transition-opacity hover:opacity-75"
                style={{ animationDelay: '1.7s' }}
              >
                {t('Send Another Message')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="relative space-y-7">
              {/* Loader over the form while the message is being sent. The form
                  stays mounted underneath so nothing typed is lost if it fails. */}
              {status === 'sending' && (
                <div
                  className="absolute -inset-3 z-10 flex flex-col items-center justify-center gap-4 rounded-xl bg-white/85 backdrop-blur-[1px]"
                  role="status"
                  aria-live="polite"
                >
                  <svg viewBox="0 0 52 52" className="h-14 w-14 animate-spin" aria-hidden="true">
                    <circle cx="26" cy="26" r="22" fill="none" stroke="#dcfce7" strokeWidth="4" />
                    <circle
                      cx="26"
                      cy="26"
                      r="22"
                      fill="none"
                      stroke="#16a34a"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray="35 104"
                    />
                  </svg>
                  <p className="text-sm font-medium text-gray-600">{t('Sending…')}</p>
                </div>
              )}
              <div className="grid gap-7 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>{t('Full Name')} *</label>
                  <input
                    name="name"
                    autoComplete="name"
                    placeholder={t('john doe')}
                    className={inputClass('name')}
                    onChange={handleFieldChange}
                    onBlur={handleFieldChange}
                  />
                  {errors.name && <p className="mt-1.5 text-xs text-red-500">{errors.name}</p>}
                </div>
                <div>
                  <label className={labelClass}>{t('Email Address')}</label>
                  <input
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    className={inputClass('email')}
                    onChange={handleFieldChange}
                    onBlur={handleFieldChange}
                  />
                  {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>}
                </div>
              </div>

              <div className="grid gap-7 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>{t('Phone Number')} *</label>
                  <input
                    name="phone"
                    placeholder={t('9841234567 or +977 9841234567')}
                    className={inputClass('phone')}
                    onChange={handleFieldChange}
                    onBlur={handleFieldChange}
                  />
                  {errors.phone && <p className="mt-1.5 text-xs text-red-500">{errors.phone}</p>}
                </div>
                <div>
                  <label className={labelClass}>{t('Your Address')} *</label>
                  <input
                    name="address"
                    placeholder={t('Street, City, District')}
                    className={inputClass('address')}
                    onChange={handleFieldChange}
                    onBlur={handleFieldChange}
                  />
                  {errors.address && <p className="mt-1.5 text-xs text-red-500">{errors.address}</p>}
                </div>
              </div>

              <div>
                <label className={labelClass}>{t('Inquiry Topic')}</label>
                <select
                  key={initialTopic}
                  name="topic"
                  defaultValue={initialTopic}
                  className={inputClass('topic')}
                >
                  {INQUIRY_TOPICS.map((topic) => (
                    <option key={topic.id} value={topic.label}>
                      {/* Project names stay in English; only the general topic is translated. */}
                      {topic === DEFAULT_TOPIC ? t(topic.label) : topic.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>{t('Your Message')} *</label>
                <textarea
                  name="message"
                  rows={4}
                  placeholder={t('How can we help you today?')}
                  className={`${inputClass('message')} resize-none`}
                  onChange={handleFieldChange}
                  onBlur={handleFieldChange}
                />
                {errors.message && <p className="mt-1.5 text-xs text-red-500">{errors.message}</p>}
              </div>

              {status === 'error' && (
                <p className="text-sm text-red-600">
                  {t('Something went wrong. Please try again or email us directly.')}{' '}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold underline">
                    {CONTACT_EMAIL}
                  </a>
                </p>
              )}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="rounded-full bg-[#404040] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-black disabled:opacity-50"
              >
                {status === 'sending' ? t('Sending…') : t('Send Message')}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Office map */}
      <div className="reveal mx-auto mt-16 max-w-4xl">
        <OfficeMap />
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a
            href={OFFICE_DIRECTIONS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#404040] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-black"
          >
            {t('Get directions')}
          </a>
          <a
            href={OFFICE_MAP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-gray-600 transition-colors hover:text-[#EC8134]"
          >
            {t('Open in Google Maps')} ↗
          </a>
        </div>
      </div>
    </div>
  )
}

// Google's embedded map is heavy (roughly 1–2 MB), which is slow and costly on
// rural mobile connections. So the page shows a light placeholder first and
// only loads the real map when the visitor asks for it. The address and the
// directions links below work without it.
function OfficeMap() {
  const { t } = useLang()
  const [show, setShow] = useState(false)
  const box = 'h-72 w-full sm:h-96'

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 shadow-sm">
      {show ? (
        <iframe
          title={t('Manara Foundation office on the map')}
          src={OFFICE_MAP_EMBED}
          className={`block ${box}`}
          style={{ border: 0 }}
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <div
          className={`relative flex flex-col items-center justify-center gap-3 px-6 text-center ${box}`}
          style={{
            // A faint street-grid pattern so the box reads as "map" at a glance.
            backgroundColor: '#f3f4f1',
            backgroundImage:
              'linear-gradient(rgba(0,0,0,0.045) 2px, transparent 2px), linear-gradient(90deg, rgba(0,0,0,0.045) 2px, transparent 2px), linear-gradient(35deg, transparent 48%, rgba(255,255,255,0.9) 48%, rgba(255,255,255,0.9) 52%, transparent 52%)',
            backgroundSize: '56px 56px, 56px 56px, 100% 100%',
          }}
        >
          <FaMapMarkerAlt size={36} className="text-[#EC8134] drop-shadow" aria-hidden="true" />
          <p className="text-sm font-medium text-gray-800">{t('Baniyatar, Tokha, Kathmandu 44600')}</p>
          <button
            type="button"
            onClick={() => setShow(true)}
            className="rounded-full border border-gray-300 bg-white px-5 py-2 text-sm font-semibold text-gray-800 shadow-sm transition-colors hover:bg-gray-50"
          >
            {t('Show map')}
          </button>
          <p className="text-xs text-gray-500">{t('Loads Google Maps (about 1–2 MB of data)')}</p>
        </div>
      )}
    </div>
  )
}

export default Contact
