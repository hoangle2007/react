import { CULTURAL_STICKERS } from '../data/culturalStickers';

export function StickerIcon({ id, size = 56 }) {
  switch (id) {
    case 'non-la':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <defs>
            <linearGradient id="nonGrad" x1="10" y1="42" x2="54" y2="20" gradientUnits="userSpaceOnUse">
              <stop stopColor="#f5c451" />
              <stop offset="0.55" stopColor="#fde6a8" />
              <stop offset="1" stopColor="#d98a2b" />
            </linearGradient>
          </defs>
          <path d="M32 10L6 44C20 49 44 49 58 44L32 10Z" fill="url(#nonGrad)" stroke="#6e3f0e" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M15 35C25 38 39 38 49 35" stroke="#b3701d" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M22 25C28 27 36 27 42 25" stroke="#b3701d" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M24 46C24 53 28 57 32 57C36 57 40 53 40 46" stroke="#c92a2a" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="32" cy="10" r="2.6" fill="#c92a2a" />
        </svg>
      );

    case 'den-long':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <line x1="32" y1="3" x2="32" y2="11" stroke="#f5c451" strokeWidth="2" />
          <rect x="24" y="10" width="16" height="4" rx="1.5" fill="#4a1d11" stroke="#f5c451" strokeWidth="1.2" />
          <ellipse cx="32" cy="30" rx="17" ry="16" fill="#d92638" stroke="#f5c451" strokeWidth="2" />
          <ellipse cx="32" cy="30" rx="9" ry="16" stroke="#ffb703" strokeWidth="1.4" />
          <line x1="32" y1="14" x2="32" y2="46" stroke="#ffe066" strokeWidth="1.4" />
          <rect x="24" y="46" width="16" height="4" rx="1.5" fill="#4a1d11" stroke="#f5c451" strokeWidth="1.2" />
          <path d="M32 50V59M29 52L27 58M35 52L37 58" stroke="#f5c451" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'hoa-sen':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <ellipse cx="32" cy="49" rx="22" ry="6" fill="#1e6f5c" stroke="#4cd4b0" strokeWidth="1.5" />
          <path d="M32 14C24 23 22 36 32 45C42 36 40 23 32 14Z" fill="#ff7aa8" stroke="#ffd6e5" strokeWidth="1.6" />
          <path d="M32 45C20 42 13 31 15 21C22 24 28 32 32 45Z" fill="#f0568d" stroke="#ffc2d9" strokeWidth="1.5" />
          <path d="M32 45C44 42 51 31 49 21C42 24 36 32 32 45Z" fill="#f0568d" stroke="#ffc2d9" strokeWidth="1.5" />
          <circle cx="32" cy="28" r="3.5" fill="#ffd166" />
        </svg>
      );

    case 'banh-chung':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <rect x="13" y="13" width="38" height="38" rx="6" fill="#2d6a4f" stroke="#95d5b2" strokeWidth="2" />
          <rect x="17" y="17" width="30" height="30" rx="3" fill="#40916c" />
          <line x1="13" y1="26" x2="51" y2="26" stroke="#f5c451" strokeWidth="2.5" />
          <line x1="13" y1="38" x2="51" y2="38" stroke="#f5c451" strokeWidth="2.5" />
          <line x1="26" y1="13" x2="26" y2="51" stroke="#f5c451" strokeWidth="2.5" />
          <line x1="38" y1="13" x2="38" y2="51" stroke="#f5c451" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="3" fill="#fde6a8" />
        </svg>
      );

    case 'trong-dong':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="24" fill="#8f5b14" stroke="#f5c451" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="18" stroke="#fde6a8" strokeWidth="1.4" strokeDasharray="3 3" />
          <circle cx="32" cy="32" r="11" stroke="#f5c451" strokeWidth="1.5" />
          <path d="M32 16L34.5 27L45 21L36.5 30L48 32L36.5 34L45 43L34.5 37L32 48L29.5 37L19 43L27.5 34L16 32L27.5 30L19 21L29.5 27L32 16Z" fill="#ffe066" />
          <circle cx="32" cy="32" r="4" fill="#fff3bf" />
        </svg>
      );

    case 'ca-phe':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <rect x="20" y="14" width="24" height="5" rx="2" fill="#e2e8f0" />
          <path d="M22 19H42L40 30H24L22 19Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
          <path d="M21 31H43L40 50C39.6 52.5 37.5 54 35 54H29C26.5 54 24.4 52.5 24 50L21 31Z" fill="#4a2511" stroke="#f5c451" strokeWidth="2" />
          <path d="M23 44H41L40 50C39.6 52.5 37.5 54 35 54H29C26.5 54 24.4 52.5 24 50L23 44Z" fill="#f3e5ab" />
          <circle cx="32" cy="36" r="1.8" fill="#6f3718" />
          <path d="M42 35H46C48.5 35 50 37 50 39.5C50 42 48.5 44 46 44H41" stroke="#f5c451" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}

export default function CulturalStickers({ activeSticker, onSelectSticker }) {
  return (
    <section
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: '14px',
        width: '100%',
      }}
    >
      {CULTURAL_STICKERS.map((sticker) => {
        const isActive = activeSticker?.id === sticker.id;
        return (
          <button
            key={sticker.id}
            type="button"
            onClick={(e) => onSelectSticker(sticker, e)}
            className="vn-glass sticker-card"
            style={{
              borderRadius: '18px',
              padding: '16px 12px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              color: 'var(--text-main)',
              borderColor: isActive ? 'var(--gold-imperial)' : undefined,
              background: isActive
                ? 'rgba(158, 27, 36, 0.45)'
                : 'var(--glass-bg)',
              textAlign: 'center',
            }}
          >
            <div style={{ animation: sticker.animation }}>
              <StickerIcon id={sticker.id} size={54} />
            </div>
            <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--gold-soft)' }}>
              {sticker.name}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {sticker.subtitle}
            </div>
          </button>
        );
      })}
    </section>
  );
}
