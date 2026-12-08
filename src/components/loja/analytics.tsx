"use client";

import Script from "next/script";
import { useCookieChoice } from "@/lib/cookie-consent";

/** GA4 e Meta Pixel só entram na página depois do aceite (RN-09-002, TO-14). */
export function Analytics({ ga4Id, pixelId }: { ga4Id?: string; pixelId?: string }) {
  const { choice } = useCookieChoice();
  const ga = choice?.analytics && ga4Id && /^G-[A-Z0-9]+$/.test(ga4Id);
  const pixel = choice?.marketing && pixelId && /^\d+$/.test(pixelId);
  return (
    <>
      {ga && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
            strategy="afterInteractive"
            data-testid="ga4"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {pixel && (
        <Script id="meta-pixel" strategy="afterInteractive" data-testid="meta-pixel">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
