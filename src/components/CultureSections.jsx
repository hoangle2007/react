import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Compass,
  History,
  Landmark,
  Music2,
  Utensils,
  X,
} from 'lucide-react';
import {
  CUISINE_FESTIVALS,
  HISTORY_TIMELINE,
  REGIONS_DATA,
  TRADITIONAL_ARTS,
  UNESCO_GALLERY,
} from '../data/vietnamCultureData';
import { PopoutCard3D, ReliefPhotoCanvas3D } from './PopoutImage3D';

export default function CultureSections({ onSelectRegionTheme }) {
  const [activeRegionId, setActiveRegionId] = useState('trung');
  const [selectedSite, setSelectedSite] = useState(null);
  const [failedImages, setFailedImages] = useState({});
  const wrapperRef = useRef(null);

  useEffect(() => {
    const root = wrapperRef.current;
    if (!root) return undefined;
    const targets = root.querySelectorAll('.reveal-section');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.12 },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const activeRegion =
    REGIONS_DATA.find((r) => r.id === activeRegionId) || REGIONS_DATA[1];

  const handleRegionClick = (region) => {
    setActiveRegionId(region.id);
    if (onSelectRegionTheme) {
      onSelectRegionTheme(region.theme);
    }
  };

  const handleOpenSite = (site) => {
    setSelectedSite(site);
    if (onSelectRegionTheme && site.theme) {
      onSelectRegionTheme(site.theme);
    }
  };

  return (
    <div
      ref={wrapperRef}
      style={{ display: 'flex', flexDirection: 'column', gap: '46px' }}
    >
      {/* SECTION 0: GALLERY DI SẢN UNESCO & HÌNH ẢNH THỰC TẾ */}
      <section
        id="di-san"
        className="reveal-section"
        style={{
          pointerEvents: 'auto',
          scrollMarginTop: '96px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Camera size={22} color="#f5c451" />
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--font-display)',
                fontSize: '1.9rem',
                color: 'var(--gold-soft)',
              }}
            >
              Không Gian Ảnh Di Sản Việt Nam
            </h2>
          </div>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Nhấn vào từng bức ảnh để đọc câu chuyện lịch sử &amp; đổi không gian 3D
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '22px',
          }}
        >
          {UNESCO_GALLERY.map((site) => (
            <PopoutCard3D
              key={site.id}
              site={site}
              onClick={handleOpenSite}
              isBroken={Boolean(failedImages[site.id])}
              onImageError={() =>
                setFailedImages((prev) => ({ ...prev, [site.id]: true }))
              }
            />
          ))}
        </div>
      </section>

      {/* Lightbox Modal with Real-Time Three.js 3D Relief Viewer */}
      {selectedSite && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedSite(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            background: 'rgba(10, 4, 6, 0.84)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            pointerEvents: 'auto',
          }}
        >
          <div
            className="vn-glass"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '720px',
              width: '100%',
              borderRadius: '26px',
              overflow: 'hidden',
              animation: 'stickerPop 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <div style={{ position: 'relative', height: '290px', background: '#13070a' }}>
              <ReliefPhotoCanvas3D
                imageUrl={selectedSite.image}
                title={selectedSite.title}
              />
              <span
                style={{
                  position: 'absolute',
                  bottom: '12px',
                  left: '14px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: 'var(--gold-soft)',
                  background: 'rgba(20, 8, 10, 0.78)',
                  border: '1px solid rgba(245, 196, 81, 0.45)',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  pointerEvents: 'none',
                }}
              >
                Ảnh Nổi 3D Three.js • Di chuột để xoay khối nổi
              </span>
              <button
                type="button"
                onClick={() => setSelectedSite(null)}
                aria-label="Đóng"
                style={{
                  position: 'absolute',
                  top: '14px',
                  right: '14px',
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  border: '1px solid rgba(245, 196, 81, 0.5)',
                  background: 'rgba(20, 8, 10, 0.78)',
                  color: 'var(--gold-soft)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '22px 26px 26px' }}>
              <div
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--gold-imperial)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  marginBottom: '6px',
                }}
              >
                {selectedSite.location}
              </div>
              <h3
                style={{
                  margin: '0 0 12px',
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.9rem',
                  color: 'var(--gold-soft)',
                }}
              >
                {selectedSite.title}
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.96rem',
                  lineHeight: 1.72,
                  color: 'var(--silk-cream)',
                }}
              >
                {selectedSite.fullStory}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 1: 3 MIỀN DI SẢN */}
      <section
        id="ba-mien"
        className="reveal-section"
        style={{
          pointerEvents: 'auto',
          scrollMarginTop: '96px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Compass size={22} color="#f5c451" />
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--font-display)',
                fontSize: '1.9rem',
                color: 'var(--gold-soft)',
              }}
            >
              Bản Sắc Văn Hóa 3 Miền
            </h2>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {REGIONS_DATA.map((region) => {
              const selected = region.id === activeRegionId;
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => handleRegionClick(region)}
                  style={{
                    padding: '9px 18px',
                    borderRadius: '999px',
                    border: selected
                      ? '1px solid var(--gold-imperial)'
                      : '1px solid rgba(255,255,255,0.16)',
                    background: selected
                      ? 'linear-gradient(135deg, #f5c451, #d98a2b)'
                      : 'rgba(255,255,255,0.06)',
                    color: selected ? '#1c0b04' : 'var(--text-main)',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                  }}
                >
                  {region.name}
                </button>
              );
            })}
          </div>
        </div>

        <div
          key={activeRegion.id}
          className="vn-glass"
          style={{
            borderRadius: '24px',
            padding: '26px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
            animation: 'stickerPop 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <span
              style={{
                alignSelf: 'flex-start',
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.07em',
                textTransform: 'uppercase',
                color: 'var(--jade-glow)',
                background: 'rgba(76, 212, 176, 0.12)',
                border: '1px solid rgba(76, 212, 176, 0.3)',
                padding: '4px 12px',
                borderRadius: '999px',
              }}
            >
              {activeRegion.badge}
            </span>

            <h3
              style={{
                margin: 0,
                fontFamily: 'var(--font-display)',
                fontSize: '1.85rem',
                color: 'var(--gold-imperial)',
              }}
            >
              {activeRegion.name} — {activeRegion.title}
            </h3>

            <p
              style={{
                margin: 0,
                fontSize: '0.95rem',
                lineHeight: 1.7,
                color: 'var(--silk-cream)',
              }}
            >
              {activeRegion.summary}
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '10px',
            }}
          >
            {activeRegion.highlights.map((item) => (
              <div
                key={item.label}
                style={{
                  padding: '12px 16px',
                  borderRadius: '14px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(245, 196, 81, 0.18)',
                }}
              >
                <div
                  style={{
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    color: 'var(--gold-imperial)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    marginBottom: '4px',
                  }}
                >
                  {item.label}
                </div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: DÒNG CHẢY LỊCH SỬ */}
      <section
        id="lich-su"
        className="reveal-section"
        style={{
          pointerEvents: 'auto',
          scrollMarginTop: '96px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <History size={22} color="#f5c451" />
          <h2
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontSize: '1.9rem',
              color: 'var(--gold-soft)',
            }}
          >
            Dòng Chảy Lịch Sử &amp; Văn Hiến
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '14px',
          }}
        >
          {HISTORY_TIMELINE.map((node) => (
            <article
              key={node.era}
              className="vn-glass heritage-card"
              style={{
                borderRadius: '20px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--gold-imperial)',
                  letterSpacing: '0.06em',
                }}
              >
                {node.era}
              </div>
              <h3
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.3rem',
                  color: 'var(--silk-cream)',
                  lineHeight: 1.25,
                }}
              >
                {node.title}
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.87rem',
                  lineHeight: 1.6,
                  color: 'var(--text-muted)',
                }}
              >
                {node.detail}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 3: KHO TÀNG NGHỆ THUẬT TRUYỀN THỐNG */}
      <section
        id="nghe-thuat"
        className="reveal-section"
        style={{
          pointerEvents: 'auto',
          scrollMarginTop: '96px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Music2 size={22} color="#f5c451" />
          <h2
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontSize: '1.9rem',
              color: 'var(--gold-soft)',
            }}
          >
            Nghệ Thuật Truyền Thống &amp; Phi Vật Thể
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '14px',
          }}
        >
          {TRADITIONAL_ARTS.map((art) => (
            <article
              key={art.title}
              className="vn-glass heritage-card"
              style={{
                borderRadius: '20px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <span
                style={{
                  alignSelf: 'flex-start',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: 'var(--gold-imperial)',
                  background: 'rgba(245, 196, 81, 0.14)',
                  border: '1px solid rgba(245, 196, 81, 0.35)',
                  padding: '3px 10px',
                  borderRadius: '999px',
                }}
              >
                {art.badge}
              </span>
              <h3
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.35rem',
                  color: 'var(--gold-soft)',
                }}
              >
                {art.title}
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.88rem',
                  lineHeight: 1.6,
                  color: 'var(--text-muted)',
                }}
              >
                {art.detail}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 4: ẨM THỰC & LỄ HỘI */}
      <section
        id="am-thuc"
        className="reveal-section"
        style={{
          pointerEvents: 'auto',
          scrollMarginTop: '96px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Utensils size={22} color="#f5c451" />
          <h2
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontSize: '1.9rem',
              color: 'var(--gold-soft)',
            }}
          >
            Tinh Hoa Ẩm Thực, Áo Dài &amp; Lễ Hội
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '14px',
          }}
        >
          {CUISINE_FESTIVALS.map((item) => (
            <div
              key={item.title}
              className="vn-glass heritage-card"
              style={{
                borderRadius: '20px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: 'var(--jade-glow)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                <Landmark size={13} />
                {item.tag}
              </div>
              <h3
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.35rem',
                  color: 'var(--gold-soft)',
                }}
              >
                {item.title}
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.88rem',
                  lineHeight: 1.6,
                  color: 'var(--text-muted)',
                }}
              >
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
