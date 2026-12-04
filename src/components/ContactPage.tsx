import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Instagram,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { CONTACT_SUBJECTS } from '../constants/branding';
import { submitContactMessage } from '../lib/firebase';
import type { SiteCmsTexts } from '../types/cms';
import type { CompanySettings, PublicPageView } from '../types/nexo';
import { AnimatedText } from './AnimatedText';
import { ScrollDrawLine } from './MotionPrimitives';
import { NixSymbol } from './NexoAssistant';

interface ContactPageProps {
  settings: CompanySettings;
  cmsTexts?: SiteCmsTexts;
  onNavigateView: (view: PublicPageView, sectionId?: string) => void;
  onOpenAssistant: () => void;
}

export function ContactPage({
  settings,
  cmsTexts,
  onNavigateView,
  onOpenAssistant,
}: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [subject, setSubject] = useState<string>(CONTACT_SUBJECTS[0]);
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [protocol, setProtocol] = useState<string | null>(null);

  const cleanWhatsapp = settings.whatsappNumber.replace(/\D/g, '');
  const cleanPhone = (settings.commercialPhone || '').trim();
  const cleanInstagram = settings.instagramHandle.replace(/^@/, '').trim();
  const instagramUrl = cleanInstagram
    ? /^https?:\/\//i.test(cleanInstagram)
      ? cleanInstagram
      : `https://instagram.com/${encodeURIComponent(cleanInstagram)}`
    : '';
  const hasAnyChannel = Boolean(
    cleanWhatsapp || cleanPhone || instagramUrl || settings.contactEmail || settings.businessHours
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || name.trim().length < 2) {
      setErrorMsg('Informe seu nome.');
      return;
    }
    if (!email.trim() && !whatsapp.trim()) {
      setErrorMsg('Informe um e-mail ou WhatsApp para retorno.');
      return;
    }
    if (!message.trim() || message.trim().length < 5) {
      setErrorMsg('Escreva sua mensagem para nossa equipe.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        whatsapp: whatsapp.trim(),
        subject,
        message: message.trim(),
      });
      setProtocol(res.protocol);
      setName('');
      setEmail('');
      setWhatsapp('');
      setMessage('');
    } catch (err) {
      console.error('Erro ao enviar mensagem de contato:', err);
      setErrorMsg('Não foi possível enviar sua mensagem neste momento. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative z-10 pb-24 pt-10 sm:pt-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigateView('home')}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 transition-colors hover:text-[#FF6900] dark:text-neutral-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Voltar para Início</span>
        </button>

        <div className="mt-6 max-w-3xl">
          <p className="nexo-cms-accent text-xs font-semibold uppercase tracking-[0.22em]">
            {cmsTexts?.contactPageEyebrow?.trim() || 'Contato Oficial'}
          </p>
          <AnimatedText
            as="h1"
            mode="letter"
            text={cmsTexts?.contactPageTitle?.trim() || 'Converse diretamente com a Nexo Futuro.'}
            highlightWords={['Nexo', 'Futuro']}
            className="font-display mt-3 text-balance text-3xl font-bold leading-[1.06] tracking-tight text-[#080808] dark:text-white sm:text-5xl"
          />
          <p className="mt-4 text-base leading-relaxed text-neutral-700 dark:text-neutral-300">
            {cmsTexts?.contactPageSubtitle?.trim() ||
              'Utilize nossos canais oficiais cadastrados pela administração, fale instantaneamente com a assistente Nix ou envie sua mensagem pelo formulário abaixo.'}
          </p>
        </div>

        <ScrollDrawLine className="mt-10" />

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Official Registered Channels + Nix CTA */}
          <div className="space-y-5 lg:col-span-5">
            <h2 className="font-display text-xl font-bold text-[#080808] dark:text-white">
              Canais oficiais de atendimento
            </h2>

            {hasAnyChannel ? (
              <div className="space-y-3">
                {cleanWhatsapp && (
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 rounded-2xl border border-black/10 bg-white/88 p-4 transition-all hover:border-[#FF6900] dark:border-white/10 dark:bg-[#141416]/88"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF6900]/15 text-[#FF6900]">
                      <MessageCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                        WhatsApp
                      </p>
                      <p className="font-display text-sm font-bold text-[#080808] dark:text-white">
                        {settings.whatsappNumber}
                      </p>
                    </div>
                  </a>
                )}

                {cleanPhone && (
                  <a
                    href={`tel:${cleanPhone.replace(/[^\d+]/g, '')}`}
                    className="flex items-center gap-4 rounded-2xl border border-black/10 bg-white/88 p-4 transition-all hover:border-[#FF6900] dark:border-white/10 dark:bg-[#141416]/88"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF6900]/15 text-[#FF6900]">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                        Telefone comercial
                      </p>
                      <p className="font-display text-sm font-bold text-[#080808] dark:text-white">
                        {cleanPhone}
                      </p>
                    </div>
                  </a>
                )}

                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 rounded-2xl border border-black/10 bg-white/88 p-4 transition-all hover:border-[#FF6900] dark:border-white/10 dark:bg-[#141416]/88"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF6900]/15 text-[#FF6900]">
                      <Instagram className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                        Instagram
                      </p>
                      <p className="font-display text-sm font-bold text-[#080808] dark:text-white">
                        {cleanInstagram.startsWith('http') ? 'Perfil Oficial' : `@${cleanInstagram}`}
                      </p>
                    </div>
                  </a>
                )}

                {settings.contactEmail && (
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="flex items-center gap-4 rounded-2xl border border-black/10 bg-white/88 p-4 transition-all hover:border-[#FF6900] dark:border-white/10 dark:bg-[#141416]/88"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF6900]/15 text-[#FF6900]">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                        E-mail oficial
                      </p>
                      <p className="font-display text-sm font-bold text-[#080808] dark:text-white">
                        {settings.contactEmail}
                      </p>
                    </div>
                  </a>
                )}

                {settings.businessHours && (
                  <div className="flex items-center gap-4 rounded-2xl border border-black/10 bg-white/88 p-4 dark:border-white/10 dark:bg-[#141416]/88">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF6900]/15 text-[#FF6900]">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                        Horário de atendimento
                      </p>
                      <p className="text-sm font-medium text-[#080808] dark:text-white">
                        {settings.businessHours}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-black/10 bg-white/85 p-5 text-sm leading-relaxed text-neutral-600 dark:border-white/10 dark:bg-[#141416]/85 dark:text-neutral-300">
                Os canais externos serão exibidos aqui assim que publicados pela administração. Use o
                formulário ao lado ou fale diretamente com a Nix.
              </div>
            )}

            {/* Nix Direct Card */}
            <div className="rounded-3xl border border-[#FF6900]/35 bg-[#121215]/95 p-6 text-white shadow-xl">
              <div className="flex items-center gap-3.5">
                <NixSymbol size="md" />
                <div>
                  <p className="font-display text-base font-bold">Conversar com a Nix</p>
                  <p className="text-xs text-neutral-400">
                    Orientação imediata sobre projetos, serviços e orçamentos
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenAssistant}
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FF6900] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#e55e00]"
              >
                <span>Conversar com a Nix</span>
              </button>
            </div>
          </div>

          {/* Direct Contact Form */}
          <div className="lg:col-span-7">
            {protocol ? (
              <div className="rounded-3xl border border-emerald-500/35 bg-white/92 p-8 shadow-2xl backdrop-blur-xl dark:bg-[#141416]/95 sm:p-10">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h2 className="font-display mt-5 text-2xl font-bold text-[#080808] dark:text-white">
                  Mensagem enviada com sucesso!
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                  Nossa equipe já recebeu sua mensagem no painel administrativo da Nexo Futuro e
                  responderá pelos contatos informados.
                </p>

                <div className="mt-6 rounded-2xl border border-black/10 bg-black/[0.03] p-4 dark:border-white/10 dark:bg-white/[0.04]">
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Protocolo de atendimento
                  </p>
                  <p className="mt-1 font-mono-tabular text-lg font-bold text-[#FF6900]">
                    {protocol}
                  </p>
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setProtocol(null)}
                    className="rounded-xl bg-[#FF6900] px-5 py-3 text-xs font-semibold text-white hover:bg-[#e55e00]"
                  >
                    Enviar nova mensagem
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateView('home')}
                    className="rounded-xl border border-black/15 px-5 py-3 text-xs font-semibold text-[#080808] hover:border-[#FF6900] dark:border-white/15 dark:text-white"
                  >
                    Ir para Início
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-3xl border border-black/10 bg-white/90 p-6 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-[#141416]/92 sm:p-8"
              >
                <h2 className="font-display text-xl font-bold text-[#080808] dark:text-white">
                  Enviar mensagem direta
                </h2>
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                  Suas informações são recebidas de forma privada e segura pela equipe Nexo Futuro.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Nome *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Seu nome completo"
                      className="w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm text-[#080808] focus:border-[#FF6900] focus:outline-none dark:border-white/10 dark:bg-[#0e0e10] dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      E-mail
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="voce@exemplo.com"
                      className="w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm text-[#080808] focus:border-[#FF6900] focus:outline-none dark:border-white/10 dark:bg-[#0e0e10] dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      WhatsApp
                    </label>
                    <input
                      type="text"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="(00) 00000-0000"
                      className="w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm text-[#080808] focus:border-[#FF6900] focus:outline-none dark:border-white/10 dark:bg-[#0e0e10] dark:text-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Assunto *
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm text-[#080808] focus:border-[#FF6900] focus:outline-none dark:border-white/10 dark:bg-[#0e0e10] dark:text-white"
                    >
                      {CONTACT_SUBJECTS.map((subj) => (
                        <option key={subj} value={subj}>
                          {subj}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Mensagem *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Escreva como podemos ajudar você ou sua empresa..."
                      className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#080808] focus:border-[#FF6900] focus:outline-none dark:border-white/10 dark:bg-[#0e0e10] dark:text-white"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <p className="mt-4 rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-600 dark:text-red-300">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FF6900] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(255,105,0,0.8)] transition-colors hover:bg-[#e55e00] disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Enviando mensagem...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Enviar mensagem</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
