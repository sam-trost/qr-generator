import "./globals.css";

export const metadata = {
  title: "QR Code Generator",
  description: "Generate QR codes with a custom image in the center.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
