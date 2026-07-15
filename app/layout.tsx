import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
    title: 'Iwate Club Crawlers',
    description: 'A Japanese website about club and nightlife culture in Iwate prefecture',
    verification: {
        google: '0005BMfhmzlae7NWcdlWqz-K0ZY6C0MCSaZ',
    },
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="ja">
            <body>
                {children}
            </body>
        </html>
    );
}
