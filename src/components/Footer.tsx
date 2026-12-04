import { Instagram, Lock, Mail, MessageCircle, Phone } from 'lucide-react';
import type { CompanySettings, PublicPageView } from '../types/nexo';
import { ScrollDrawLine, ScrollRevealBlock } from './MotionPrimitives';
import { OfficialLogo } from './OfficialLogo';

interface FooterProps {
  settings: CompanySettings;
  logoUrl?: string;
  logoAlt?: string;
  rightsText?: string;
  onNavigateView: (view: PublicPageView, sectionId?: string) => void;
  onOpenPrivacy: () => void;
  onOpenAdmin: () => void;
}

export function Footer({
  settings,
  logoUrl,
  logoAlt,
  rightsText,
  onNavigateView,
  onOpenPrivacy,
  onOpenAdmin,
}: FooterProps) {
  const cleanWhatsapp = settings.whatsappNumber.replace(/\D/g, '');
  const cleanPhone = (settings.commercialPhone || '').trim();
  const cleanInstagram = settings.instagramHandle.replace(/^@/, '').trim();
  const hasInstagramUrl = /^https?:\/\//i.test(cleanInstagram);
  const instagramUrl = cleanInstagram
    ? hasInstagramUrl
      ? cleanInstagram
      : `https://instagram.com/${encodeURIComponent(cleanInstagram)}`
    : '';

  return (
    <footer id="rodape" className="relative z-10 bg-transparent py-16 text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollDrawLine className="mb-12" />
      </div>

      <ScrollRevealBlock direction="up" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <OfficialLogo
              src={logoUrl}
              alt={logoAlt}
              alwaysDarkSurface
              className="transition-transform duration-300 hover:scale-[1.03]"
              imgClassName="h-12 sm:h-14"
            />
            <p className="font-display mt-4 text-base font-semibold text-white">
              {settings.slogan}
            </p>
            <p className="mt-1.5 text-sm text-[#FF6900]">{settings.subSlogan}</p>
            {settings.businessHours && (
              <p className="mt-4 text-xs text-neutral-400">
                Horário de atendimento: {settings.businessHours}
              </p>
            )}
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Navegação
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Início', view: 'home' as PublicPageView, sectionId: 'inicio' },
                { label: 'Sobre Nós', view: 'home' as PublicPageView, sectionId: 'sobre' },
                { label: 'Soluções', view: 'home' as PublicPageView, sectionId: 'servicos' },
                { label: 'Projetos', view: 'projetos' as PublicPageView },
                { label: 'Contato', view: 'contato' as PublicPageView },
                { label: 'Solicitar orçamento', view: 'home' as PublicPageView, sectionId: 'orcamento' },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => onNavigateView(item.view, item.sectionId)}
                    className="transition-all duration-200 hover:translate-x-1 hover:text-white"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Canais e Institucional
            </h4>
            <div className="mt-4 space-y-3 text-sm">
              {cleanWhatsapp && (
                <a
                  href={`https://wa.me/${cleanWhatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-2.5 transition-colors hover:text-[#FF6900]"
                >
                  <MessageCircle className="h-4 w-4 text-[#FF6900] transition-transform duration-200 group-hover:scale-110" />
                  <span>WhatsApp: {settings.whatsappNumber}</span>
                </a>
              )}

              {cleanPhone && (
                <a
                  href={`tel:${cleanPhone.replace(/[^\d+]/g, '')}`}
                  className="group flex items-center gap-2.5 transition-colors hover:text-[#FF6900]"
                >
                  <Phone className="h-4 w-4 text-[#FF6900] transition-transform duration-200 group-hover:scale-110" />
                  <span>Telefone: {cleanPhone}</span>
                </a>
              )}

              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-2.5 transition-colors hover:text-[#FF6900]"
                >
                  <Instagram className="h-4 w-4 text-[#FF6900] transition-transform duration-200 group-hover:scale-110" />
                  <span>
                    Instagram:{' '}
                    {cleanInstagram.startsWith('http') ? 'Perfil Oficial' : `@${cleanInstagram}`}
                  </span>
                </a>
              )}

              {settings.contactEmail && (
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="group flex items-center gap-2.5 transition-colors hover:text-[#FF6900]"
                >
                  <Mail className="h-4 w-4 text-[#FF6900] transition-transform duration-200 group-hover:scale-110" />
                  <span>{settings.contactEmail}</span>
                </a>
              )}

              {!cleanWhatsapp && !cleanPhone && !instagramUrl && !settings.contactEmail && (
                <p className="text-xs leading-relaxed text-neutral-400">
                  Para iniciar um atendimento, envie sua solicitação pelo formulário de orçamento,
                  página de Contato ou converse com a Nix.
                </p>
              )}

              <div className="flex flex-wrap gap-4 pt-2 text-xs">
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="text-neutral-400 underline underline-offset-4 transition-colors hover:text-white"
                >
                  Política de Privacidade
                </button>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1.5 text-neutral-400 transition-colors hover:text-[#FF6900]"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Área Administrativa</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 text-xs text-neutral-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.companyName}. Todos os direitos reservados.
          </p>
          <p>{rightsText?.trim() || 'Desenvolvido com tecnologia própria Nexo Futuro.'}</p>
        </div>
      </ScrollRevealBlock>
    </footer>
  );
}
