import { ReactNode } from 'react';
import '@/globals.css';

type Props = {
  children: ReactNode;
};

// The <html> element is rendered by `app/[locale]/layout.tsx` (and by the root page / not-found
// page), so this root layout only passes its children through.
export default function RootLayout({ children }: Props) {
  return children;
}
