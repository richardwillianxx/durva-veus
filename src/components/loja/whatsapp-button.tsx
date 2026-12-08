import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/site";

/** Botão de WhatsApp (MOD-09). Só aparece com número configurado. */
export function WhatsAppButton() {
  const href = whatsappLink("Olá! Vim pelo site da Durva Véus.");
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar no WhatsApp"
      className="bg-accent-strong fixed right-4 bottom-24 z-40 flex size-12 items-center justify-center rounded-full text-white shadow-lg sm:bottom-6"
    >
      <MessageCircle className="size-6" aria-hidden />
    </a>
  );
}
