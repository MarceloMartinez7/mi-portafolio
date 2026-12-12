// src/components/BannerSlot/BannerSlot.jsx
import React, { useEffect, useRef, useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { getActiveBannersByPlacement } from '../../services/bannerService';
import './BannerSlot.css';

export default function BannerSlot({
  placement,
  auto = true,
  intervalMs = 5000,
  fit = 'contain',
  // ⬇️ ratio mínimo que quieres (más grande = banner más bajo)
  ratio = 4.5,
  pauseOnHover = true,
  showArrows = true,
}) {
  const [items, setItems] = useState([]);
  const [active, setActive] = useState(0);
  const [incoming, setIncoming] = useState(null);
  const [boxRatio, setBoxRatio] = useState(ratio);
  const badRef = useRef(new Set());
  const timer = useRef(null);
  const hovering = useRef(false);

  const MIN_RATIO = ratio; // nunca bajamos de este valor

  const pickSrc = (it) => it?.imageUrl;

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await getActiveBannersByPlacement(placement, { max: 10 });
        if (alive) setItems(res || []);
      } catch (e) {
        console.error('[BannerSlot] load error', e);
      }
    })();
    return () => { alive = false; };
  }, [placement]);

  const preload = (idx) => {
    const it = items[idx];
    if (!it) return Promise.reject();
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
      img.onerror = reject;
      img.src = pickSrc(it);
    });
  };

  const goTo = (next) => {
    if (!items.length) return;
    if (badRef.current.has(next)) {
      if (items.length > 1) return goTo((next + 1) % items.length);
      return;
    }
    setIncoming(next);
    preload(next)
      .then(dim => {
        if (dim?.w && dim?.h) {
          const r = dim.w / dim.h;
          // ⬇️ IMPORTANTE: nunca bajamos de MIN_RATIO
          setBoxRatio(Math.max(r, MIN_RATIO));
        }
        requestAnimationFrame(() => {
          setActive(next);
          setIncoming(null);
        });
      })
      .catch(() => {
        badRef.current.add(next);
        if (items.length > 1) goTo((next + 1) % items.length);
        else setIncoming(null);
      });
  };

  const goPrev = () => {
    if (items.length <= 1) return;
    const prev = (active - 1 + items.length) % items.length;
    goTo(prev);
  };
  const goNext = () => {
    if (items.length <= 1) return;
    const next = (active + 1) % items.length;
    goTo(next);
  };

  // autoplay
  useEffect(() => {
    if (!auto || items.length <= 1) return;
    timer.current && clearInterval(timer.current);
    timer.current = setInterval(() => {
      if (hovering.current) return;
      goNext();
    }, intervalMs);
    return () => timer.current && clearInterval(timer.current);
  }, [auto, items.length, active, intervalMs]);

  // primer banner: también respetando MIN_RATIO
  useEffect(() => {
    if (items.length) {
      preload(0)
        .then(dim => {
          if (dim?.w && dim?.h) {
            const r = dim.w / dim.h;
            setBoxRatio(Math.max(r, MIN_RATIO));
          }
        })
        .catch(() => {});
    }
  }, [items, MIN_RATIO]);

  if (!items.length) return null;

  const cur = items[active];
  const nxt = typeof incoming === 'number' ? items[incoming] : null;
  const curSrc = cur ? pickSrc(cur) : null;
  const nxtSrc = nxt ? pickSrc(nxt) : null;
  const fitClass = fit === 'cover' ? 'slot-fit-cover' : 'slot-fit-contain';

  const onEnter = () => { if (pauseOnHover) hovering.current = true; };
  const onLeave = () => { if (pauseOnHover) hovering.current = false; };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goPrev(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goNext(); }
  };

  return (
    <div
      className="banner-slot"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onKeyDown={onKeyDown}
      tabIndex={showArrows && items.length > 1 ? 0 : -1}
      aria-label="Carrusel de banners"
      role="region"
    >
      <div
        className="banner-slot-box"
        style={{ '--ratio': boxRatio }}
      >
        <div className="banner-slot-stage">
          {/* Activo */}
          {cur && (
            cur.linkUrl ? (
              <a
                className={`slot-img is-active ${fitClass}`}
                href={cur.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ backgroundImage: `url(${curSrc})` }}
                aria-label={cur.alt || cur.title || 'banner'}
              />
            ) : (
              <div
                className={`slot-img is-active ${fitClass}`}
                style={{ backgroundImage: `url(${curSrc})` }}
                role="img"
                aria-label={cur.alt || cur.title || 'banner'}
              />
            )
          )}

          {/* Entrante */}
          {nxt && (
            nxt.linkUrl ? (
              <a
                className={`slot-img is-incoming ${fitClass}`}
                href={nxt.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ backgroundImage: `url(${nxtSrc})` }}
                aria-label={nxt.alt || nxt.title || 'banner'}
              />
            ) : (
              <div
                className={`slot-img is-incoming ${fitClass}`}
                style={{ backgroundImage: `url(${nxtSrc})` }}
                role="img"
                aria-label={nxt.alt || nxt.title || 'banner'}
              />
            )
          )}
        </div>

        {/* Flechas */}
        {showArrows && items.length > 1 && (
          <>
            <button
              className="banner-slot-arrow left"
              onClick={goPrev}
              aria-label="Banner anterior"
              type="button"
            >
              <FaChevronLeft />
            </button>
            <button
              className="banner-slot-arrow right"
              onClick={goNext}
              aria-label="Siguiente banner"
              type="button"
            >
              <FaChevronRight />
            </button>
          </>
        )}
      </div>

      {/* Dots */}
      {items.length > 1 && (
        <div className="banner-slot-dots">
          {items.map((_, i) => (
            <button
              key={i}
              className={i === active ? 'dot active' : 'dot'}
              onClick={() => goTo(i)}
              aria-label={`Ir al banner ${i + 1}`}
              type="button"
            />
          ))}
        </div>
      )}
    </div>
  );
}
