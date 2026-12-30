import { useSyncExternalStore } from "react";

const MOBILE_MEDIA_QUERY = "(width < 80rem)";

let mediaQueryList: MediaQueryList | null = null;

function getMediaQueryList() {
  if (typeof window === "undefined") return null;
  mediaQueryList ??= window.matchMedia(MOBILE_MEDIA_QUERY);
  return mediaQueryList;
}

function subscribe(callback: () => void) {
  const mql = getMediaQueryList();
  if (!mql) return () => {};
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getSnapshot() {
  return getMediaQueryList()?.matches ?? false;
}

export function useMobile() {
  const isMobile = useSyncExternalStore(subscribe, getSnapshot, () => false);
  return { isMobile };
}
