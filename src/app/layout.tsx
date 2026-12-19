import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import { AssistantWidget } from "@/components/assistant/AssistantWidget";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "./globals.css";

export const metadata: Metadata = {
  title: "BarberFlow",
  description: "Sistema de gestión de caja para barberías",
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
