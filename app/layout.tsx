import type { Metadata, Viewport } from 'next';
import { Cairo } from 'next/font/google';
import './globals.css';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-cairo',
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
    { media: '(prefers-color-scheme: light)', color: '#f7f8fa' },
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
        className={`${cairo.variable} font-sans antialiased min-h-screen bg-[#f7f8fa] text-slate-900 selection:bg-slate-900 selection:text-white transition-colors duration-200 dark:bg-[#0a0e17] dark:text-slate-50 dark:selection:bg-slate-100 dark:selection:text-slate-950`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
