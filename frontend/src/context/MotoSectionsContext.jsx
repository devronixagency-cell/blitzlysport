import { createContext, useContext, useEffect } from "react";
import { useMotoSections } from "../hooks/useMotoSections";

const MotoSectionsContext = createContext(null);

export const MotoSectionsProvider = ({ children }) => {
  const value = useMotoSections();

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
    <MotoSectionsContext.Provider value={value}>
      {children}
    </MotoSectionsContext.Provider>
  );
};

export const useMotoSectionData = (type) => {
  const ctx = useContext(MotoSectionsContext);
  if (!ctx) return null;
  return ctx.getSectionByType(type);
};
