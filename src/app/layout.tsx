import type { Metadata, Viewport } from "next";
import { AuthProvider } from "@/context/AuthContext";
import { AssistantWidget } from "@/components/assistant/AssistantWidget";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "./globals.css";

export const metadata: Metadata = {
  title: "BarberFlow",
  description: "Control de caja y movimientos para barbería",
  appleWebApp: {
    capable: true,
    title: "BarberFlow",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#f8fafc",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="bg-slate-50 text-slate-900">
      <body className="bg-slate-50 text-slate-900 antialiased">
        <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!}>
          <AuthProvider>
            {children}
            <MobileBottomNav />
            <AssistantWidget />
          </AuthProvider>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
