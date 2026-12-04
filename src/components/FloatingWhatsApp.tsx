import { MessageCircle } from 'lucide-react';

interface FloatingWhatsAppProps {
  whatsappNumber: string;
}

export function FloatingWhatsApp({ whatsappNumber }: FloatingWhatsAppProps) {
  const digits = whatsappNumber.replace(/\D/g, '');
  if (!digits) return null;

  const message = encodeURIComponent(
    'Olá! Gostaria de saber mais sobre a criação de um projeto com a Nexo Futuro.'
  );

  return (
    <a
      href={`https://wa.me/${digits}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 left-4 z-40 inline-flex h-12 items-center gap-2 rounded-full border border-emerald-500/40 bg-white/90 px-4 text-sm font-semibold text-[#080808] shadow-xl backdrop-blur-xl transition-transform duration-200 hover:scale-105 hover:border-emerald-400 dark:bg-[#181818]/90 dark:text-white sm:bottom-6 sm:left-6"
      aria-label="Falar pelo WhatsApp da Nexo Futuro"
    >
      <MessageCircle className="h-5 w-5 text-emerald-500 dark:text-emerald-400" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
