export default function BottomNav({ items }) {
  return (
    <nav className="bottom-nav" aria-label="Navegación móvil">
      {items.map((item) => (
        <a href={item.href} key={item.href}>
          {item.label}
        </a>
      ))}
    </nav>
  );
}