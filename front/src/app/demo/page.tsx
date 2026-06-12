import type { Metadata } from "next";
import Script from "next/script";

export const metadata: Metadata = {
  title: "Démo widget Edilaix",
  description: "Page de démonstration du widget assistant sur edilaix.com",
};

export default function DemoEdilaixPage() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:8454";

  return (
    <>
      <iframe
        src="https://www.edilaix.com/"
        title="Edilaix"
        style={{
          border: 0,
          height: "100dvh",
          inset: 0,
          position: "fixed",
          width: "100vw",
        }}
      />
      <Script
        src={`${appUrl}/copilot-widget-loader.js`}
        strategy="afterInteractive"
        data-widget-url={`${appUrl}/chatbot`}
        data-bottom="24px"
        data-right="24px"
      />
    </>
  );
}
