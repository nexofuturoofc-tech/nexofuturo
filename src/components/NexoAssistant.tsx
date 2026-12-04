import {
  ArrowRight,
  Check,
  Compass,
  Copy,
  Maximize2,
  Minimize2,
  Minus,
  RefreshCw,
  RotateCcw,
  Send,
  Square,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { sanitizeHttpUrl } from '../lib/media';
import type { SiteCmsNixConfig } from '../types/cms';
import type {
  CompanySettings,
  PublicPageView,
  QuoteDraft,
  RealProject,
  ServiceItem,
} from '../types/nexo';

type SuggestedNavigation = 'projetos' | 'contato' | 'orcamento';

interface NexoAssistantProps {
  open: boolean;
  onToggle: () => void;
  services: ServiceItem[];
  realProjects: RealProject[];
  settings: CompanySettings;
  nixConfig?: SiteCmsNixConfig;
  onApplyQuoteDraft: (draft: QuoteDraft) => void;
  onNavigateView: (view: PublicPageView, sectionId?: string) => void;
  externalPromptRequest?: { id: number; text: string } | null;
  onConsumeExternalPrompt?: () => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  draft?: QuoteDraft;
  navigateTo?: SuggestedNavigation;
  suggestions?: string[];
  error?: boolean;
}

const DEFAULT_GREETING =
  'Olá! Eu sou a Nix, assistente virtual da Nexo Futuro. Toda grande criação começa com uma ideia. Qual é a sua?';

const DEFAULT_STARTER_PROMPTS = [
  'Quero criar um site para minha empresa.',
  'Tenho uma ideia de site pessoal.',
  'Quero conhecer os projetos realizados.',
  'Quero solicitar um orçamento.',
  'Quero falar com a equipe.',
];

const NAV_CTA_CONFIG: Record<
  SuggestedNavigation,
  { label: string; view: PublicPageView; sectionId?: string }
> = {
  projetos: { label: 'Ver Nossos projetos', view: 'projetos' },
  contato: { label: 'Ir para Contato', view: 'contato' },
  orcamento: { label: 'Solicitar orçamento', view: 'home', sectionId: 'orcamento' },
};

/**
 * Custom animated minimalist Nix identity symbol inspired by letter "N" + AI spark node
 */
export function NixSymbol({
  size = 'md',
  thinking = false,
}: {
  size?: 'sm' | 'md' | 'lg';
  thinking?: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();
  const dims =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';

  return (
    <div
      aria-hidden="true"
      className={`relative flex shrink-0 items-center justify-center rounded-2xl ${dims}`}
    >
      {!prefersReducedMotion && (
        <motion.span
          animate={{
            scale: thinking ? [1, 1.28, 1] : [1, 1.12, 1],
            opacity: thinking ? [0.55, 0.9, 0.55] : [0.28, 0.5, 0.28],
          }}
          transition={{
            duration: thinking ? 1.1 : 3.4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="pointer-events-none absolute inset-0 rounded-2xl bg-[#FF6900]/45 blur-md"
        />
      )}

      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-br from-[#181818] via-[#0e0e0e] to-[#080808] shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_6px_18px_-4px_rgba(255,105,0,0.45)]">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-[68%] w-[68%]"
        >
          {/* Minimalist precision "N" architecture */}
          <path
            d="M8.5 27V9.5L23.5 26.5V15"
            stroke="#FFFFFF"
            strokeWidth="2.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Subtle orange technology accent link */}
          <motion.path
            d="M23.5 9.5V12.5"
            stroke="#FF6900"
            strokeWidth="2.7"
            strokeLinecap="round"
            animate={prefersReducedMotion ? undefined : { opacity: thinking ? [0.4, 1, 0.4] : [0.75, 1, 0.75] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Minimalist AI spark node */}
          <motion.circle
            cx="26.5"
            cy="8.5"
            r="2.4"
            fill="#FF6900"
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    scale: thinking ? [1, 1.45, 1] : [1, 1.2, 1],
                    opacity: [0.85, 1, 0.85],
                  }
            }
            transition={{ duration: thinking ? 0.9 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      </div>
    </div>
  );
}

function isSafeUrl(url: string): boolean {
  return /^(https?:\/\/|mailto:)/i.test(url.trim());
}

const INTERNAL_ROUTE_MAP: Record<string, SuggestedNavigation> = {
  '/projetos': 'projetos',
  '/contato': 'contato',
  '/orcamento': 'orcamento',
};

/** Parse inline bold (**text**), code (`code`), markdown links (external & internal routes), and raw URLs safely without innerHTML */
function renderInlineNodes(
  line: string,
  onNavigateTarget?: (target: SuggestedNavigation) => void
): ReactNode[] {
  const tokenRegex =
    /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((?:(?:https?:\/\/|mailto:)[^)\s]+|\/(?:projetos|contato|orcamento))\)|(?:https?:\/\/|mailto:)[^\s)]+)/gi;
  const parts = line.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#080808] dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-black/10 px-1.5 py-0.5 font-mono-tabular text-[11px] dark:bg-white/10"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    const mdMatch =
      /^\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^)\s]+|\/(?:projetos|contato|orcamento))\)$/i.exec(
        part
      );
    if (mdMatch) {
      const [, label, href] = mdMatch;
      const internalTarget = INTERNAL_ROUTE_MAP[href.toLowerCase()];
      if (internalTarget && onNavigateTarget) {
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onNavigateTarget(internalTarget)}
            className="font-semibold text-[#FF6900] underline decoration-[#FF6900]/50 underline-offset-4 transition-colors hover:text-[#080808] dark:hover:text-white"
          >
            {label}
          </button>
        );
      }
      if (isSafeUrl(href)) {
        const isExternal = /^https?:\/\//i.test(href);
        return (
          <a
            key={idx}
            href={href}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="font-semibold text-[#FF6900] underline decoration-[#FF6900]/50 underline-offset-4 transition-colors hover:text-[#080808] dark:hover:text-white"
          >
            {label}
          </a>
        );
      }
    }

    if (/^(https?:\/\/|mailto:)[^\s)]+$/i.test(part) && isSafeUrl(part)) {
      const isExternal = /^https?:\/\//i.test(part);
      return (
        <a
          key={idx}
          href={part}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="break-all font-semibold text-[#FF6900] underline decoration-[#FF6900]/50 underline-offset-4 transition-colors hover:text-[#080808] dark:hover:text-white"
        >
          {part}
        </a>
      );
    }

    return <span key={idx}>{part}</span>;
  });
}

