import { useSyncExternalStore } from "react";

const HREFS = { "/": "/", "/admin": "#thumbnails", "/admin/settings": "#settings" };

const subscribe = (notify) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};

// The admin has two screens, so the part after # is all the routing it needs.
export const useScreen = () =>
  useSyncExternalStore(subscribe, () =>
    window.location.hash === "#settings" ? "/admin/settings" : "/admin"
  );

export function Link({ to, className, activeProps, activeOptions: _activeOptions, children }) {
  const active = useScreen() === to;
  return (
    <a
      href={HREFS[to]}
      className={active && activeProps ? activeProps.className : className}
      aria-current={active && activeProps ? "page" : undefined}
    >
      {children}
    </a>
  );
}
