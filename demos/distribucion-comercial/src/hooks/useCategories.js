import { useState, useEffect } from 'react';
import { getCategories, getCategoryById } from '../services/categoryService';

export const useCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const categoriesData = await getCategories();
        setCategories(categoriesData);
        setError(null);
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const getCategory = async (id) => {
    try {
      return await getCategoryById(id);
    } catch (err) {
      console.error('Error fetching category:', err);
      throw err;
    }
  };

  return { categories, loading, error, getCategory };
};