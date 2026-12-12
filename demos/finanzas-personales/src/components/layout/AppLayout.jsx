import AppHeader from "./AppHeader.jsx";
import BottomNav from "./BottomNav.jsx";
import "./AppLayout.css";

const navItems = [
  { href: "#inicio", label: "Inicio" },
  { href: "#movimientos", label: "Movimientos" },
  { href: "#metas", label: "Metas" },
  { href: "#reportes", label: "Reportes" },
  { href: "#exportar", label: "Exportar" },
];

export default function AppLayout({ children }) {
  return (
    <div className="app-shell">
      <AppHeader />

      <div className="app-layout">
        <aside className="app-rail">
          <div className="app-rail__brand">
            <span>CF</span>
            <div>
              <strong>Mis Gastos</strong>
              <small>Control financiero</small>
            </div>
          </div>

          <nav className="app-rail__nav" aria-label="Navegación principal">
            {navItems.map((item) => (
              <a href={item.href} key={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="app-rail__note">
            <strong>Modo local</strong>
            <span>Los datos se guardan en este navegador.</span>
          </div>
        </aside>

        <section className="app-content">{children}</section>
      </div>

      <BottomNav items={navItems} />
    </div>
  );
}
