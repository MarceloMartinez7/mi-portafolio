// src/pages/Products/components/ScrollToTopOnChange.jsx
import { useEffect } from "react";
import { useLocation } from "react-router-dom";


const ScrollToTopOnChange = ({ smooth = false }) => {
  const { pathname, search } = useLocation();
  useEffect(() => {
    const behavior = smooth ? "smooth" : "auto";
    window.scrollTo({ top: 0, behavior });
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
  }, [pathname, search, smooth]);
  return null;
};

export default ScrollToTopOnChange;
