import { useEffect, useRef, useState } from "react";
import "./ImageZoom.css";

/**
 * Zoom con ampliación de imagen con soporte para object-fit: contain
 * - El lente solo se mueve sobre el área visible de la imagen (no sobre franjas grises)
 * - El panel calcula el background en base a ese área visible
 */
export default function ImageZoom({
  src,
  alt = "",
  zoomScale = 2,
  lensSize = 120,
  paneWidth = 380,
  paneHeight = 380,
  margin = 16,
  onClick,
}) {
  const wrapRef = useRef(null);
  const imgRef  = useRef(null);

  const [show, setShow] = useState(false);

  // wrapper rect
  const [wrapRect, setWrapRect] = useState(null);
  // tamaño natural
  const [natural, setNatural] = useState({ w: 0, h: 0 });
  // rect visible (imagen renderizada dentro del wrapper)
  const [imgVis, setImgVis] = useState({ left: 0, top: 0, w: 0, h: 0 });

  const [lensPos, setLensPos] = useState({ x: 0, y: 0 });
  const [panePos, setPanePos] = useState({ top: 0, left: 0 });

  // medir natural al cargar
  useEffect(() => {
    const i = imgRef.current;
    if (!i) return;
    const onLoad = () => {
      setNatural({ w: i.naturalWidth || 0, h: i.naturalHeight || 0 });
      measureAll();
    };
    if (i.complete && i.naturalWidth) onLoad();
    else i.addEventListener("load", onLoad, { once: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  // recalcular en resize/scroll/enter
  const measureAll = () => {
    const wEl = wrapRef.current;
    if (!wEl) return;

    const rect = wEl.getBoundingClientRect();
    setWrapRect(rect);

    const wrW = rect.width;
    const wrH = rect.height;

    // rect visible de la imagen por object-fit: contain
    let visW = wrW, visH = wrH, visL = 0, visT = 0;
    if (natural.w > 0 && natural.h > 0) {
      const scale = Math.min(wrW / natural.w, wrH / natural.h);
      visW = natural.w * scale;
      visH = natural.h * scale;
      visL = (wrW - visW) / 2;
      visT = (wrH - visH) / 2;
    }
    setImgVis({ left: visL, top: visT, w: visW, h: visH });

    // colocar panel a la derecha con salvaguardas
    const vpW = window.innerWidth, vpH = window.innerHeight;
    const left = Math.min(rect.right + margin, vpW - paneWidth - 8);
    const top  = Math.min(Math.max(rect.top, 8), vpH - paneHeight - 8);
    setPanePos({ top, left });
  };

  useEffect(() => {
    const handler = () => measureAll();
    window.addEventListener("resize", handler);
    window.addEventListener("scroll", handler, { passive: true });
    return () => {
      window.removeEventListener("resize", handler);
      window.removeEventListener("scroll", handler);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [natural.w, natural.h, paneWidth, paneHeight, margin]);

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  const handleEnter = () => {
    measureAll();      // 👈 recalcula cuando entras con el mouse
    setShow(true);
  };
  const handleLeave = () => setShow(false);

  const handleMove = (e) => {
    if (!wrapRect) return;
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;

    const relX = clientX - wrapRect.left;
    const relY = clientY - wrapRect.top;

    // si el puntero está fuera del área visible, ocultar
    if (
      relX < imgVis.left || relX > imgVis.left + imgVis.w ||
      relY < imgVis.top  || relY > imgVis.top  + imgVis.h
    ) {
      setShow(false);
      return;
    } else if (!show) {
      setShow(true);
    }

    // límites del lente dentro del área visible
    const half = lensSize / 2;
    const minX = imgVis.left;
    const maxX = imgVis.left + imgVis.w - lensSize;
    const minY = imgVis.top;
    const maxY = imgVis.top + imgVis.h - lensSize;

    const x = clamp(relX - half, minX, Math.max(minX, maxX));
    const y = clamp(relY - half, minY, Math.max(minY, maxY));
    setLensPos({ x, y });
  };

  // tamaño del fondo = tamaño del área visible * zoom
  const bgSize = `${imgVis.w * zoomScale}px ${imgVis.h * zoomScale}px`;
  // posición del fondo relativa al área visible
  const bgPos = `-${(lensPos.x - imgVis.left) * zoomScale}px -${(lensPos.y - imgVis.top) * zoomScale}px`;

  return (
    <div
      className="zoom-wrap"
      ref={wrapRef}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onMouseMove={handleMove}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        draggable={false}
        onClick={onClick}
      />

      {show && (
        <div
          className="zoom-lens"
          style={{
            width: lensSize,
            height: lensSize,
            transform: `translate(${lensPos.x}px, ${lensPos.y}px)`,
          }}
        />
      )}

      {show && (
        <div
          className="zoom-pane"
          style={{
            width: paneWidth,
            height: paneHeight,
            top: panePos.top,
            left: panePos.left,
            backgroundImage: `url("${src}")`,
            backgroundSize: bgSize,
            backgroundPosition: bgPos,
          }}
        />
      )}
    </div>
  );
}
