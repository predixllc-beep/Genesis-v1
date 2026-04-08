import type {Metadata} from 'next';
import './globals.css'; // Global styles
import { LanguageProvider } from '@/providers/LanguageProvider';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { SocketProvider } from '@/providers/SocketProvider';

export const metadata: Metadata = {
  title: 'Predix',
  description: 'Prediction Market',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <ThemeProvider>
          <LanguageProvider>
            <SocketProvider>
              {children}
            </SocketProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
