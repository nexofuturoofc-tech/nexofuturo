import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { signInAdminWithGoogle } from '../lib/firebase';
import { OfficialLogo } from './OfficialLogo';

interface AdminLoginViewProps {
  unauthorizedEmail?: string | null;
  onBackToSite: () => void;
  onSignOut: () => Promise<void>;
}

export function AdminLoginView({
  unauthorizedEmail,
  onBackToSite,
  onSignOut,
}: AdminLoginViewProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      await signInAdminWithGoogle();
    } catch {
      setErrorMsg('Não foi possível concluir a autenticação. Verifique se o pop-up foi permitido.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#080808] bg-nexo-grid px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#181818] p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <OfficialLogo alwaysDarkSurface imgClassName="h-14 sm:h-16" />
          <h1 className="font-display mt-6 text-2xl font-bold text-white">
            Painel Administrativo
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            Área restrita à equipe autorizada da Nexo Futuro para gestão de solicitações, clientes,
            serviços e portfólio.
          </p>
        </div>

        {unauthorizedEmail && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs leading-relaxed text-red-300"
          >
            <p className="font-semibold text-red-200">Acesso não autorizado</p>
            <p className="mt-1">
              A conta <span className="font-medium text-white">{unauthorizedEmail}</span> não possui
              permissão administrativa. Entre com a conta oficial autorizada.
            </p>
            <button
              type="button"
              onClick={onSignOut}
              className="mt-3 rounded-lg border border-red-400/40 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500/20"
            >
              Trocar de conta
            </button>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300"
          >
            {errorMsg}
          </div>
        )}

        <div className="mt-7 space-y-3">
          <button
            type="button"
            disabled={loading}
            onClick={handleLogin}
            className="flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-[#FF6900] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#e55e00] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Autenticando...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                <span>Entrar com Google (Admin)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onBackToSite}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#080808] px-5 py-2.5 text-sm font-medium text-neutral-300 hover:border-white/30 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar ao site público</span>
          </button>
        </div>
      </div>
    </div>
  );
}
