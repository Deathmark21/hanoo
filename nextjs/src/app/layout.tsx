import type { Metadata, Viewport } from 'next';
import { Cairo } from 'next/font/google';
import './globals.css';

const cairo = Cairo({ subsets: ['latin'], weight: ['400', '500', '600', '700'] });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'HanoutTN - Marketplace local Gafsa',
  description:
    'Achetez et vendez en Tunisie avec un focus local sur Moulares et Redeyef. Rapide, simple, et proche de vous.',
  keywords: ['tunisie', 'gafsa', 'moulares', 'redeyef', 'marketplace', 'hanout'],
  authors: [{ name: 'HanoutTN' }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={cairo.className}>{children}</body>
    </html>
  );
}
