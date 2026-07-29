import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Home, Plus, Settings, LogOut, ExternalLink, Menu, X, FileText, Users } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useStore } from "@/services/store";
import { logout } from "@/services/authService";
import { BrandLogo } from "@/components/BrandLogo";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const nav = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/properties", label: "Properties", icon: Home },
  { to: "/admin/properties/new", label: "Add New Property", icon: Plus },
  { to: "/admin/leads", label: "Leads", icon: Users },
  { to: "/admin/content", label: "Page Content", icon: FileText },
  { to: "/admin/settings", label: "Settings", icon: Settings },
] as const;

export function AdminShell({ children, title }: { children: ReactNode; title?: string }) {
  const { pathname } = useLocation();
  const session = useStore((s) => s.session);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await logout();
    toast.success("Signed out");
    navigate("/admin/login");
  }

  return (
    <div className="flex min-h-screen bg-muted/40">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform lg:static lg:flex lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          "flex",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
          <Link to="/admin/dashboard" className="flex items-center gap-2">
            <BrandLogo lightText imgClassName="h-7 brightness-0 invert" />
            <span className="text-xs font-medium uppercase tracking-wider text-white/60">Admin</span>
          </Link>
          <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {nav.map((n) => {
            const active = pathname === n.to || (n.to !== "/admin/properties" && pathname.startsWith(n.to));
            const activeExact = n.to === "/admin/properties"
              ? pathname === n.to || (pathname.startsWith("/admin/properties") && !pathname.includes("/new"))
              : active;
            return (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  activeExact
                    ? "bg-primary text-primary-foreground"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-white",
                )}
              >
                <n.icon className="h-4 w-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-sidebar-border p-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-white"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            {title && <h1 className="font-serif text-xl font-semibold text-ink">{title}</h1>}
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="hidden items-center gap-1.5 text-sm text-muted-foreground hover:text-primary sm:inline-flex"
            >
              <ExternalLink className="h-4 w-4" /> View Public Site
            </Link>
            <div className="flex items-center gap-2">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-primary/15 text-sm font-medium text-primary">
                {session?.email?.[0]?.toUpperCase() ?? "B"}
              </div>
              <span className="hidden text-sm font-medium text-foreground sm:block">Admin</span>
            </div>
          </div>
        </header>
        <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
