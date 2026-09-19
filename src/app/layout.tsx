import type { Metadata } from 'next';
import { IBM_Plex_Mono, Inter } from 'next/font/google';
import './globals.css';

import { Providers } from '@/components/provider';

const plexMono = IBM_Plex_Mono({
  variable: '--font-plex-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Volid — Browser Code Editor and Workspace',
  description: 'In-browser code editor with Monaco, WebContainer execution, real-time Convex sync, and inline AI completion.',
  other: {
    'page-type': 'software',
    'site-kind': 'software',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-type="software" data-radius="soft" suppressHydrationWarning>
      <body className={`${plexMono.variable} ${inter.variable} antialiased`}
      >

        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
