import './globals.css';
import type { Metadata } from 'next';
import { ThemeProvider } from '../providers/ThemeProvider';
import { AuthProvider } from '../providers/AuthProvider';

export const metadata: Metadata = {
  title: 'VidStream — Modern video platform',
  description: 'Stream, upload, and enjoy premium video content with a YouTube-like experience.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
