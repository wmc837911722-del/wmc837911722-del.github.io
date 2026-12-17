import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./portfolio.css";
import "./field-notes.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const scrollBootScript = `(function(){try{var reset=function(){if(location.hash){return;}history.scrollRestoration='manual';var root=document.documentElement;var behavior=root.style.scrollBehavior;root.style.scrollBehavior='auto';try{scrollTo(0,0);}finally{root.style.scrollBehavior=behavior;}};reset();addEventListener('pageshow',function(){reset();if(!location.hash){history.scrollRestoration='auto';}});}catch(e){}})();`;
const themeBootScript = `(function(){try{var key='fengyu:theme:v1';var saved=localStorage.getItem(key);var theme=saved==='light'||saved==='dark'?saved:(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;}catch(e){document.documentElement.dataset.theme='dark';}})();`;

export default function RootDocument({
  children,
  lang,
}: Readonly<{
  children: React.ReactNode;
  lang: "zh-CN" | "en";
}>) {
  return (
    <html
      lang={lang}
      data-theme="dark"
      data-motion="pending"
      suppressHydrationWarning
    >
      <head>
        <meta name="format-detection" content="telephone=no" />
        <meta name="msvalidate.01" content="2ABD6FF780C81CC0672EA3C010EE51FA" />
        <meta name="theme-color" content="#080b12" />
        <script dangerouslySetInnerHTML={{ __html: scrollBootScript }} />
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
