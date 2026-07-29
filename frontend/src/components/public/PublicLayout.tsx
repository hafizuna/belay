import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { WhatsAppFloat } from "./WhatsAppFloat";

export function PublicLayout({ children, transparent }: { children: ReactNode; transparent?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className={transparent ? "flex-1" : "flex-1 pt-16"}>{children}</main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
