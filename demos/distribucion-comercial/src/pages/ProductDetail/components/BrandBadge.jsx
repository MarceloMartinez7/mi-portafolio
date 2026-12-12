// src/pages/ProductDetail/components/BrandBadge.jsx
const BrandBadge = ({ brandLogos = [], brandText }) => {
  if (brandLogos.length > 0) {
    return (
      <div className="brand-logos" aria-label="Marcas">
        {brandLogos.map((logo, i) => (
          <img
            key={i}
            src={logo}
            alt={`Logo de marca ${i + 1}`}
            className="brand-logo"
            onError={(e) => (e.currentTarget.style.visibility = "hidden")}
          />
        ))}
      </div>
    );
  }
  return (
    <div className="brand-row">
      <div className="brand-chip">{(typeof brandText === "object" ? brandText?.name : brandText) || "Línea de productos"}</div>
    </div>
  );
};

export default BrandBadge;
