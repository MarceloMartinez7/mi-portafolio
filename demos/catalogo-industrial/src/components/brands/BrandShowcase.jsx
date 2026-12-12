import "./BrandShowcase.css";

export default function BrandShowcase({ brand }) {
  const name = brand?.name ?? "Marca";

  const description =
    brand?.description?.trim() ||
    "Marca especializada en soluciones para el sector agroindustrial, reconocida por su calidad, respaldo y desempeño.";

  const logoUrl = brand?.logo_url || "";
  const coverUrl = brand?.cover_url || brand?.image_url || "";

  return (
    <article className="brand-showcase">
      <section className="brand-showcase__cover">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={`Imagen de referencia de ${name}`}
            className="brand-showcase__cover-img"
          />
        ) : (
          <div className="brand-showcase__cover-fallback">
            <span>{name}</span>
          </div>
        )}
      </section>

      <section className="brand-showcase__logo-area">
        <div className="brand-showcase__logo-box">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={`Logo de ${name}`}
              className="brand-showcase__logo"
            />
          ) : (
            <span className="brand-showcase__logo-letter">
              {name.charAt(0)}
            </span>
          )}
        </div>
      </section>

      <section className="brand-showcase__content">
        <span className="brand-showcase__eyebrow">Marca</span>

        <h2 className="brand-showcase__title">{name}</h2>

        <p className="brand-showcase__description">{description}</p>
      </section>
    </article>
  );
}