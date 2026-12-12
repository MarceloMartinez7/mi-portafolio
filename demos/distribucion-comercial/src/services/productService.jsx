import {products} from '../demo/data';
export const normalizeSKU=(value='')=>String(value).toUpperCase().replace(/[^A-Z0-9]/g,'');
export const getProducts=async()=>products;
export const getProductById=async(id)=>products.find(p=>p.id===id||p.slug===id)||null;
export const getProductsBySubcategory=async(id)=>products.filter(p=>p.subcategoryId===id);
export const getProductsBySubcategoryPreview=async(id,count=4)=>(await getProductsBySubcategory(id)).slice(0,count);
export const getProductsByBrand=async({brandId})=>products.filter(p=>p.brandId===brandId);
export const getRelatedProducts=async({product,limit=8})=>products.filter(p=>p.id!==product.id&&p.categoryId===product.categoryId).slice(0,limit);
export const findBySkuExact=async(value)=>products.filter(p=>p.skuNorm===normalizeSKU(value));
export const findBySkuPrefix=async(value,{max=6}={})=>products.filter(p=>p.skuNorm.startsWith(normalizeSKU(value))).slice(0,max);

export const fetchProductsBySubcategory=getProductsBySubcategory;export const listProductsBySubcategory=getProductsBySubcategory;
