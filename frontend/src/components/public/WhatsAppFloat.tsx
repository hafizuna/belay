import { MessageCircle } from "lucide-react";
import { useStore, defaultSettings } from "@/services/store";

export function WhatsAppFloat() {
  const settings = useStore((s) => s.settings) ?? defaultSettings;
  const num = settings.whatsapp.replace(/\D/g, "");
  const msg = encodeURIComponent(`Hi ${settings.displayName || "Belay"}, I'm interested in your properties.`);
  return (
    <a
      href={`https://wa.me/${num}?text=${msg}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-lift transition-transform hover:scale-105"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}
