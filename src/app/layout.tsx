import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import { AssistantWidget } from "@/components/assistant/AssistantWidget";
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
    <html lang="es">
      <body>
        <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!}>
          <AuthProvider>
            {children}
            <AssistantWidget />
          </AuthProvider>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}