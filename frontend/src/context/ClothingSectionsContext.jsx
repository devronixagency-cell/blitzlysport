import { createContext, useContext, useEffect } from "react";
import { useClothingSections } from "../hooks/useClothingSections";

const ClothingSectionsContext = createContext(null);

export const ClothingSectionsProvider = ({ children }) => {
  const value = useClothingSections();

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        value.refetch();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [value.refetch]);

  return (
    <ClothingSectionsContext.Provider value={value}>
      {children}
    </ClothingSectionsContext.Provider>
  );
};

export const useClothingSectionData = (type) => {
  const ctx = useContext(ClothingSectionsContext);
  if (!ctx) return null;
  return ctx.getSectionByType(type);
};
