import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OlivoMart | Interactive 3D Virtual Supermarket',
  description:
    'Shop inside OlivoMart, an interactive 3D virtual supermarket with first-person and third-person camera perspectives.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased select-none">{children}</body>
    </html>
  );
}
