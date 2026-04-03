import './globals.css';
import AppShell from '@/components/AppShell';

export const metadata = {
  title: 'FinTrack — Personal Finance Dashboard',
  description: 'Track income, expenses, and spending patterns.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {/* AppShell is a Client Component that owns dark-mode class on <html> */}
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
