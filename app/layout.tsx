import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

/* Both fonts are free (SIL Open Font License) and live in this project, so the page never waits for another server. */
const display = localFont({ src: '../assets/fonts/unbounded.woff2', weight: '200 900', display: 'swap', variable: '--font-display' });
const text = localFont({ src: '../assets/fonts/golos-text.woff2', weight: '400 900', display: 'swap', variable: '--font-text' });

const site = process.env.NEXT_PUBLIC_SITE_URL;          // the final address, for the picture shown when the link is shared
const description = 'Zeki is a software engineer in Addis Ababa who builds apps and websites.';
export const metadata: Metadata = {
  ...(site ? { metadataBase: new URL(site) } : {}),
  title: 'Zeki', description, openGraph: { title: 'Zeki', description, type: 'website' }, twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false, email: false, address: false },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#1746d1' };

/* The page arrives as a plain, readable page (class "calm", and "bare" while no script has drawn him). This line turns the film on before the first paint.
   If a script fails or never arrives, the plain page comes back at once instead of a loading screen that never ends. */
const boot = `(function(d,w){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var h=d.documentElement.classList,b=d.body.classList;h.remove('calm','bare');b.add('loading');function plain(){if(!w.__film){h.add('calm','bare');b.remove('loading')}}w.addEventListener('error',function(e){if(e.target&&e.target.tagName==='SCRIPT')plain()},true);setTimeout(plain,15000)})(document,window)`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} calm bare`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        {children}
      </body>
    </html>
  );
}
