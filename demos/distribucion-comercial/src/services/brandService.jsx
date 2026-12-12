import {brands} from '../demo/data';
export const getBrands=async()=>brands;export const getBrandById=async(id)=>brands.find(b=>b.id===id)||null;
