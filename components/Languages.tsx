"use client";

import { type ReactNode, useEffect, useRef } from "react";

/** The language menu: opens and closes by itself, before any script runs, and a tap elsewhere closes it too. */
export function Languages({ children }: { children: ReactNode }) {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = ({ target }: PointerEvent) => {
      if (menu.current && target instanceof Node && !menu.current.contains(target)) menu.current.open = false;
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);
  return (
    <details className="languages" ref={menu}>
      {children}
    </details>
  );
}
