import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiChevronDown, FiChevronRight } from "react-icons/fi";
import { getCategoriesWithSubcategories } from "../../services/categoryService";
import { getProductsBySubcategoryPreview } from "../../services/productService";
import "./CategoryAccordion.css";

const CategoryAccordion = ({ initialCategoryId = null }) => {
  const [categories, setCategories] = useState([]);
  const [openCategory, setOpenCategory] = useState(initialCategoryId);
  const [openSub, setOpenSub] = useState(null);
  const [preview, setPreview] = useState({}); // { subId: [ {id, slug?, name} ] }
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await getCategoriesWithSubcategories();
        setCategories(data || []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (initialCategoryId) setOpenCategory(initialCategoryId);
  }, [initialCategoryId]);

  const toggleCategory = (cid) => {
    setOpenCategory((prev) => (prev === cid ? null : cid));
    setOpenSub(null);
  };

  const toggleSub = async (sid) => {
    setOpenSub((prev) => (prev === sid ? null : sid));
    if (!preview[sid]) {
      const items = await getProductsBySubcategoryPreview(sid, 4);
      setPreview((p) => ({ ...p, [sid]: items || [] }));
    }
  };

  const goToSubcategory = (catSlugOrId, subSlugOrId) => {
    // ajusta a tu ruta de listado por subcategoría
    navigate(`/products?cat=${catSlugOrId}&sub=${subSlugOrId}`);
  };

  const goToProduct = (slugOrId) => {
    // ajusta a tu ruta de detalle
    navigate(`/producto/${slugOrId}`);
  };

  if (loading) return <div className="cat-acc-loading">Cargando...</div>;

  return (
    <div className="cat-acc">
      {categories.map((cat) => {
        const isOpen = openCategory === cat.id;
        return (
          <div key={cat.id} className="cat-acc__block">
            <button
              className={`cat-acc__cat ${isOpen ? "is-open" : ""}`}
              onClick={() => toggleCategory(cat.id)}
              aria-expanded={isOpen}
            >
              <span className="cat-acc__cat-title">{cat.name.toUpperCase()}</span>
              <span className="cat-acc__icon">{isOpen ? <FiChevronDown /> : <FiChevronRight />}</span>
            </button>

            {isOpen && (
              <div className="cat-acc__subwrap">
                {(cat.subcategories || []).map((sub) => {
                  const subOpen = openSub === sub.id;
                  return (
                    <div key={sub.id} className="cat-acc__subblock">
                      <button
                        className={`cat-acc__sub ${subOpen ? "is-open" : ""}`}
                        onClick={() => toggleSub(sub.id)}
                        aria-expanded={subOpen}
                      >
                        <span>{sub.name.toUpperCase()}</span>
                        <span className="cat-acc__sub-icon">
                          {subOpen ? <FiChevronDown /> : <FiChevronRight />}
                        </span>
                      </button>

                      {subOpen && (
                        <div className="cat-acc__list">
                          {(preview[sub.id] || []).length === 0 ? (
                            <div className="cat-acc__empty">Sin items de vista previa</div>
                          ) : (
                            <ul>
                              {preview[sub.id].map((it) => (
                                <li key={it.id}>
                                  <button
                                    className="cat-acc__item"
                                    onClick={() => goToProduct(it.slug || it.id)}
                                  >
                                    {it.name}
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                          <div className="cat-acc__seeall">
                            <button
                              className="seeall-btn"
                              onClick={() =>
                                goToSubcategory(cat.slug || cat.id, sub.slug || sub.id)
                              }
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
    </div>
  );
};

export default CategoryAccordion;
