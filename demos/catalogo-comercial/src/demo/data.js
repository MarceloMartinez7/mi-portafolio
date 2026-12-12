const base = import.meta.env.BASE_URL;
const asset = (name) => `${base}demo-assets/${name}`;
const categoryNames = ["Herramientas", "Construcción", "Electricidad", "Jardinería"];
export const categories = categoryNames.map((name, i) => ({ id: `cat-${i+1}`, name, slug: `categoria-${i+1}`, parent_id: null, sort_order: i, is_active: true, description: `Selección de ${name.toLowerCase()} para explorar el catálogo.`, image_url: asset(`category-${i+1}.svg`) }));
export const brands = ['Línea profesional', 'Línea esencial', 'Línea técnica'].map((name,i)=>({id:`line-${i+1}`, name,slug:`linea-${i+1}`,is_active:true,sort_order:i,logo_url:asset(`line-${i+1}.svg`),cover_url:asset('banner.svg'),description:'Familia de productos ficticia creada para esta demostración.'}));
const names = ["Martillo de trabajo", "Taladro compacto", "Juego de llaves", "Caja de herramientas", "Cinta métrica", "Sierra manual", "Guantes de protección", "Lámpara portátil", "Kit de brocas", "Nivel de precisión", "Juego de destornilladores", "Carretilla de obra", "Manguera reforzada", "Alicate universal", "Escalera plegable", "Llave ajustable"];
export const products = names.map((name, i) => {
  const category = categories[i % categories.length]; const brand = brands[i % brands.length];
  const id = `00000000-0000-4000-8000-${String(i+1).padStart(12,'0')}`;
  const image_url = asset(`product-${i+1}.svg`);
  const images = [{id:`image-${i+1}`,product_id:id,url:image_url,public_url:image_url,alt:name,is_main:true,sort_order:0}];
  return {id, name,slug:`producto-${i+1}`,sku:`DEMO-${String(i+1).padStart(3,'0')}`,description:`${name}. Producto de ejemplo para demostrar la consulta de información, búsqueda y filtros del catálogo.`,price:Math.round(180+i*137.5),stock:12+i,is_active:true,is_featured:i<9,created_at:'2026-01-01T12:00:00Z',category_id:category.id,brand_id:brand.id,category,brand,image_url,images,product_images:images,technical_sheet_url:'',youtube_url:'',technical_specs:[{label:'Uso',value:category.name},{label:'Modelo',value:`Serie ${i+1}`},{label:'Disponibilidad',value:'Existencia de demostración'}]};
});
export const promotions = ['home','promotions','brands'].flatMap((view_key,viewIndex) => [0,1].map((n)=>({id:`promotion-${viewIndex}-${n}`,title:n?'Selección de temporada':'Equipá tu próximo proyecto',description:'Oferta de ejemplo para explorar productos seleccionados.',slug:`oferta-${n+1}`,is_active:true,view_key,sort_order:n,promo_type:'percentage',value:15,discount_label:'15% de ejemplo',banner_url:asset('banner.svg'),image_url:asset(`product-${n+1}.svg`),starts_at:null,ends_at:null,created_at:'2026-01-01T12:00:00Z',product_id:products[n].slug,promotion_items:products.slice(n*3,n*3+3).map((product,i)=>({id:`pi-${viewIndex}-${n}-${i}`,product,product_id:product.id,discount_percent:15,promo_price:Math.round(product.price*.85),sort_order:i}))})));
export const banners = ['home','products','promotions','catalogs','brands'].flatMap((view_key,v)=>['hero','top','middle','bottom'].map((slot_key,i)=>({id:`banner-${v}-${i}`,view_key,slot_key,title:'Soluciones para cada proyecto',alt_text:'Catálogo de demostración',image_url:asset('banner.svg'),href:'',link_url:'',is_active:true,starts_at:null,ends_at:null,sort_order:i,position:i})));
export const catalogs = [{id:'catalog-1',title:'Selección de productos',file_url:asset('catalogo.csv'),is_active:true,created_at:'2026-01-01T12:00:00Z'}];
export const tables = {products,categories,brands,banners,catalogs,promotions,product_images:products.flatMap(p=>p.images),promotion_items:promotions.flatMap(p=>p.promotion_items),profiles:[]};

tables.promotions = promotions.filter(item=>item.view_key==='promotions');
