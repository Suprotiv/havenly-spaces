"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** Resets scroll position on client-side navigation. */
export function ScrollToTop() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, searchParams]);

  return null;
}
