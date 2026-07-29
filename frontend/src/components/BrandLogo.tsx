import { useState } from "react";
import { useStore, defaultSettings } from "@/services/store";
import { resolveImageUrl } from "@/lib/api";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  imgClassName?: string;
  /** When true, show text mark if no logo */
  fallBackToText?: boolean;
  /** Invert text color for dark headers */
  lightText?: boolean;
};

/**
 * Renders admin logo, then /assets/logo.png, then /assets/logo.jpg, then text brand.
 */
export function BrandLogo({ className, imgClassName, fallBackToText = true, lightText }: Props) {
  const settings = useStore((s) => s.settings) ?? defaultSettings;
  const brandName = settings.displayName ? `${settings.displayName} Homes` : "Belay Homes";
  const [assetIndex, setAssetIndex] = useState(0);

  const candidates: string[] = [];
  if (settings.logo) candidates.push(resolveImageUrl(settings.logo));
  candidates.push("/assets/logo.png", "/assets/logo.jpg", "/assets/logo.jpeg", "/assets/logo.webp");

  const src = candidates[assetIndex];

  if (!src || assetIndex >= candidates.length) {
    if (!fallBackToText) return null;
    return (
      <span className={cn("font-serif text-xl font-semibold", lightText ? "text-white" : "text-ink", className)}>
        {brandName}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={brandName}
      className={cn("h-8 w-auto object-contain", imgClassName, className)}
      onError={() => setAssetIndex((i) => i + 1)}
    />
  );
}
