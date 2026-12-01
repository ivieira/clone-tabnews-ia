import "./globals.css";

export const metadata = {
  title: "Eu te amo, filha",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
