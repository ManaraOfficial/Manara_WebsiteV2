// Text split into letters (.wave-char) so CSS can send a wave through it —
// see .wave-loop in index.css (the tagline). Devanagari letters join
// into conjuncts, so Nepali text waves word by word instead. Screen readers
// get the plain text.
export default function WaveText({ text }) {
  const byWord = /[ऀ-ॿ]/.test(text) // Devanagari
  let n = 0
  return (
    <span>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((word, w) => (
          <span key={w}>
            {w > 0 && ' '}
            <span className="inline-block whitespace-nowrap">
              {byWord ? (
                <span className="wave-char" style={{ '--i': n++ }}>
                  {word}
                </span>
              ) : (
                Array.from(word).map((ch, c) => (
                  <span key={c} className="wave-char" style={{ '--i': n++ }}>
                    {ch}
                  </span>
                ))
              )}
            </span>
          </span>
        ))}
      </span>
    </span>
  )
}
