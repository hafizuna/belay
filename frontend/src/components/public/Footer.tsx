import { Link } from "react-router-dom";
import { Facebook, Instagram, Linkedin, Send, MapPin, Phone, Mail } from "lucide-react";
import { useStore, defaultSettings } from "@/services/store";
import { BrandLogo } from "@/components/BrandLogo";

export function Footer() {
  const settings = useStore((s) => s.settings) ?? defaultSettings;

  const socials = [
    { Icon: Facebook, href: settings.facebook, label: "Facebook" },
    { Icon: Instagram, href: settings.instagram, label: "Instagram" },
    { Icon: Linkedin, href: settings.linkedin, label: "LinkedIn" },
    {
      Icon: Send,
      href: settings.telegram ? `https://t.me/${settings.telegram.replace(/^@/, "")}` : "",
      label: "Telegram",
    },
  ].filter((s) => s.href);

  return (
    <footer className="bg-ink text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <BrandLogo lightText imgClassName="h-9 brightness-0 invert" />
          <p className="mt-3 text-sm leading-relaxed">
            Boutique real estate advisory in Addis Ababa. Verified listings, honest guidance, end-to-end support.
          </p>
          {socials.length > 0 && (
            <div className="mt-5 flex gap-4">
              {socials.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-white/15 p-2 transition hover:border-primary hover:text-primary"
                  aria-label={label}
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          )}
        </div>

        <FooterCol title="Quick Links">
          <FooterLink to="/">Home</FooterLink>
          <FooterLink to="/properties">Properties</FooterLink>
          <FooterLink to="/about">About</FooterLink>
          <FooterLink to="/contact">Contact</FooterLink>
        </FooterCol>

        <FooterCol title="Property Types">
          <FooterLink to="/properties?type=apartment">Apartments</FooterLink>
          <FooterLink to="/properties?type=condominium">Condominiums</FooterLink>
          <FooterLink to="/properties?type=studio">Studios</FooterLink>
          <FooterLink to="/properties?type=villa">Villas</FooterLink>
          <FooterLink to="/properties?type=duplex">Duplex / Townhouse</FooterLink>
          <FooterLink to="/properties?type=office">Offices</FooterLink>
          <FooterLink to="/properties?type=shop">Shops</FooterLink>
          <FooterLink to="/properties?type=commercial">Commercial</FooterLink>
          <FooterLink to="/properties?type=warehouse">Warehouses</FooterLink>
          <FooterLink to="/properties?type=land">Land</FooterLink>
        </FooterCol>

        <FooterCol title="Contact">
          {settings.phone && (
            <li className="flex items-start gap-2 text-sm">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <a href={`tel:${settings.phone}`} className="hover:text-white">
                {settings.phone}
              </a>
            </li>
          )}
          {settings.email && (
            <li className="flex items-start gap-2 text-sm">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <a href={`mailto:${settings.email}`} className="hover:text-white">
                {settings.email}
              </a>
            </li>
          )}
          <li className="flex items-start gap-2 text-sm">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>{settings.areasServed || "Serving Addis Ababa & surrounding areas"}</span>
          </li>
        </FooterCol>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-white/60 sm:flex-row sm:px-6 lg:px-8">
          <span>
            © {new Date().getFullYear()} {settings.displayName ? `${settings.displayName} Homes` : "Belay Homes"}. All
            rights reserved.
          </span>
          <span>Built with care in Addis Ababa.</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">{title}</h4>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link to={to} className="text-sm transition-colors hover:text-primary">
        {children}
      </Link>
    </li>
  );
}
