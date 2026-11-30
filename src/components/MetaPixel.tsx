"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";

export const META_PIXEL_ID = "4696800053975802";

// Only load on the production site (Amplify, `main`), so local dev and
// staging (Vercel, `develop`) don't send fake PageViews/Leads to Meta.
// NEXT_PUBLIC_VERCEL_ENV is set automatically on every Vercel deploy.
const PIXEL_ENABLED =
  process.env.NODE_ENV === "production" &&
  process.env.NEXT_PUBLIC_ENV !== "staging" &&
  !process.env.NEXT_PUBLIC_VERCEL_ENV;

type Fbq = (...args: unknown[]) => void;

/** Safe wrapper around window.fbq — no-op if the pixel hasn't loaded (e.g. blocked). */
export function fbq(...args: unknown[]) {
  if (typeof window === "undefined") return;
  const f = (window as unknown as { fbq?: Fbq }).fbq;
  if (typeof f === "function") f(...args);
}

/**
 * Meta Pixel base code. The inline snippet fires the initial PageView;
 * this component fires PageView again on client-side route changes,
 * which the plain snippet can't see in a Next.js app.
 */
export default function MetaPixel() {
  const pathname = usePathname();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    fbq("track", "PageView");
  }, [pathname]);

  if (!PIXEL_ENABLED) return null;

  return (
    <>
      <Script
        id="meta-pixel"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window,document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${META_PIXEL_ID}');
            fbq('track', 'PageView');
          `,
        }}
      />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          alt=""
          src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
        />
      </noscript>
    </>
  );
}
