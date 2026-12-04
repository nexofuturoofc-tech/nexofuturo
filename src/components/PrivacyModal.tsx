import { X } from 'lucide-react';
import { OfficialLogo } from './OfficialLogo';

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
  policyText: string;
}

export function PrivacyModal({ open, onClose, policyText }: PrivacyModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-black/15 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#181818] sm:p-8">
        <div className="flex items-center justify-between border-b border-black/10 pb-4 dark:border-white/10">
          <div className="flex items-center gap-3">
            <OfficialLogo imgClassName="h-9" />
            <h3 id="privacy-modal-title" className="font-display text-lg font-bold text-[#080808] dark:text-white">
              Política de Privacidade
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 bg-neutral-100 text-neutral-600 hover:text-[#080808] dark:border-white/10 dark:bg-[#080808] dark:text-neutral-300 dark:hover:text-white"
            aria-label="Fechar política de privacidade"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          {policyText}
        </div>

        <div className="mt-6 flex justify-end border-t border-black/10 pt-4 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#FF6900] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e55e00]"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
