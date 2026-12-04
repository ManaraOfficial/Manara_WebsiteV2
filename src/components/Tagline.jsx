import useScrollReveal from '../hooks/useScrollReveal.js'
import { useLang } from '../i18n/useLang.js'
import WaveText from './WaveText.jsx'

function Tagline() {
  const ref = useScrollReveal('.reveal', { duration: 1, y: 24 })
  const { t } = useLang()

  return (
    <section ref={ref} className="px-6 py-10 sm:py-14">
      {/* A slow wave keeps rolling through the tagline (.wave-loop, index.css). */}
      <p className="reveal wave-loop mx-auto max-w-3xl text-center text-lg sm:text-2xl text-gray-600 leading-relaxed">
        <WaveText
          text={t(
            'We empower people and communities through education, health and partnership, enabling them to shape their own future with dignity, confidence and opportunity'
          )}
        />
      </p>
    </section>
  )
}

export default Tagline