function FormattedMarkdown({
  text,
  onNavigateTarget,
}: {
  text: string;
  onNavigateTarget?: (target: SuggestedNavigation) => void;
}) {
  const lines = text.split('\n');
  const blocks: ReactNode[] = [];
  let listItems: { ordered: boolean; content: string }[] = [];

  const flushList = (keyBase: string) => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    const Tag = isOrdered ? 'ol' : 'ul';
    blocks.push(
      <Tag
        key={`list-${keyBase}`}
        className={`my-1.5 space-y-1 pl-4 ${isOrdered ? 'list-decimal' : 'list-disc'} marker:text-[#FF6900]`}
      >
        {listItems.map((item, i) => (
          <li key={i} className="leading-relaxed">
            {renderInlineNodes(item.content, onNavigateTarget)}
          </li>
        ))}
      </Tag>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    const bulletMatch = /^[-*•]\s+(.+)$/.exec(trimmed);
    const orderedMatch = /^\d+[.)]\s+(.+)$/.exec(trimmed);
    const headingMatch = /^#{1,3}\s+(.+)$/.exec(trimmed);

    if (bulletMatch) {
      if (listItems.length > 0 && listItems[0].ordered) flushList(String(idx));
      listItems.push({ ordered: false, content: bulletMatch[1] });
      return;
    }

    if (orderedMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) flushList(String(idx));
      listItems.push({ ordered: true, content: orderedMatch[1] });
      return;
    }

    flushList(String(idx));

    if (!trimmed) {
      blocks.push(<div key={`sp-${idx}`} className="h-1.5" />);
      return;
    }

    if (headingMatch) {
      blocks.push(
        <p key={`h-${idx}`} className="font-display pt-1 text-sm font-bold text-[#080808] dark:text-white">
          {renderInlineNodes(headingMatch[1], onNavigateTarget)}
        </p>
      );
      return;
    }

    blocks.push(
      <p key={`p-${idx}`} className="leading-relaxed">
        {renderInlineNodes(rawLine, onNavigateTarget)}
      </p>
    );
  });

  flushList('end');

  return <div className="space-y-1">{blocks}</div>;
}

