import "./globals.css";
export const metadata = {
  title: "Thomaz Bonato",
  description:
    "Engineer and researcher from São Paulo. Projects, experience and places I’ve lived.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta httpEquiv="Content-Security-Policy" content="frame-src 'none'" />
        {/* Hide the startup screen on repeat visits before anything is painted. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(localStorage.getItem("tb-desktop"))document.documentElement.dataset.returning=""}catch{}',
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
