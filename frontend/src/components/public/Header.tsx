import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useStore, defaultSettings } from "@/services/store";
import type { Settings } from "@/types/cms";
import { BrandLogo } from "@/components/BrandLogo";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "Home" },
  { to: "/properties", label: "Properties" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const settings = useStore((s) => s.settings) ?? defaultSettings;
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = !isHome || scrolled;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        solid ? "bg-white/95 shadow-[0_1px_0_var(--border)] backdrop-blur" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex flex-col leading-none">
          <BrandLogo lightText={!solid} imgClassName={cn("h-8", !solid && "brightness-0 invert")} />
          <span
            className={cn(
              "text-[10px] uppercase tracking-[0.18em]",
              solid ? "text-muted-foreground" : "text-white/80",
            )}
          >
            {settings.title || "Real Estate Advisor"}
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {nav.map((n) => {
            const active = pathname === n.to || (n.to !== "/" && pathname.startsWith(n.to));
            return (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  "text-sm font-medium transition-colors",
                  solid
                    ? active
                      ? "text-primary"
                      : "text-foreground hover:text-primary"
                    : active
                      ? "text-white"
                      : "text-white/85 hover:text-white",
                )}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:block">
          <ContactMenu settings={settings} />
        </div>

        <button
          className={cn("md:hidden", solid ? "text-ink" : "text-white")}
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-ink text-white md:hidden">
          <div className="flex h-16 items-center justify-between px-4">
            <BrandLogo lightText imgClassName="h-8 brightness-0 invert" />
            <button onClick={() => setOpen(false)} aria-label="Close menu">
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex flex-col gap-1 px-4 pt-6">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-4 text-lg font-medium hover:bg-white/5"
              >
                {n.label}
              </Link>
            ))}
            <div className="mt-6 space-y-3 border-t border-white/10 pt-6">
              {settings.whatsapp && (
                <a
                  href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
                  className="flex items-center gap-3 rounded-lg bg-whatsapp px-4 py-3 font-medium"
                >
                  <MessageCircle className="h-5 w-5" /> WhatsApp
                </a>
              )}
              {settings.phone && (
                <a
                  href={`tel:${settings.phone}`}
                  className="flex items-center gap-3 rounded-lg bg-primary px-4 py-3 font-medium"
                >
                  <Phone className="h-5 w-5" /> Call {settings.phone}
                </a>
              )}
              {settings.telegram && (
                <a
                  href={`https://t.me/${settings.telegram.replace(/^@/, "")}`}
                  className="flex items-center gap-3 rounded-lg border border-white/20 px-4 py-3 font-medium"
                >
                  <Send className="h-5 w-5" /> Telegram
                </a>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function ContactMenu({ settings }: { settings: Settings }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="bg-primary text-primary-foreground hover:bg-primary-dark">
          Contact {settings.displayName || "Belay"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {settings.whatsapp && (
          <DropdownMenuItem asChild>
            <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`} className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-whatsapp" /> WhatsApp
            </a>
          </DropdownMenuItem>
        )}
        {settings.phone && (
          <DropdownMenuItem asChild>
            <a href={`tel:${settings.phone}`} className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" /> Call {settings.phone}
            </a>
          </DropdownMenuItem>
        )}
        {settings.telegram && (
          <DropdownMenuItem asChild>
            <a href={`https://t.me/${settings.telegram.replace(/^@/, "")}`} className="flex items-center gap-2">
              <Send className="h-4 w-4 text-telegram" /> Telegram
            </a>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
