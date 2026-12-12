// src/pages/Products/components/Accordion.jsx
import { FiChevronRight, FiChevronDown } from "react-icons/fi";

const Accordion = ({
  categories = [],
  previews = {},
  loadingSub = false,
  openCat,
  openSub,
  toggleCat,
  toggleSub,
  goToProduct,
  onSelectSubcategory,
}) => {
  return (
    <div className="subcat-accordion cat-accordion">
      {categories.map((cat) => {
        const catOpen = openCat === cat.id;

        return (
          <div key={cat.id} className="cat-acc-block">
            <button
              type="button"
              className="acc-pill"
              onClick={() => toggleCat(cat)}
              aria-expanded={catOpen}
            >
              <span className="acc-title">{cat.name.toUpperCase()}</span>
              <span className="acc-arrow">
                {catOpen ? <FiChevronDown /> : <FiChevronRight />}
              </span>
            </button>

            {catOpen && (
              <div className="acc-subwrap">
                {(cat.subcategories || []).map((sub) => {
                  const isOpen = openSub === sub.id;
                  const items = previews[sub.id] || [];

                  return (
                    <div key={sub.id} className="acc-block">
                      <button
                        type="button"
                        className="sub-pill"
                        onClick={() => toggleSub(sub)}
                        aria-expanded={isOpen}
                      >
                        <span className="sub-title">{sub.name.toUpperCase()}</span>
                        <span className="sub-arrow">
                          {isOpen ? <FiChevronDown /> : <FiChevronRight />}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="acc-panel">
                          {loadingSub && !previews[sub.id] ? (
                            <div className="acc-empty">Cargando…</div>
                          ) : items.length === 0 ? (
                            <div className="acc-empty">Sin items de vista previa</div>
                          ) : (
                            <ul className="acc-list acc-list--simple">
                              {items.map((p) => (
                                <li key={p.id}>
                                  <button
                                    type="button"
                                    className="acc-link-simple"
                                    onClick={() => goToProduct(p)}
                                    title={`Ver ${p.name}`}
                                  >
                                    <span className="acc-link-text">{p.name}</span>
                                    <FiChevronRight className="acc-link-chevron" />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}

                          <div className="acc-seeall">
                            <button
                              type="button"
                              className="seeall-btn"
                              onClick={() => onSelectSubcategory(sub)}
                            >
                              Ver todo
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {/* FIX local de alcance: garantiza que las pastillas ocupen TODO el ancho
         y que no haya márgenes laterales que “recorten” los botones */}
      <style>{`
        .products-page .subcat-accordion{
          padding-left: 0;
          padding-right: 0;
        }
        .products-page .subcat-accordion .cat-acc-block{
          margin-left: 0;
          margin-right: 0;
        }
        .products-page .subcat-accordion .acc-subwrap{
          margin-left: 0;
          margin-right: 0;
        }
        .products-page .subcat-accordion .acc-pill,
        .products-page .subcat-accordion .sub-pill{
          width: 100%;
          box-sizing: border-box;
        }
      `}</style>
    </div>
  );
};

export default Accordion;
