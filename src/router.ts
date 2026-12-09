import { createContext, useCallback, useEffect, useState } from "react";

const current = () => window.location.pathname + window.location.search;
const depth = (): number => window.history.state?.depth ?? 0;

let homeDepth: number | undefined;

export const cameFromApp = () => window.history.state?.inApp === true;

export const markHome = () => {
  homeDepth = depth();
};

export function useRoute() {
  const [path, setPath] = useState(current);

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    const onPop = () => setPath(current());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = useCallback((to: string, options: { replace?: boolean } = {}) => {
    if (options.replace) window.history.replaceState(window.history.state, "", to);
    else window.history.pushState({ inApp: true, depth: depth() + 1 }, "", to);
    window.scrollTo(0, 0);
    setPath(to);
  }, []);

  return { path, navigate };
}

export type Navigate = ReturnType<typeof useRoute>["navigate"];

// Set only once the reader has a profile.
export const HomeLink = createContext<(() => void) | undefined>(undefined);

export function goHome(navigate: Navigate) {
  if (homeDepth !== undefined && homeDepth < depth()) window.history.go(homeDepth - depth());
  else navigate("/", { replace: true });
}
