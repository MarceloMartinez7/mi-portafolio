import HeroIntro from "../../../components/HeroIntro/HeroIntro";
import ValuePills from "../../../components/ValuePills/ValuePills";
import SectionDivider from "../../../components/SectionDivider/SectionDivider";
import CategoryCard from "../../../components/CategoryCard/CategoryCard";

const CategoriesView = ({ categories = [], onSelectCategory }) => {
  return (
    <>
      <HeroIntro />
      <ValuePills />
      <SectionDivider subtitle="Explora" title="Nuestros Productos" />
      <div className="categories-grid">
        {categories.map((category, idx) => (
          <CategoryCard
            key={category.id}
            category={category}
            index={idx}
            onClick={() => onSelectCategory(category)}
          />
        ))}
      </div>
    </>
  );
};

export default CategoriesView;
