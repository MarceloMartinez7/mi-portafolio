import {categories} from '../demo/data';
export const getCategoriesWithSubcategories=async()=>categories;
export const getMainCategories=async()=>categories;
export const getAllCategories=async()=>categories.flatMap(c=>[c,...c.subcategories]);