export function NexoAssistant({
  open,
  onToggle,
  services,
  realProjects,
  settings,
  nixConfig,
  onApplyQuoteDraft,
  onNavigateView,
  externalPromptRequest,
  onConsumeExternalPrompt,
}: NexoAssistantProps) {
  const prefersReducedMotion = useReducedMotion();
  const effectiveGreeting = nixConfig?.welcomeMessage?.trim() || DEFAULT_GREETING;
  const effectivePrompts =
    nixConfig?.starterPrompts && nixConfig.starterPrompts.length > 0
      ? nixConfig.starterPrompts
      : DEFAULT_STARTER_PROMPTS;
  const effectiveBubbleText =
    nixConfig?.welcomeBubbleText?.trim() ||
    'Olá! Quer transformar sua ideia em um site ou sistema? Posso orientar você agora.';

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: effectiveGreeting,
      suggestions: effectivePrompts,
    },
  ]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showWelcomeBubble, setShowWelcomeBubble] = useState(true);
  const [serviceStatus, setServiceStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  const abortControllerRef = useRef<AbortController | null>(null);
  const lastProcessedExternalIdRef = useRef<number | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  // Sync welcome message dynamically if admin edits Nix config before user sends first message
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === 'model' && prev[0].id.startsWith('welcome')) {
        return [
          {
            ...prev[0],
            text: effectiveGreeting,
            suggestions: effectivePrompts,
          },
        ];
      }
      return prev;
    });
  }, [effectiveGreeting, effectivePrompts]);

  // Auto-dismiss welcome tooltip cleanly after 6.5s or when chat opens
  useEffect(() => {
    if (open) {
      setShowWelcomeBubble(false);
      return;
    }
    const timer = setTimeout(() => setShowWelcomeBubble(false), 6500);
    return () => clearTimeout(timer);
  }, [open]);

  // Real lightweight availability check against /api/health
  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { status?: string; aiConfigured?: boolean } | null) => {
        if (!active) return;
        setServiceStatus(data?.status === 'ok' && data?.aiConfigured ? 'online' : 'offline');
      })
      .catch(() => {
        if (active) setServiceStatus('offline');
      });
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (open && !minimized) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, streaming, open, minimized]);

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setStreaming(false);
  }, []);

  const handleResetConversation = () => {
    stopGeneration();
    setInput('');
    setMessages([
      {
        id: `welcome_${Date.now()}`,
        role: 'model',
        text: effectiveGreeting,
        suggestions: effectivePrompts,
      },
    ]);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const runStreamRequest = useCallback(
    async (conversationHistory: ChatMessage[], assistantMessageId: string) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;
      setStreaming(true);

      try {
        // Only send strictly public project fields to Nix (zero PII, zero drafts, zero notes)
        const publishedProjectsPayload = realProjects
          .filter((p) => p.status === 'publicado')
          .slice(0, 12)
          .map((p) => ({
            id: p.id,
            title: p.title,
            category: p.category,
            summary: p.summary,
            features: p.features.slice(0, 6),
            technologies: p.technologies.slice(0, 6),
            completionDate: p.completionDate,
            liveUrl: sanitizeHttpUrl(p.liveUrl),
          }));

        const response = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
          },
          signal: controller.signal,
          body: JSON.stringify({
            stream: true,
            messages: conversationHistory
              .filter((m) => !m.error && m.text.trim().length > 0)
              .map((m) => ({ role: m.role, text: m.text })),
            availableServices: services.filter((s) => s.active !== false).map((s) => s.title),
            publishedProjects: publishedProjectsPayload,
            nixConfig: nixConfig
              ? {
                  companyInfo: nixConfig.companyInfo,
                  servicesSummary: nixConfig.servicesSummary,
                  authorizedCommercialInfo: nixConfig.authorizedCommercialInfo,
                  tone: nixConfig.tone,
                }
              : undefined,
            publicContacts: {
              companyName: settings.companyName,
              whatsappNumber: settings.whatsappNumber,
              commercialPhone: settings.commercialPhone || '',
              instagramHandle: settings.instagramHandle,
              contactEmail: settings.contactEmail,
              businessHours: settings.businessHours,
              slogan: settings.slogan,
            },
          }),
        });

        const contentType = response.headers.get('content-type') || '';

        if (!response.ok) {
          let errText = 'Não foi possível obter resposta da Nix neste momento.';
          try {
            const errJson = (await response.json()) as { error?: string };
            if (errJson.error) errText = errJson.error;
          } catch {
            // Keep generic fallback
          }
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMessageId ? { ...m, text: errText, error: true } : m
            )
          );
          return;
        }

        if (contentType.includes('application/json')) {
          const data = (await response.json()) as {
            reply?: string;
            suggestions?: string[];
            suggestedDraft?: QuoteDraft;
            navigateTo?: SuggestedNavigation;
          };
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMessageId
                ? {
                    ...m,
                    text: data.reply || 'Como posso ajudar com sua ideia hoje?',
                    suggestions: data.suggestions,
                    draft: data.suggestedDraft,
                    navigateTo: data.navigateTo,
                  }
                : m
            )
          );
          return;
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('Stream indisponível');
        }

        const decoder = new TextDecoder();
        let buffer = '';
        let streamedText = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() || '';

          for (const rawEvent of events) {
            const line = rawEvent
              .split('\n')
              .find((l) => l.startsWith('data: '));
            if (!line) continue;

            try {
              const payload = JSON.parse(line.slice(6)) as {
                type: 'chunk' | 'done' | 'error';
                text?: string;
                reply?: string;
                suggestions?: string[];
                suggestedDraft?: QuoteDraft;
                navigateTo?: SuggestedNavigation;
                error?: string;
              };

              if (payload.type === 'chunk' && payload.text) {
                streamedText += payload.text;
                const snapshot = streamedText;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMessageId ? { ...m, text: snapshot } : m
                  )
                );
              } else if (payload.type === 'done') {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMessageId
                      ? {
                          ...m,
                          text: payload.reply || streamedText,
                          suggestions: payload.suggestions,
                          draft: payload.suggestedDraft,
                          navigateTo: payload.navigateTo,
                        }
                      : m
                  )
                );
              } else if (payload.type === 'error') {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMessageId
                      ? {
                          ...m,
                          text: payload.error || 'Erro ao gerar resposta.',
                          error: true,
                        }
                      : m
                  )
                );
              }
            } catch {
              // Ignore malformed partial SSE line
            }
          }
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMessageId && !m.text.trim()
                ? { ...m, text: 'Resposta interrompida.', error: true }
                : m
            )
          );
        } else {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMessageId
                ? {
                    ...m,
                    text: 'Falha de conexão com a Nix. Tente novamente em instantes.',
                    error: true,
                  }
                : m
            )
          );
        }
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setStreaming(false);
      }
    },
    [nixConfig, realProjects, services, settings]
  );

  const sendMessage = useCallback(
    async (textToSend: string) => {
      const clean = textToSend.trim();
      if (!clean || streaming) return;

      const userMsg: ChatMessage = {
        id: `user_${Date.now()}`,
        role: 'user',
        text: clean,
      };
      const placeholderId = `nix_${Date.now() + 1}`;
      const placeholderMsg: ChatMessage = {
        id: placeholderId,
        role: 'model',
        text: '',
      };

      const historyForApi = [...messages, userMsg];
      setMessages([...historyForApi, placeholderMsg]);
      setInput('');
      if (minimized) setMinimized(false);

      await runStreamRequest(historyForApi, placeholderId);
    },
    [messages, minimized, runStreamRequest, streaming]
  );

  useEffect(() => {
    if (
      externalPromptRequest &&
      externalPromptRequest.id !== lastProcessedExternalIdRef.current &&
      !streaming
    ) {
      lastProcessedExternalIdRef.current = externalPromptRequest.id;
      sendMessage(externalPromptRequest.text);
      onConsumeExternalPrompt?.();
    }
  }, [externalPromptRequest, onConsumeExternalPrompt, sendMessage, streaming]);

  const handleRetry = async (targetModelId: string) => {
    if (streaming) return;
    const idx = messages.findIndex((m) => m.id === targetModelId);
    if (idx === -1) return;

    const precedingSlice = messages.slice(0, idx);
    const placeholderId = `nix_retry_${Date.now()}`;
    setMessages([...precedingSlice, { id: placeholderId, role: 'model', text: '' }]);
    await runStreamRequest(precedingSlice, placeholderId);
  };

  const handleNavigateTarget = (target: SuggestedNavigation) => {
    const cfg = NAV_CTA_CONFIG[target];
    if (!cfg) return;
    setFullscreen(false);
    setMinimized(true);
    onNavigateView(cfg.view, cfg.sectionId);
  };

  const latestMessage = messages[messages.length - 1];
  const latestSuggestions = latestMessage?.suggestions;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="nix-chat-window"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed z-50 flex flex-col overflow-hidden border border-black/15 bg-white/95 shadow-[0_32px_100px_-18px_rgba(8,8,8,0.34)] backdrop-blur-2xl transition-all duration-300 dark:border-white/15 dark:bg-[#0c0c0e]/95 dark:shadow-[0_34px_100px_-15px_rgba(0,0,0,0.98)] ${
              minimized
                ? 'bottom-20 right-3 h-auto w-[calc(100vw-1.5rem)] max-w-sm rounded-3xl sm:right-6'
                : fullscreen
                  ? 'inset-3 rounded-3xl sm:inset-6'
                  : 'bottom-20 right-3 h-[600px] max-h-[82vh] w-[calc(100vw-1.5rem)] rounded-3xl sm:right-6 sm:w-[440px]'
            }`}
            role="dialog"
            aria-label="Assistente virtual Nix da Nexo Futuro"
          >
            {/* Modernized Nexo Futuro AI Studio Header */}
            <div className="relative flex items-center justify-between border-b border-black/10 bg-white/85 px-4 py-3.5 backdrop-blur-xl dark:border-white/10 dark:bg-[#080808]/95">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#FF6900]/90 to-transparent"
              />
              <div className="flex min-w-0 items-center gap-3">
                <NixSymbol size="md" thinking={streaming} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-[15px] font-bold tracking-tight text-[#080808] dark:text-white">
                      Nix
                    </span>
                    <span
                      className={`inline-block h-2 w-2 rounded-full ${
                        serviceStatus === 'offline'
                          ? 'bg-amber-500'
                          : serviceStatus === 'online'
                            ? 'bg-emerald-500'
                            : 'bg-neutral-400'
                      }`}
                      title={
                        serviceStatus === 'online'
                          ? 'Disponível agora'
                          : serviceStatus === 'offline'
                            ? 'Atendimento limitado no momento'
                            : 'Verificando disponibilidade'
                      }
                    />
                  </div>
                  <p className="truncate text-[11.5px] text-neutral-500 dark:text-neutral-400">
                    {streaming
                      ? 'Elaborando resposta em tempo real...'
                      : 'Assistente virtual da Nexo Futuro'}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={handleResetConversation}
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-black/5 hover:text-[#FF6900] dark:text-neutral-400 dark:hover:bg-white/5"
                  title="Iniciar nova conversa"
                  aria-label="Iniciar nova conversa"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFullscreen(false);
                    setMinimized((m) => !m);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-black/5 hover:text-[#080808] dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-white"
                  title={minimized ? 'Restaurar chat' : 'Minimizar chat'}
                  aria-label={minimized ? 'Restaurar chat' : 'Minimizar chat'}
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                {!minimized && (
                  <button
                    type="button"
                    onClick={() => setFullscreen((f) => !f)}
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-black/5 hover:text-[#080808] dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-white"
                    title={fullscreen ? 'Reduzir janela' : 'Expandir conversa'}
                    aria-label={fullscreen ? 'Reduzir janela' : 'Expandir conversa'}
                  >
                    {fullscreen ? (
                      <Minimize2 className="h-3.5 w-3.5" />
                    ) : (
                      <Maximize2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setFullscreen(false);
                    onToggle();
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-black/5 hover:text-[#080808] dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-white"
                  aria-label="Fechar Nix"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {!minimized && (
              <>
                {/* Messages Stream Container */}
                <div
                  className={`flex-1 space-y-4 overflow-y-auto p-4 ${
                    fullscreen ? 'mx-auto w-full max-w-3xl sm:p-6' : ''
                  }`}
                >
                  {messages.map((msg, index) => {
                    const isLastModel = msg.role === 'model' && index === messages.length - 1;
                    const isThinkingPlaceholder =
                      msg.role === 'model' && streaming && isLastModel && !msg.text;
                    const navConfig = msg.navigateTo ? NAV_CTA_CONFIG[msg.navigateTo] : null;

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[90%] rounded-2xl px-4 py-3 text-xs sm:text-[13.5px] ${
                            msg.role === 'user'
                              ? 'bg-gradient-to-br from-[#FF6900] to-[#e05a00] text-white shadow-[0_8px_24px_-10px_rgba(255,105,0,0.65)]'
                              : msg.error
                                ? 'border border-red-500/35 bg-red-500/10 text-red-700 dark:text-red-300'
                                : 'border border-black/10 bg-neutral-100/95 text-[#080808] dark:border-white/10 dark:bg-[#161616]/95 dark:text-neutral-100'
                          }`}
                        >
                          {isThinkingPlaceholder ? (
                            <div className="flex items-center gap-2.5 py-0.5" aria-live="polite">
                              <span className="flex items-center gap-1" aria-hidden="true">
                                {[0, 0.14, 0.28].map((delay) => (
                                  <motion.span
                                    key={delay}
                                    animate={prefersReducedMotion ? undefined : { opacity: [0.3, 1, 0.3] }}
                                    transition={{
                                      duration: 0.9,
                                      repeat: Infinity,
                                      delay,
                                    }}
                                    className="h-1.5 w-1.5 rounded-full bg-[#FF6900]"
                                  />
                                ))}
                              </span>
                              <span className="text-neutral-500 dark:text-neutral-400">
                                Pensando...
                              </span>
                            </div>
                          ) : msg.role === 'model' ? (
                            <FormattedMarkdown
                              text={msg.text}
                              onNavigateTarget={handleNavigateTarget}
                            />
                          ) : (
                            <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                          )}
                        </div>

                        {/* Utility Actions on Assistant Replies (Copy & Retry) */}
                        {msg.role === 'model' &&
                          msg.text.trim().length > 0 &&
                          !(streaming && isLastModel) && (
                            <div className="mt-1.5 flex items-center gap-3 px-1">
                              <button
                                type="button"
                                onClick={() => handleCopy(msg.id, msg.text)}
                                className="inline-flex items-center gap-1 text-[11px] text-neutral-500 transition-colors hover:text-[#FF6900] dark:text-neutral-400"
                              >
                                {copiedId === msg.id ? (
                                  <>
                                    <Check className="h-3 w-3 text-emerald-500" />
                                    <span className="text-emerald-500">Copiado</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
                                    <span>Copiar</span>
                                  </>
                                )}
                              </button>

                              {index > 0 && (
                                <button
                                  type="button"
                                  onClick={() => handleRetry(msg.id)}
                                  className="inline-flex items-center gap-1 text-[11px] text-neutral-500 transition-colors hover:text-[#FF6900] dark:text-neutral-400"
                                >
                                  <RefreshCw className="h-3 w-3" />
                                  <span>Tentar novamente</span>
                                </button>
                              )}
                            </div>
                          )}

                        {/* Interactive Page Navigation & Quote Draft Buttons */}
                        <div className="flex flex-wrap gap-2">
                          {msg.draft && (
                            <button
                              type="button"
                              onClick={() => {
                                onApplyQuoteDraft(msg.draft!);
                                setFullscreen(false);
                                setMinimized(true);
                              }}
                              className="mt-2.5 inline-flex items-center gap-2 rounded-xl border border-[#FF6900]/60 bg-[#FF6900]/15 px-3.5 py-2 text-xs font-semibold text-[#080808] shadow-sm transition-colors hover:bg-[#FF6900] hover:text-white dark:text-white"
                            >
                              <span>Solicitar orçamento com minha ideia</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {navConfig && !(msg.draft && msg.navigateTo === 'orcamento') && (
                            <button
                              type="button"
                              onClick={() => handleNavigateTarget(msg.navigateTo!)}
                              className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl border border-black/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#080808] shadow-sm transition-colors hover:border-[#FF6900] hover:text-[#FF6900] dark:border-white/15 dark:bg-[#181818] dark:text-white dark:hover:border-[#FF6900]"
                            >
                              <Compass className="h-3.5 w-3.5 text-[#FF6900]" />
                              <span>{navConfig.label}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Contextual Suggestions */}
                  {!streaming && latestSuggestions && latestSuggestions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {latestSuggestions.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => sendMessage(prompt)}
                          className="rounded-xl border border-black/10 bg-white/85 px-3 py-1.5 text-left text-xs text-neutral-700 transition-colors hover:border-[#FF6900]/70 hover:text-[#080808] dark:border-white/10 dark:bg-[#161616]/90 dark:text-neutral-300 dark:hover:bg-[#1e1e1e] dark:hover:text-white"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  )}

                  <div ref={scrollEndRef} />
                </div>

                {/* Input Bar with Send OR Stop Button */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (streaming) {
                      stopGeneration();
                    } else {
                      sendMessage(input);
                    }
                  }}
                  className={`flex items-center gap-2 border-t border-black/10 bg-white/90 p-3 dark:border-white/10 dark:bg-[#080808]/95 ${
                    fullscreen ? 'mx-auto w-full max-w-3xl rounded-t-2xl border-x' : ''
                  }`}
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Escreva sua ideia, dúvida ou o que precisa..."
                    className="flex-1 rounded-2xl border border-black/10 bg-neutral-100/90 px-4 py-2.5 text-xs text-[#080808] placeholder:text-neutral-400 focus:border-[#FF6900] focus:outline-none dark:border-white/10 dark:bg-[#161616] dark:text-white dark:placeholder:text-neutral-500 sm:text-sm"
                  />
                  {streaming ? (
                    <button
                      type="button"
                      onClick={stopGeneration}
                      className="inline-flex h-10 items-center gap-1.5 rounded-2xl border border-red-500/40 bg-red-500/15 px-3.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-500 hover:text-white dark:text-red-300"
                      aria-label="Interromper resposta da Nix"
                      title="Interromper resposta"
                    >
                      <Square className="h-3.5 w-3.5 fill-current" />
                      <span>Parar</span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={!input.trim()}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FF6900] text-white shadow-[0_6px_20px_-6px_rgba(255,105,0,0.75)] transition-transform hover:scale-105 hover:bg-[#e55e00] disabled:opacity-40 disabled:hover:scale-100"
                      aria-label="Enviar mensagem para Nix"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  )}
                </form>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Auto-dismissing Welcome Tooltip near Floating Button */}
      <AnimatePresence>
        {!open && showWelcomeBubble && (
          <motion.div
            key="nix-welcome-bubble"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-20 right-4 z-40 max-w-[270px] rounded-2xl border border-black/15 bg-white/95 p-3.5 pr-8 text-xs leading-relaxed text-[#080808] shadow-xl backdrop-blur-xl dark:border-white/15 dark:bg-[#141416]/95 dark:text-neutral-200 sm:bottom-22 sm:right-6"
          >
            <button
              type="button"
              onClick={() => setShowWelcomeBubble(false)}
              className="absolute right-2 top-2 rounded-lg p-1 text-neutral-400 hover:bg-black/5 hover:text-[#080808] dark:hover:bg-white/5 dark:hover:text-white"
              aria-label="Dispensar aviso da Nix"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setShowWelcomeBubble(false);
                onToggle();
              }}
              className="text-left"
            >
              <span className="font-semibold text-[#FF6900]">Nix:</span> {effectiveBubbleText}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher with Animated Nix Identity Symbol */}
      <button
        type="button"
        onClick={() => {
          setShowWelcomeBubble(false);
          if (open && minimized) {
            setMinimized(false);
          } else {
            onToggle();
          }
        }}
        className="group fixed bottom-4 right-4 z-40 inline-flex h-12 items-center gap-2.5 rounded-2xl border border-black/15 bg-white/92 pl-2 pr-4 text-sm font-semibold text-[#080808] shadow-[0_16px_42px_-12px_rgba(255,105,0,0.55)] backdrop-blur-xl transition-all duration-200 hover:scale-[1.04] hover:border-[#FF6900] dark:border-white/15 dark:bg-[#121212]/92 dark:text-white sm:bottom-6 sm:right-6"
        aria-label="Conversar com a Nix"
      >
        <NixSymbol size="sm" thinking={streaming} />
        <span className="whitespace-nowrap font-display tracking-tight">Nix</span>
      </button>
    </>
  );
}
