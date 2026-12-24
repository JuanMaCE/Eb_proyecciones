import type { Metadata } from 'next';
import { Urbanist } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

// Se descarga al compilar; en uso no necesita internet.
const urbanist = Urbanist({ subsets: ['latin'], variable: '--font-urbanist' });

export const metadata: Metadata = { title: 'EB Proyecciones' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={urbanist.variable}>
      <body>{children}</body>
    </html>
  );
}
