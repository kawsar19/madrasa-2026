import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import PWAInstallPrompt from '@/components/PWAInstallPrompt';
import PWAStatus from '@/components/PWAStatus';

export const metadata: Metadata = {
  title: 'Madrasa Management System',
  description: 'Complete management system for madrasas - students, teachers, attendance, exams and more',
  manifest: '/manifest.json',
  themeColor: '#3b82f6',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'MadrasaMS',
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: 'website',
    siteName: 'Madrasa Management System',
    title: 'Madrasa Management System',
    description: 'Complete management system for madrasas',
  },
  icons: {
    icon: '/icons/icon-192x192.svg',
    shortcut: '/icons/icon-192x192.svg',
    apple: '/icons/icon-192x192.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn">
      <body>
        <AuthProvider>
          {children}
          <PWAInstallPrompt />
          <PWAStatus />
        </AuthProvider>
      </body>
    </html>
  );
}
