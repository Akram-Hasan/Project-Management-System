import "../styles/globals.css";
import { Toaster } from "react-hot-toast";
import Providers from "./providers";

export const metadata = {
  title: "PMS",
  description: "Project Management System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="true"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="min-h-screen bg-secondary-50"
        suppressHydrationWarning={true}
      >
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "#ffffff",
                color: "#1e293b",
                border: "1px solid #e2e8f0",
                borderRadius: "0.75rem",
                boxShadow:
                  "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
              },
              success: {
                iconTheme: { primary: "#22c55e", secondary: "#ffffff" },
              },
              error: {
                iconTheme: { primary: "#ef4444", secondary: "#ffffff" },
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
