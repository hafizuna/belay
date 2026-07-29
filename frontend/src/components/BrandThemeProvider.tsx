import { useEffect } from "react";
import { useStore } from "@/services/store";
import { getSettings } from "@/services/settingsService";
import { applyBrandTheme, setDocumentFavicon } from "@/lib/brandTheme";
import { resolveImageUrl } from "@/lib/api";

/**
 * Loads site settings once, applies CSS brand variables, and updates favicon.
 * Mounted at the app root so public + admin share the same theme.
 */
export function BrandThemeProvider({ children }: { children: React.ReactNode }) {
  const settings = useStore((s) => s.settings);

  useEffect(() => {
    getSettings().catch(() => {});
  }, []);

  useEffect(() => {
    applyBrandTheme(settings);
    if (settings?.favicon) {
      setDocumentFavicon(resolveImageUrl(settings.favicon));
    } else {
      // Prefer uploaded asset files if present; SVG default is linked in HTML head
      setDocumentFavicon("/favicon.svg");
    }
  }, [settings]);

  return <>{children}</>;
}
