import { useEffect, useRef, useState, useCallback } from 'react'

interface Petal {
  x: number; y: number; vx: number; vy: number
  rotation: number; vr: number; size: number
  color: string; opacity: number; type: number
}

interface Sparkle {
  x: number; y: number; vx: number; vy: number
  size: number; life: number; maxLife: number; color: string; isConfetti?: boolean
}

interface Flower {
  id: number; emoji: string; name: string; message: string; color: string
}

const FLOWERS: Flower[] = [
  { id: 1, emoji: '🌹', name: 'Rose', message: 'Like this rose, you are beautiful in every season, Jes. Your warmth never fades.', color: '#E63946' },
  { id: 2, emoji: '🌷', name: 'Tulip', message: 'Every tulip turns toward the sun — and I turn toward you, Jes, always.', color: '#FF6B9D' },
  { id: 3, emoji: '🌸', name: 'Peony', message: 'Lush, radiant, unforgettable — three words for a peony, and three words for you, Jes.', color: '#FF9FB2' },
  { id: 4, emoji: '🌻', name: 'Sunflower', message: 'You are the warmth that makes everything brighter, Jes. The whole garden faces you.', color: '#FFB700' },
  { id: 5, emoji: '💐', name: 'Bouquet', message: 'A whole garden couldn\'t contain how much you mean, Jes. Take every bloom.', color: '#C77DFF' },
]

const PETAL_COLORS = ['#FFB3C6', '#FF85A1', '#FFC8DD', '#FFAFCC', '#CDB4DB', '#FFC8A2', '#FFD6E7']
const CONFETTI_COLORS = ['#E63946', '#FF007F', '#FFD166', '#FFAFCC', '#FF85A1', '#CDB4DB', '#FFF', '#FF6B9D']

