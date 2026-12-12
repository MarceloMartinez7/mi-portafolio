import { createContext, useContext } from "react";

const BannerContext = createContext({ viewKey: null, banners: [] });

export function BannerProvider({ value, children }) {
  return <BannerContext.Provider value={value}>{children}</BannerContext.Provider>;
}

export function useBanners() {
  return useContext(BannerContext);
}