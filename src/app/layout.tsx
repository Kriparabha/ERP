import type { Metadata } from "next";
import "./globals.css";
import StudentBot from "@/components/StudentBot";

export const metadata: Metadata = {
  title: "Student Portal & Management System",
  description: "Secure Admin & Student portal for managing and viewing academic profiles.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  if (!theme) {
                    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                  document.documentElement.setAttribute('data-theme', theme);
                } catch (e) {}
              })()
            `,
          }}
        />
      </head>
      <body>
        {children}
        <StudentBot />
      </body>
    </html>
  );
}
