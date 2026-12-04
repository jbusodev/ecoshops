import localFont from 'next/font/local';
import { getMessages, setRequestLocale } from 'next-intl/server';

import '@/globals.css';
import Providers from './providers';
import Menu from '../../components/shared/layout/Menu';
import Footer from '../../components/shared/layout/Footer';
import AddShopButton from '../../components/shared/AddShopButton';
import { ViewToggle } from '../../components/shops/ViewToggle';
import EcoShopsLogo from '../../components/shared/layout/EcoShopsLogo';
import { notFound } from 'next/navigation';
import { routing } from 'i18n/routing';
import React, { Suspense } from 'react';
import DemoBanner from '@/shared/layout/DemoBanner';

const geistSans = localFont({
  src: '../fonts/GeistVF.woff',
  variable: '--font-geist-sans',
  weight: '100 900',
});
const geistMono = localFont({
  src: '../fonts/GeistMonoVF.woff',
  variable: '--font-geist-mono',
  weight: '100 900',
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata = {
  title: 'EcoShops',
  description: 'Find local producers, farm shops and self-service stands near you.',
};

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  // Ensure that the incoming `locale` is valid
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }
  // Enables static rendering for next-intl
  setRequestLocale(locale);

  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <Providers shops={[]} locale={locale} messages={messages}>
          <div className={`flex flex-col h-screen`}>
            <DemoBanner />
            <header className="header bg-green-50 dark:bg-green-800 shadow flex justify-between items-center relative">
              <div className='flex-grow'><ViewToggle /></div>
              <div className=" max-w-7xl py-2 px-2 sm:px-6 lg:px-8">
                <EcoShopsLogo />
              </div>
              <div className="flex items-center justify-end flex-1">
                {/* components reading the URL query need a Suspense boundary to be pre-rendered */}
                <Suspense fallback={null}>
                  <AddShopButton className="z-10 fixed md:static left-1/2 -translate-x-1/2 md:translate-x-0 md:left-0 bottom-3 md:bottom-0" />
                  <Menu />
                </Suspense>
              </div>
            </header>
            <main className="flex flex-1 overflow-hidden relative">{children}</main>
          </div>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
