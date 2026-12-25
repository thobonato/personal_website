import "./globals.css";
export const metadata = {
  title: "Thomaz Bonato",
  description:
    "Engineer and researcher from São Paulo. Projects, experience and places I’ve lived.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta
          httpEquiv="Content-Security-Policy"
          content="frame-src https://www.shine.vc https://root.vc https://www.marshall.usc.edu https://useforgeui.vercel.app"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
