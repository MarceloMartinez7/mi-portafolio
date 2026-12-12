import { useRef, useEffect, useState } from "react";
import { FiBell, FiTrendingUp, FiShield } from "react-icons/fi";
import s from "./ValuePills.module.css";

const defaults = [
  { title: "Recuerda", desc: "Tu campo necesita cuidado y atención diaria.", icon: "bell" },
  { title: "Invierte", desc: "Invierte en productividad con equipos de calidad.", icon: "trending" },
  { title: "Confía",   desc: "Todo lo que necesitas, con garantía y respaldo.", icon: "shield" },
];

const Icon = ({ name }) => {
  if (name === "bell") return <FiBell />;
  if (name === "trending") return <FiTrendingUp />;
  return <FiShield />;
};

export default function ValuePills({ items = defaults, title = "" }) {
  const listRef = useRef(null);
  const [, setShowHint] = useState(true);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const onScroll = () => setShowHint(false);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className={s.wrap} aria-label="Beneficios Distribución comercial">
      {title?.trim() ? <h3 className={s.heading}>{title}</h3> : null}

      <ul ref={listRef} className={s.list}>
        {items.map((it, i) => (
          <li className={s.item} key={i}>
            <div className={s.icon}><Icon name={it.icon} /></div>
            <div className={s.copy}>
              <h4 className={s.title}>{it.title}</h4>
              <p className={s.desc}>{it.desc}</p>
            </div>
          </li>
        ))}
      </ul>

      {/* Eliminado el hint */}
    </section>
  );
}
