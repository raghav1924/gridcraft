import "./globals.css";

export const metadata = {
  title: "GridCraft — CSS Bento, Subgrid & @container Visual Architect",
  description:
    "Design responsive 12-column Bento Grids, test @container query thresholds live, lock tracks with CSS Subgrid, and export Tailwind v4 & React JSX.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
