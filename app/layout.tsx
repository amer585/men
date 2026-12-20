import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_Arabic, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-plex-arabic',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'إدارتنا الشاملة | البوابة التعليمية والرعاية الصحية',
  description:
    'منصة موحّدة لإدارة البيانات الدراسية والحضور والدرجات، مع نظام الرعاية الصحية والطوارئ المدرسية (صحة لينك) وبطاقة الطوارئ QR.',
  icons: {
    icon: '/favicon.png',
    apple: '/logo.png',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f6f9' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0e17' },
  ],
};

// Prevent flash of wrong theme before React hydrates (light is the default).
const themeInitScript = `
  try {
    var t = localStorage.getItem('idaratuna_theme');
    if (t === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  } catch (e) {}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${plexArabic.variable} ${plexMono.variable} font-sans antialiased min-h-screen bg-[#f4f6f9] text-[#0c1424] selection:bg-[#0c1424] selection:text-white transition-colors duration-200 dark:bg-[#0a0e17] dark:text-[#f2f5f9] dark:selection:bg-slate-100 dark:selection:text-slate-950`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
