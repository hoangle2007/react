import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Compass,
  Flame,
  Music,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import VietnamScene3D from './components/VietnamScene3D';
import CulturalStickers, { StickerIcon } from './components/CulturalStickers';
import CultureSections from './components/CultureSections';
import { CULTURAL_STICKERS } from './data/culturalStickers';
import { CULTURE_STATS } from './data/vietnamCultureData';

const THEMES = [
  { id: 'hoian', label: 'Đêm Hội An', icon: Sparkles },
  { id: 'dongson', label: 'Đông Sơn', icon: Sun },
  { id: 'tet', label: 'Tết Cổ Truyền', icon: Flame },
];

const NAV_LINKS = [
  { href: '#di-san', label: 'Ảnh Di Sản' },
  { href: '#ba-mien', label: '3 Miền' },
  { href: '#lich-su', label: 'Lịch Sử' },
  { href: '#nghe-thuat', label: 'Nghệ Thuật' },
  { href: '#am-thuc', label: 'Ẩm Thực' },
  { href: '#sticker-dong', label: 'Sticker' },
];

const MARQUEE_ITEMS = [
  'Trống Đồng Đông Sơn',
  'Phố Cổ Hội An',
  'Cố Đô Huế',
  'Vịnh Hạ Long',
  'Quần Thể Tràng An',
  'Nhã Nhạc Cung Đình',
  'Dân Ca Quan Họ',
  'Múa Rối Nước',
  'Đờn Ca Tài Tử',
  'Áo Dài & Nón Lá',
];

// Vietnamese pentatonic scale (C4, D4, E4, G4, A4)
const PENTATONIC_FREQS = [261.63, 293.66, 329.63, 392.0, 440.0];

