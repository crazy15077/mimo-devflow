import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MiMo DevFlow — AI Code Review Assistant',
  description: 'Real-time code review and commit analysis powered by Xiaomi MiMo V2.5 Pro',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white antialiased">
        {children}
      </body>
    </html>
  );
}
