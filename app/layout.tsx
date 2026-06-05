export const metadata = {
    title: 'Iwate Club Crawlers',
    description: 'A Japanese website about club and nightlife culture in Iwate prefecture',
};

export default function RootLayout({ children }) {
    return (
          <html lang="ja">
                <head>
                        <meta name="google-site-verification" content="0005BMfhmzlae7NWcdlWqz-K0ZY6C0MCSaZ" />
                </head>head>
                <body>
                  {children}
                </body>body>
          </html>html>
        );
}</html>
