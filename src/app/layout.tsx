import '../styles/globals.css';
import type { Metadata } from 'next';
import { StoreInitializer } from '@/store/useAppStore';

export const metadata: Metadata = {
  title: 'DentFile',
  description: 'Dental clinical records system',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StoreInitializer />
        {children}
      </body>
    </html>
  );
}