export default function App() {
  const [theme, setTheme] = useState('hoian');
  const [burstSignal, setBurstSignal] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeSticker, setActiveSticker] = useState(CULTURAL_STICKERS[1]);
  const [floatingBursts, setFloatingBursts] = useState([]);
  const [scrollPct, setScrollPct] = useState(0);

  const audioCtxRef = useRef(null);
  const burstIdRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const playPentatonicNote = useCallback(
    (noteIdx = 0) => {
      if (!soundEnabled) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume();
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const freq = PENTATONIC_FREQS[noteIdx % PENTATONIC_FREQS.length];
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.95);
      } catch {
        // Ignore audio errors when autoplay is restricted
      }
    },
    [soundEnabled],
  );

  const spawnFloatingSticker = useCallback((stickerId, x, y) => {
    const id = ++burstIdRef.current;
    setFloatingBursts((prev) => [...prev.slice(-10), { id, stickerId, x, y }]);
    setTimeout(() => {
      setFloatingBursts((prev) => prev.filter((item) => item.id !== id));
    }, 1550);
  }, []);

  const handleSelectSticker = useCallback(
    (sticker, event) => {
      setActiveSticker(sticker);
      setBurstSignal((s) => s + 1);
      playPentatonicNote(sticker.noteIndex);
      if (event) {
        spawnFloatingSticker(sticker.id, event.clientX, event.clientY);
      }
    },
    [playPentatonicNote, spawnFloatingSticker],
  );

  const handleFireworks = useCallback(() => {
    setBurstSignal((s) => s + 1);
    playPentatonicNote(Math.floor(Math.random() * PENTATONIC_FREQS.length));
    const randomSticker =
      CULTURAL_STICKERS[Math.floor(Math.random() * CULTURAL_STICKERS.length)];
    spawnFloatingSticker(
      randomSticker.id,
      window.innerWidth * (0.3 + Math.random() * 0.4),
      window.innerHeight * 0.65,
    );
  }, [playPentatonicNote, spawnFloatingSticker]);

  const handleRegionTheme = useCallback(
    (nextTheme) => {
      setTheme(nextTheme);
      setBurstSignal((s) => s + 1);
      playPentatonicNote(2);
    },
    [playPentatonicNote],
  );

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <div id="top" style={{ position: 'relative', minHeight: '100vh', width: '100%' }}>
      {/* Top Scroll Progress Indicator */}
      <div className="vn-scroll-progress" style={{ width: `${scrollPct}%` }} />

      {/* Real-time Three.js 3D Vietnamese Cultural Environment */}
      <VietnamScene3D theme={theme} burstSignal={burstSignal} />

      {/* Flying Animated Sticker Bursts */}
      {floatingBursts.map((b) => (
        <div
          key={b.id}
          className="floating-burst-sticker"
          style={{ left: b.x, top: b.y }}
        >
          <StickerIcon id={b.stickerId} size={68} />
        </div>
      ))}

      {/* Foreground Landing Page Overlay */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          maxWidth: '1180px',
          margin: '0 auto',
          padding: '18px 20px 56px',
          display: 'flex',
          flexDirection: 'column',
          gap: '38px',
          pointerEvents: 'none',
        }}
      >
        {/* Sticky Glass Navigation Bar */}
        <header
          className="vn-glass"
          style={{
            pointerEvents: 'auto',
            position: 'sticky',
            top: '14px',
            zIndex: 30,
            borderRadius: '20px',
            padding: '11px 18px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <a
            href="#top"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '11px',
              textDecoration: 'none',
            }}
          >
            <div style={{ animation: 'spinSlow 20s linear infinite' }}>
              <StickerIcon id="trong-dong" size={36} />
            </div>
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '1.2rem',
                  letterSpacing: '0.06em',
                  color: 'var(--gold-imperial)',
                }}
              >
                TINH HOA VĂN HÓA VIỆT
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Landing Page Di Sản 3D
              </div>
            </div>
          </a>

          <nav
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '14px',
            }}
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                style={{
                  color: 'var(--silk-cream)',
                  textDecoration: 'none',
                  fontSize: '0.86rem',
                  fontWeight: 500,
                }}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
            {THEMES.map((t) => {
              const Icon = t.icon;
              const selected = theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTheme(t.id);
                    setBurstSignal((s) => s + 1);
                    playPentatonicNote(1);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '7px 12px',
                    borderRadius: '999px',
                    border: selected
                      ? '1px solid var(--gold-imperial)'
                      : '1px solid rgba(255,255,255,0.14)',
                    background: selected
                      ? 'linear-gradient(135deg, #9e1b24, #c92a2a)'
                      : 'rgba(255,255,255,0.06)',
                    color: selected ? '#fff6dc' : 'var(--text-main)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Icon size={14} />
                  {t.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              title={soundEnabled ? 'Tắt âm ngũ cung' : 'Bật âm ngũ cung'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '7px 11px',
                borderRadius: '999px',
                border: '1px solid rgba(245, 196, 81, 0.3)',
                background: 'rgba(245, 196, 81, 0.12)',
                color: 'var(--gold-soft)',
                cursor: 'pointer',
                fontSize: '0.8rem',
              }}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              <Music size={13} />
            </button>
          </div>
        </header>

        {/* HERO SECTION */}
        <section
          style={{
            minHeight: '42vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            padding: '12px 10px',
            gap: '20px',
          }}
        >
          <div
            className="vn-glass"
            style={{
              pointerEvents: 'auto',
              padding: '28px 32px',
              borderRadius: '28px',
              maxWidth: '760px',
              animation: 'pulseGold 4.5s ease-in-out infinite',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '5px 14px',
                borderRadius: '999px',
                background: 'rgba(245, 196, 81, 0.14)',
                border: '1px solid rgba(245, 196, 81, 0.35)',
                color: 'var(--gold-soft)',
                fontSize: '0.78rem',
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                marginBottom: '12px',
              }}
            >
              Việt Nam • Ngàn Năm Văn Hiến &amp; Không Gian 3D
            </div>

            <h1
              className="vn-title-gradient"
              style={{
                margin: '0 0 14px',
                fontSize: 'clamp(2.3rem, 5vw, 4rem)',
                lineHeight: 1.08,
                fontWeight: 700,
              }}
            >
              Hành Trình Khám Phá Văn Hóa Việt Nam
            </h1>

            <p
              style={{
                margin: '0 auto 22px',
                maxWidth: '610px',
                color: 'var(--text-muted)',
                fontSize: '1rem',
                lineHeight: 1.65,
              }}
            >
              Từ âm vang Trống Đồng Đông Sơn, phố cổ Hội An rực rỡ đèn lồng đến
              những món ăn quốc hồn quốc túy và làn điệu dân ca 3 miền Bắc – Trung – Nam.
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '12px',
              }}
            >
              <a
                href="#ba-mien"
                style={{
                  padding: '11px 22px',
                  borderRadius: '999px',
                  border: '1px solid var(--gold-imperial)',
                  background: 'linear-gradient(135deg, #f5c451, #d98a2b)',
                  color: '#1b0a04',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 8px 24px rgba(245, 196, 81, 0.35)',
                }}
              >
                <Compass size={17} />
                Khám Phá 3 Miền
              </a>

              <button
                type="button"
                onClick={handleFireworks}
                style={{
                  padding: '11px 22px',
                  borderRadius: '999px',
                  border: '1px solid rgba(245, 196, 81, 0.5)',
                  background: 'rgba(158, 27, 36, 0.65)',
                  color: 'var(--gold-soft)',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Sparkles size={17} />
                Thả Hoa Đăng &amp; Pháo Hoa 3D
              </button>
            </div>
          </div>

          {/* 4 Key Cultural Stats */}
          <div
            style={{
              pointerEvents: 'auto',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '12px',
              width: '100%',
            }}
          >
            {CULTURE_STATS.map((stat) => (
              <div
                key={stat.label}
                className="vn-glass"
                style={{
                  borderRadius: '18px',
                  padding: '16px 14px',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.85rem',
                    fontWeight: 700,
                    color: 'var(--gold-imperial)',
                    lineHeight: 1.1,
                  }}
                >
                  {stat.value}
                </div>
                <div
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-muted)',
                    marginTop: '4px',
                  }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          {/* Flowing Cultural Marquee Ribbon */}
          <div
            className="vn-glass vn-marquee-wrap"
            style={{
              pointerEvents: 'auto',
              width: '100%',
              padding: '10px 0',
            }}
          >
            <div className="vn-marquee-track">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: idx % 2 === 0 ? 'var(--gold-imperial)' : 'var(--silk-cream)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  ✦ {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* LANDING PAGE INFORMATION SECTIONS (3 Miền, Lịch Sử, Ẩm Thực & Lễ Hội) */}
        <CultureSections onSelectRegionTheme={handleRegionTheme} />

        {/* INTERACTIVE ANIMATED STICKER SECTION */}
        <section
          id="sticker-dong"
          style={{
            pointerEvents: 'auto',
            scrollMarginTop: '96px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--font-display)',
                fontSize: '1.9rem',
                color: 'var(--gold-soft)',
              }}
            >
              Bộ Sticker Động Văn Hóa Việt
            </h2>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Nhấn vào từng sticker để nghe âm ngũ cung &amp; đọc ca dao dân gian
            </span>
          </div>

          <CulturalStickers
            activeSticker={activeSticker}
            onSelectSticker={handleSelectSticker}
          />

          {activeSticker && (
            <div
              key={activeSticker.id}
              className="vn-glass"
              style={{
                borderRadius: '18px',
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                animation: 'stickerPop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              <div style={{ flexShrink: 0, animation: activeSticker.animation }}>
                <StickerIcon id={activeSticker.id} size={48} />
              </div>
              <div>
                <div
                  style={{
                    fontWeight: 700,
                    color: 'var(--gold-imperial)',
                    fontSize: '1rem',
                    marginBottom: '4px',
                  }}
                >
                  {activeSticker.name} — {activeSticker.subtitle}
                </div>
                <div
                  style={{
                    fontStyle: 'italic',
                    color: 'var(--silk-cream)',
                    fontSize: '0.94rem',
                  }}
                >
                  {activeSticker.proverb}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Footer Signature */}
        <footer
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            paddingTop: '12px',
            color: 'var(--text-muted)',
            fontSize: '0.84rem',
          }}
        >
          <span
            className="vn-glass"
            style={{
              display: 'inline-block',
              padding: '9px 18px',
              borderRadius: '999px',
              letterSpacing: '0.08em',
              color: 'var(--gold-soft)',
              fontWeight: 600,
            }}
          >
            Ấn Tín Di Sản &bull; LEEEEEE HẢI HOÀNG
          </span>

          <a
            href="#top"
            className="vn-glass"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 16px',
              borderRadius: '999px',
              color: 'var(--gold-imperial)',
              textDecoration: 'none',
              fontWeight: 600,
            }}
          >
            <ArrowUp size={15} />
            Lên đầu trang
          </a>
        </footer>
      </div>
    </div>
  );
}