const POEM = `Dearest Jes,

In a garden where every petal carries a wish,
this one blooms especially for you.

You are the laughter that fills a quiet room,
the warmth of afternoon light through curtains,
the kind of magic that doesn't need explaining.

Every flower here holds a little piece of wonder,
just like you hold a little piece of everything good.

So here — take all the blossoms, all the starlight,
all the floating petals and golden sparkles.

They were always meant for you.

With all the love in every bloom,
forever yours 🌹`

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const petalsRef = useRef<Petal[]>([])
  const sparklesRef = useRef<Sparkle[]>([])
  const animFrameRef = useRef<number>(0)
  const mouseRef = useRef({ x: -999, y: -999 })
  const lastSpawnRef = useRef(0)

  const [bloomedFlower, setBloomedFlower] = useState<Flower | null>(null)
  const [envelopeOpen, setEnvelopeOpen] = useState(false)
  const [showLetter, setShowLetter] = useState(false)
  const [typewriterText, setTypewriterText] = useState('')
  const [celebrating, setCelebrating] = useState(false)
  const [flowerBloomed, setFlowerBloomed] = useState<number | null>(null)
  const sectionRefs = useRef<(HTMLElement | null)[]>([])

  // ── Init petals ──
  const initPetals = useCallback((w: number, h: number) => {
    petalsRef.current = Array.from({ length: 65 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.7,
      vy: Math.random() * 0.6 + 0.25,
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.035,
      size: Math.random() * 13 + 5,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      opacity: Math.random() * 0.55 + 0.25,
      type: Math.floor(Math.random() * 3),
    }))
  }, [])

  // ── Draw single petal ──
  const drawPetal = (ctx: CanvasRenderingContext2D, p: Petal) => {
    ctx.save()
    ctx.translate(p.x, p.y)
    ctx.rotate(p.rotation)
    ctx.globalAlpha = p.opacity
    ctx.fillStyle = p.color
    if (p.type === 0) {
      ctx.beginPath()
      ctx.ellipse(0, 0, p.size * 0.45, p.size, 0, 0, Math.PI * 2)
      ctx.fill()
    } else if (p.type === 1) {
      const s = p.size * 0.65
      ctx.beginPath()
      ctx.moveTo(0, s * 0.3)
      ctx.bezierCurveTo(-s, -s * 0.2, -s * 1.4, s * 0.9, 0, s * 1.5)
      ctx.bezierCurveTo(s * 1.4, s * 0.9, s, -s * 0.2, 0, s * 0.3)
      ctx.fill()
    } else {
      ctx.beginPath()
      ctx.ellipse(0, 0, p.size * 0.3, p.size * 0.85, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  // ── Spawn cursor sparkles ──
  const spawnSparkles = useCallback((x: number, y: number) => {
    const colors = ['#FFD166', '#FF007F', '#E63946', '#FFAFCC', '#FFF', '#CDB4DB']
    for (let i = 0; i < 3; i++) {
      sparklesRef.current.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 1.8,
        vy: -(Math.random() * 2 + 0.4),
        size: Math.random() * 5 + 2,
        life: 0,
        maxLife: 55 + Math.random() * 35,
        color: colors[Math.floor(Math.random() * colors.length)],
      })
    }
  }, [])

  // ── Draw sparkle / confetti ──
  const drawSparkle = (ctx: CanvasRenderingContext2D, s: Sparkle) => {
    const progress = s.life / s.maxLife
    ctx.save()
    ctx.globalAlpha = (1 - progress) * 0.9
    ctx.fillStyle = s.color

    if (s.isConfetti) {
      ctx.shadowColor = s.color
      ctx.shadowBlur = 4
      ctx.translate(s.x, s.y)
      ctx.rotate(s.life * 0.12)
      ctx.fillRect(-s.size / 2, -s.size / 2, s.size, s.size * 0.55)
    } else {
      ctx.shadowColor = s.color
      ctx.shadowBlur = 8
      const r1 = s.size, r2 = s.size * 0.38, pts = 4
      ctx.beginPath()
      for (let i = 0; i < pts * 2; i++) {
        const angle = (i * Math.PI) / pts - Math.PI / 2
        const r = i % 2 === 0 ? r1 : r2
        const px = s.x + Math.cos(angle) * r
        const py = s.y + Math.sin(angle) * r
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py)
      }
      ctx.closePath()
      ctx.fill()
    }
    ctx.restore()
  }

  // ── Celebrate: shower with confetti ──
  const celebrate = useCallback(() => {
    if (celebrating) return
    setCelebrating(true)
    const canvas = canvasRef.current
    if (!canvas) return
    const w = canvas.width

    for (let i = 0; i < 160; i++) {
      setTimeout(() => {
        sparklesRef.current.push({
          x: Math.random() * w,
          y: -10 - Math.random() * 20,
          vx: (Math.random() - 0.5) * 5,
          vy: Math.random() * 4 + 2,
          size: Math.random() * 10 + 5,
          life: 0,
          maxLife: 140 + Math.random() * 80,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          isConfetti: true,
        })
      }, i * 22)
    }
    setTimeout(() => setCelebrating(false), 4200)
  }, [celebrating])

  // ── Animation loop ──
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      initPetals(canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    const loop = (t: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const { x: mx, y: my } = mouseRef.current

      if (t - lastSpawnRef.current > 75 && mx > 0) {
        spawnSparkles(mx, my)
        lastSpawnRef.current = t
      }

      // Petals
      for (const p of petalsRef.current) {
        p.x += p.vx; p.y += p.vy; p.rotation += p.vr
        if (p.y > canvas.height + 20) { p.y = -20; p.x = Math.random() * canvas.width }
        if (p.x > canvas.width + 20) p.x = -20
        if (p.x < -20) p.x = canvas.width + 20
        drawPetal(ctx, p)
      }

      // Sparkles & confetti
      sparklesRef.current = sparklesRef.current.filter(s => s.life < s.maxLife)
      for (const s of sparklesRef.current) {
        s.x += s.vx; s.y += s.vy
        s.vy += s.isConfetti ? 0.08 : 0.04
        s.life++
        drawSparkle(ctx, s)
      }

      animFrameRef.current = requestAnimationFrame(loop)
    }
    animFrameRef.current = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(animFrameRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [initPetals, spawnSparkles])

  // ── Intersection observer for section reveal ──
  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') }),
      { threshold: 0.15 }
    )
    sectionRefs.current.forEach(el => { if (el) obs.observe(el) })
    return () => obs.disconnect()
  }, [])

  // ── Typewriter effect ──
  useEffect(() => {
    if (!showLetter) return
    setTypewriterText('')
    let i = 0
    const timer = setInterval(() => {
      if (i < POEM.length) { setTypewriterText(POEM.slice(0, ++i)) }
      else clearInterval(timer)
    }, 22)
    return () => clearInterval(timer)
  }, [showLetter])

  const handleFlowerClick = (flower: Flower) => {
    setFlowerBloomed(flower.id)
    setTimeout(() => setFlowerBloomed(null), 700)
    setBloomedFlower(flower)
  }

  const handleEnvelopeClick = () => {
    if (envelopeOpen) return
    setEnvelopeOpen(true)
    setTimeout(() => setShowLetter(true), 700)
  }

  const setRef = (i: number) => (el: HTMLElement | null) => { sectionRefs.current[i] = el }

  return (
    <div
      className="relative min-h-screen overflow-x-hidden"
      style={{ background: 'linear-gradient(150deg, #FFE5EC 0%, #FFF0F5 35%, #EDE7F6 65%, #FFF3E0 100%)' }}
      onMouseMove={e => { mouseRef.current = { x: e.clientX, y: e.clientY } }}
      onMouseLeave={() => { mouseRef.current = { x: -999, y: -999 } }}
    >
      {/* Canvas layer */}
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" style={{ zIndex: 1 }} />

      <div className="relative" style={{ zIndex: 2 }}>

        {/* ── Hero ── */}
        <section className="min-h-screen flex flex-col items-center justify-center text-center px-6 py-24">
          <div className="hero-glow">
            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', letterSpacing: '0.35em', textTransform: 'uppercase', color: '#E63946', fontWeight: 600, marginBottom: '1.25rem' }}>
              ✦ a garden blooming just for you✦
            </p>
            <h1 style={{
              fontFamily: "'Great Vibes', cursive",
              fontSize: 'clamp(5rem, 15vw, 10rem)',
              color: '#D62839',
              lineHeight: 1.1,
              marginBottom: '1.5rem',
              display: 'block',
            }}>
              Jes
            </h1>
            <p style={{ fontFamily: 'Poppins, sans-serif', color: '#8B4566', fontSize: 'clamp(1rem, 2.5vw, 1.15rem)', lineHeight: 1.8, maxWidth: '480px', margin: '0 auto 2.5rem', fontWeight: 300 }}>
              Every petal, every shimmer, every whisper of this garden<br />
              was planted with you in mind.
            </p>
            <div className="float-emojis" style={{ fontSize: '2.2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <span>🌸</span><span>🌹</span><span>🌷</span>
            </div>
          </div>

          {/* Scroll cue */}
          <div style={{ position: 'absolute', bottom: '2.5rem', left: '50%', transform: 'translateX(-50%)', animation: 'float-gentle 2s ease-in-out infinite' }}>
            <span style={{ color: '#E63946', fontSize: '1.4rem', opacity: 0.5 }}>↓</span>
          </div>
        </section>

        {/* ── Flower Garden ── */}
        <section
          ref={setRef(0)}
          className="section-reveal py-24 px-6"
          style={{ textAlign: 'center' }}
        >
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(2rem, 6vw, 3.5rem)', color: '#6B3353', marginBottom: '0.75rem' }}>
            Your Garden
          </h2>
          <p style={{ fontFamily: 'Poppins, sans-serif', color: '#AA6080', fontSize: '1rem', marginBottom: '3.5rem', fontWeight: 300 }}>
            Click each flower to receive your message, Jes ✨
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '2.5rem', maxWidth: '780px', margin: '0 auto' }}>
            {FLOWERS.map(flower => (
              <button
                key={flower.id}
                className="flower-btn-wrap"
                onClick={() => handleFlowerClick(flower)}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem',
                  padding: '1rem',
                }}
              >
                <div style={{
                  fontSize: '4rem',
                  lineHeight: 1,
                  transform: flowerBloomed === flower.id ? 'scale(1.65)' : 'scale(1)',
                  transition: 'transform 0.45s cubic-bezier(0.34,1.56,0.64,1), filter 0.45s ease',
                  filter: flowerBloomed === flower.id ? `drop-shadow(0 0 18px ${flower.color})` : 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))',
                  display: 'inline-block',
                }}>
                  {flower.emoji}
                </div>
                <span style={{
                  fontFamily: 'Poppins, sans-serif',
                  fontSize: '0.82rem',
                  color: flower.color,
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}>
                  {flower.name}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* ── Envelope / Letter ── */}
        <section
          ref={setRef(1)}
          className="section-reveal py-24 px-6"
          style={{ textAlign: 'center' }}
        >
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(2rem, 6vw, 3.5rem)', color: '#6B3353', marginBottom: '0.75rem' }}>
            A Letter for You
          </h2>
          <p style={{ fontFamily: 'Poppins, sans-serif', color: '#AA6080', fontSize: '1rem', marginBottom: '3rem', fontWeight: 300 }}>
            A secret sealed with love — click to open it, Jes.
          </p>

          {!envelopeOpen ? (
            <div
              className="envelope"
              onClick={handleEnvelopeClick}
              style={{
                width: '300px',
                height: '195px',
                background: 'linear-gradient(135deg, #FFB3C6 0%, #FF6B9D 100%)',
                borderRadius: '14px',
                margin: '0 auto',
                cursor: 'pointer',
                position: 'relative',
                boxShadow: '0 20px 60px rgba(230,57,70,0.3), 0 4px 16px rgba(0,0,0,0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                overflow: 'hidden',
              }}
            >
              {/* Flap */}
              <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0,
                height: '98px',
                background: 'linear-gradient(180deg, #FF4D94 0%, #FFB3C6 100%)',
                clipPath: 'polygon(0 0, 50% 65%, 100% 0)',
                borderRadius: '14px 14px 0 0',
              }} />
              {/* Wax seal */}
              <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.15))' }}>💌</div>
                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.7rem', color: 'rgba(255,255,255,0.9)', fontWeight: 700, letterSpacing: '0.2em', marginTop: '0.5rem' }}>
                  TAP TO OPEN ✦
                </p>
              </div>
            </div>
          ) : (
            <div style={{
              background: 'linear-gradient(145deg, #FFFBFC, #FFF5F0)',
              borderRadius: '16px',
              padding: 'clamp(1.5rem, 4vw, 2.5rem)',
              boxShadow: '0 24px 72px rgba(107,51,83,0.12), 0 4px 16px rgba(0,0,0,0.06)',
              maxWidth: '560px',
              margin: '0 auto',
              animation: 'unfold 0.7s ease forwards',
              border: '1.5px solid rgba(230,57,70,0.12)',
              textAlign: 'left',
            }}>
              <pre style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 'clamp(0.88rem, 2vw, 1.02rem)',
                color: '#5C2D44',
                lineHeight: 1.95,
                whiteSpace: 'pre-wrap',
                margin: 0,
              }}>
                {typewriterText}<span className="cursor-blink">|</span>
              </pre>
            </div>
          )}
        </section>

        {/* ── Celebration ── */}
        <section
          ref={setRef(2)}
          className="section-reveal py-24 px-6"
          style={{ textAlign: 'center' }}
        >
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(2rem, 6vw, 3.5rem)', color: '#6B3353', marginBottom: '0.75rem' }}>
            Shower Jes with Love
          </h2>
          <p style={{ fontFamily: 'Poppins, sans-serif', color: '#AA6080', fontSize: '1rem', marginBottom: '3rem', fontWeight: 300 }}>
            Because you deserve all the flowers in the world 🌸
          </p>

          <button
            className="celebrate-btn"
            onClick={celebrate}
            style={{
              background: 'linear-gradient(135deg, #E63946 0%, #FF007F 100%)',
              color: '#FFF',
              border: 'none',
              borderRadius: '60px',
              padding: '1.1rem 3rem',
              fontSize: '1.1rem',
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 700,
              letterSpacing: '0.04em',
              cursor: 'pointer',
              boxShadow: '0 8px 32px rgba(230,57,70,0.4)',
              animation: 'pulse-btn 2.2s ease-in-out infinite',
              transition: 'transform 0.15s ease',
            }}
          >
            🌹 Send Jes Flowers 🌹
          </button>

          {celebrating && (
            <div style={{ marginTop: '1.75rem', animation: 'fadeIn 0.5s ease forwards' }}>
              <p style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.5rem', color: '#E63946', fontStyle: 'italic' }}>
                Flowers raining down for Jes! 💐✨
              </p>
            </div>
          )}
        </section>

        {/* ── Footer ── */}
        <footer style={{ padding: '3rem 1.5rem', textAlign: 'center', borderTop: '1px solid rgba(230,57,70,0.12)' }}>
          <p style={{ fontFamily: "'Great Vibes', cursive", fontSize: 'clamp(2rem, 6vw, 2.8rem)', color: '#E63946', opacity: 0.75 }}>
            Always, with love ♡
          </p>
          <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.78rem', color: '#AA6080', marginTop: '0.5rem', letterSpacing: '0.08em', opacity: 0.6 }}>
            ✦ every petal was meant for you ✦
          </p>
        </footer>
      </div>

      {/* ── Flower Card Modal ── */}
      {bloomedFlower && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 200,
            background: 'rgba(107,51,83,0.4)',
            backdropFilter: 'blur(10px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '1rem',
          }}
          onClick={() => setBloomedFlower(null)}
        >
          <div
            style={{
              background: 'linear-gradient(145deg, #FFF5F7, #FFFAF5)',
              borderRadius: '28px',
              padding: '3rem 2.5rem',
              maxWidth: '400px',
              width: '100%',
              boxShadow: '0 40px 100px rgba(107,51,83,0.35)',
              animation: 'bloom-card 0.5s cubic-bezier(0.34,1.56,0.64,1) forwards',
              textAlign: 'center',
              border: `2px solid ${bloomedFlower.color}33`,
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ fontSize: '5rem', marginBottom: '1rem', filter: `drop-shadow(0 0 20px ${bloomedFlower.color}88)` }}>
              {bloomedFlower.emoji}
            </div>
            <h3 style={{ fontFamily: "'Playfair Display', serif", color: bloomedFlower.color, fontSize: '2rem', marginBottom: '1rem', fontStyle: 'italic' }}>
              {bloomedFlower.name}
            </h3>
            <p style={{ fontFamily: 'Poppins, sans-serif', color: '#5C2D44', lineHeight: 1.75, fontSize: '1rem', fontWeight: 300 }}>
              {bloomedFlower.message}
            </p>
            <button
              onClick={() => setBloomedFlower(null)}
              style={{
                marginTop: '2rem',
                background: `linear-gradient(135deg, ${bloomedFlower.color}, #FF007F)`,
                color: '#FFF',
                border: 'none',
                borderRadius: '40px',
                padding: '0.65rem 2.2rem',
                cursor: 'pointer',
                fontFamily: 'Poppins, sans-serif',
                fontWeight: 600,
                fontSize: '0.9rem',
                letterSpacing: '0.05em',
                boxShadow: `0 8px 24px ${bloomedFlower.color}55`,
              }}
            >
              With love ♡
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
