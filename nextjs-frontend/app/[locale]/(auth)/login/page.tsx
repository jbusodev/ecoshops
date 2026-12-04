import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { Metadata } from 'next';
import LoginForm from 'components/auth/LoginForm';

export const metadata: Metadata = {
  title: 'EcoShops - Login',
};

async function LoginContent() {
  return <LoginForm />;
}


export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Suspense><LoginContent /></Suspense>;
}
