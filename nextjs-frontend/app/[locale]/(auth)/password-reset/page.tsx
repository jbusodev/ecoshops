import { Metadata } from 'next';
import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import PasswordResetForm from 'components/auth/PasswordResetForm';

export const metadata: Metadata = {
  title: `EcoShops - Reset Password`,
};

export default async function PasswordResetPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Suspense><PasswordResetForm /></Suspense>;
}
