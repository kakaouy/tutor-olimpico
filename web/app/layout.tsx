import type { Metadata } from 'next';
import { Press_Start_2P, Fredoka, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const pressStart = Press_Start_2P({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-arcade',
});

const fredoka = Fredoka({
  weight: ['500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-display',
});

const jakarta = Plus_Jakarta_Sans({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'La Galaxia Matemática — Planeta Polígono (Nivel IC Uruguay)',
  description: 'Tutor Olímpico de Geometría con IA Socrática y estética Arcade',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${pressStart.variable} ${fredoka.variable} ${jakarta.variable}`}>
      <body className="min-h-screen flex flex-col selection:bg-amber-400 selection:text-slate-950">
        {children}
      </body>
    </html>
  );
}