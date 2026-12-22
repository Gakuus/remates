import { IconWhatsApp } from "@/ui/icons";

interface WhatsAppFloatProps {
  phone: string;
  message: string;
}

/**
 * Botón flotante de WhatsApp. Solo se muestra si el panel tiene cargado un
 * número con al menos 8 dígitos; el enlace se arma con wa.me.
 */
export function WhatsAppFloat({ phone, message }: WhatsAppFloatProps) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) return null;

  const text = message.trim() || "Hola, quiero hacer una consulta.";
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribinos por WhatsApp"
      className="fixed right-4 bottom-4 z-50 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 md:right-6 md:bottom-6"
    >
      <IconWhatsApp size={22} aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
