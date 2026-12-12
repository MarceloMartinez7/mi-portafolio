export default function AppHeader() {
  return (
    <header className="app-header">
      <div className="app-header__brand">
        <span className="app-header__logo">CF</span>
        <div>
          <strong>Control Financiero</strong>
          <small>PWA personal</small>
        </div>
      </div>

      <div className="app-header__status">
        <span />
        Datos locales
      </div>
    </header>
  );
}