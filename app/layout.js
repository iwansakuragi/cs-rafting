import "./globals.css";
export const metadata = { title: "MizzSales Rafting", robots: { index: false, follow: false } };
export default function RootLayout({ children }) {
  return (<html lang="id"><head><meta name="viewport" content="width=device-width, initial-scale=1" /></head><body className="font-sans text-[15px]">{children}</body></html>);
}
