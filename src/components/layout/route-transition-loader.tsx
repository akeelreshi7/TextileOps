"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function RouteTransitionLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, setIsPending] = useState(false);

  // When the path or query parameters change, the transition has finished
  useEffect(() => {
    setIsPending(false);
  }, [pathname, searchParams]);

  // Safety timeout: auto-dismiss after 8 seconds in case navigation is cancelled or gets stuck
  useEffect(() => {
    if (!isPending) return;

    const timer = setTimeout(() => {
      setIsPending(false);
    }, 8000);

    return () => clearTimeout(timer);
  }, [isPending]);

  useEffect(() => {
    const handleAnchorClick = (event: MouseEvent) => {
      // Find the closest anchor tag
      const anchor = (event.target as HTMLElement).closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      const target = anchor.getAttribute("target");
      const download = anchor.getAttribute("download");

      // Verify if it is a valid internal link
      if (
        href &&
        href !== "#" &&
        !href.startsWith("javascript:") &&
        !href.startsWith("mailto:") &&
        !href.startsWith("tel:") &&
        !href.startsWith("#") &&
        target !== "_blank" &&
        download === null &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey
      ) {
        try {
          const currentUrl = new URL(window.location.href);
          const targetUrl = new URL(href, window.location.href);

          // Only trigger loading if we are actually navigating to a different page/path
          if (
            targetUrl.origin === currentUrl.origin &&
            (targetUrl.pathname !== currentUrl.pathname || targetUrl.search !== currentUrl.search)
          ) {
            setIsPending(true);
          }
        } catch (err) {
          // Ignore parsing errors for malformed URLs
        }
      }
    };

    // Use capture phase to intercept the click event before Next.js Router event handlers prevent default
    document.addEventListener("click", handleAnchorClick, { capture: true });
    return () => {
      document.removeEventListener("click", handleAnchorClick, { capture: true });
    };
  }, []);

  if (!isPending) return null;

  return (
    <div className="fixed top-0 left-0 right-0 h-[3px] bg-navy-950 z-[9999] overflow-hidden">
      <div 
        className="h-full bg-gradient-to-r from-brand-teal via-brand-secondary to-brand-teal animate-shimmer"
        style={{
          backgroundSize: '200% 100%',
          backgroundImage: 'linear-gradient(90deg, var(--color-brand-teal) 0%, var(--color-brand-secondary) 50%, var(--color-brand-teal) 100%)'
        }}
      />
    </div>
  );
}
