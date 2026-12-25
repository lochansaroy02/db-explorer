import "./globals.css";

export const metadata = {
  title: { default: "PG Explorer", template: "%s · PG Explorer" },
  description: "Browse PostgreSQL databases, tables, and rows.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
