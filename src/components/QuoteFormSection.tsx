import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { QUOTE_SITE_TYPES, QUOTE_SUGGESTED_FEATURES } from '../constants/branding';
import { submitQuoteRequest } from '../lib/firebase';
import type { SiteCmsTexts } from '../types/cms';
import type { QuoteDraft } from '../types/nexo';
import { AnimatedText } from './AnimatedText';
import { MagneticButton, ScrollDrawLine, ScrollRevealBlock } from './MotionPrimitives';

interface QuoteFormSectionProps {
  cmsTexts?: SiteCmsTexts;
  preselectedSiteType?: string;
  aiDraft?: QuoteDraft | null;
  onClearAiDraft: () => void;
  onOpenAssistant: () => void;
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Não foi possível processar a imagem.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Arquivo de imagem inválido.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Falha ao ler arquivo.'));
    reader.readAsDataURL(file);
  });
}

export function QuoteFormSection({
  cmsTexts,
  preselectedSiteType,
  aiDraft,
  onClearAiDraft,
  onOpenAssistant,
}: QuoteFormSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const auraOpacity = useTransform(scrollYProgress, [0, 0.45, 0.85, 1], [0.25, 0.9, 0.85, 0.3]);
  const auraScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.85, 1.08, 0.92]);

  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [siteType, setSiteType] = useState<string>('Site empresarial');
  const [projectGoal, setProjectGoal] = useState('');
  const [description, setDescription] = useState('');
  const [features, setFeatures] = useState<string[]>([]);
  const [customFeature, setCustomFeature] = useState('');
  const [deadline, setDeadline] = useState('Flexível / A combinar');
  const [budgetRange, setBudgetRange] = useState('');
  const [referenceImages, setReferenceImages] = useState<string[]>([]);

  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedSiteType) {
      const match = QUOTE_SITE_TYPES.find(
        (t) => t.toLowerCase() === preselectedSiteType.toLowerCase()
      );
      setSiteType(match || preselectedSiteType);
      setSubmittedId(null);
    }
  }, [preselectedSiteType]);

  useEffect(() => {
    if (aiDraft) {
      if (aiDraft.siteType) {
        const match = QUOTE_SITE_TYPES.find(
          (t) => t.toLowerCase() === aiDraft.siteType!.toLowerCase()
        );
        setSiteType(match || aiDraft.siteType);
      }
      if (aiDraft.projectGoal) setProjectGoal(aiDraft.projectGoal);
      if (aiDraft.description) setDescription(aiDraft.description);
      if (aiDraft.features && aiDraft.features.length > 0) {
        setFeatures(aiDraft.features.slice(0, 15));
      }
      if (aiDraft.deadline) {
        setDeadline(aiDraft.deadline);
      }
      if (aiDraft.budgetRange) {
        setBudgetRange(aiDraft.budgetRange);
      }
      setSubmittedId(null);
      setStep(1);
      onClearAiDraft();
    }
  }, [aiDraft, onClearAiDraft]);

  const toggleFeature = (feat: string) => {
    setFeatures((prev) =>
      prev.includes(feat) ? prev.filter((f) => f !== feat) : [...prev, feat].slice(0, 20)
    );
  };

  const addCustomFeature = () => {
    const clean = customFeature.trim();
    if (!clean || features.includes(clean)) return;
    setFeatures((prev) => [...prev, clean].slice(0, 20));
    setCustomFeature('');
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setErrorMsg('');

    const availableSlots = 3 - referenceImages.length;
    if (availableSlots <= 0) {
      setErrorMsg('Você pode anexar até 3 imagens de referência.');
      return;
    }

    try {
      const selected = Array.from(files).slice(0, availableSlots);
      const compressed: string[] = [];
      for (const file of selected) {
        if (!file.type.startsWith('image/')) {
          setErrorMsg('Selecione apenas arquivos de imagem (JPG, PNG ou WebP).');
          continue;
        }
        const url = await compressImageToDataUrl(file);
        if (url.length <= 215000) {
          compressed.push(url);
        } else {
          setErrorMsg('Uma das imagens ficou muito pesada mesmo após otimização. Tente outra menor.');
        }
      }
      if (compressed.length > 0) {
        setReferenceImages((prev) => [...prev, ...compressed].slice(0, 3));
      }
    } catch {
      setErrorMsg('Não foi possível processar uma das imagens selecionadas.');
    } finally {
      e.target.value = '';
    }
  };

  const validateStep = (targetStep: number): boolean => {
    setErrorMsg('');
    if (targetStep === 1) {
      if (name.trim().length < 2) {
        setErrorMsg('Informe seu nome completo.');
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setErrorMsg('Informe um endereço de e-mail válido.');
        return false;
      }
      if (whatsapp.trim().length < 6) {
        setErrorMsg('Informe um número de WhatsApp válido para contato.');
        return false;
      }
    }
    if (targetStep === 2) {
      if (!siteType.trim()) {
        setErrorMsg('Selecione o tipo de projeto desejado.');
        return false;
      }
      if (projectGoal.trim().length < 2) {
        setErrorMsg('Descreva brevemente o objetivo principal do projeto.');
        return false;
      }
    }
    if (targetStep === 3) {
      if (description.trim().length < 10) {
        setErrorMsg('Conte com mais detalhes sua ideia (mínimo 10 caracteres).');
        return false;
      }
      if (!deadline.trim()) {
        setErrorMsg('Informe o prazo desejado.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(4, s + 1));
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const id = await submitQuoteRequest({
        name,
        company,
        email,
        whatsapp,
        siteType,
        projectGoal,
        description,
        features,
        deadline,
        budgetRange,
        referenceImages,
      });
      setSubmittedId(id);
    } catch {
      setErrorMsg(
        'Não foi possível registrar sua solicitação neste momento. Verifique sua conexão e tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setName('');
    setCompany('');
    setEmail('');
    setWhatsapp('');
    setSiteType('Site empresarial');
    setProjectGoal('');
    setDescription('');
    setFeatures([]);
    setDeadline('Flexível / A combinar');
    setBudgetRange('');
    setReferenceImages([]);
    setSubmittedId(null);
    setErrorMsg('');
  };

  const inputClass =
    'mt-2 w-full rounded-xl border border-black/15 bg-white/85 px-4 py-3 text-sm text-[#080808] placeholder:text-neutral-400 focus:border-[#FF6900] focus:outline-none dark:border-white/15 dark:bg-[#080808]/90 dark:text-white dark:placeholder:text-neutral-500';
  const labelClass = 'block text-xs font-medium text-neutral-700 dark:text-neutral-300';

  return (
    <section
      ref={sectionRef}
      id="orcamento"
      className="relative overflow-hidden bg-transparent py-24 sm:py-32"
    >
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <ScrollRevealBlock
          direction="up"
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <p className="nexo-cms-accent text-xs font-semibold uppercase tracking-[0.22em]">
              {cmsTexts?.quoteEyebrow?.trim() || 'Solicitação de Orçamento'}
            </p>
            <AnimatedText
              as="h2"
              mode="letter"
              text={cmsTexts?.quoteTitle?.trim() || 'Conte-nos sobre a sua ideia.'}
              highlightWords={['ideia']}
              className="font-display mt-3 text-balance text-3xl font-bold tracking-tight text-[#080808] dark:text-white sm:text-5xl"
            />
            <p className="mt-3 max-w-2xl text-base text-neutral-600 dark:text-neutral-300">
              {cmsTexts?.quoteSubtitle?.trim() ||
                'Preencha as etapas abaixo para que nossa equipe analise seu projeto. Se preferir, converse primeiro com a Nix para organizar suas ideias.'}
            </p>
          </div>
          <MagneticButton
            onClick={onOpenAssistant}
            className="whitespace-nowrap shrink-0 rounded-xl border border-[#FF6900]/45 bg-white/88 px-4 py-2.5 text-xs font-semibold text-[#FF6900] transition-colors hover:bg-[#FF6900] hover:text-white dark:bg-[#161618]/88"
          >
            Estruturar ideia com a Nix
          </MagneticButton>
        </ScrollRevealBlock>

        <ScrollDrawLine accent className="mt-8" />

        <div className="relative mt-8">
          {/* Concentrated Orange Studio Aura Focused Behind the Quote Form */}
          <motion.div
            aria-hidden="true"
            style={
              prefersReducedMotion
                ? undefined
                : { opacity: auraOpacity, scale: auraScale, willChange: 'transform, opacity' }
            }
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[92%] w-[94%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,105,0,0.24)_0%,rgba(255,105,0,0.08)_45%,transparent_72%)]"
          />

          <ScrollRevealBlock
            direction="scale"
            className="relative overflow-hidden rounded-3xl border border-black/10 bg-white/88 p-6 shadow-[0_28px_80px_-30px_rgba(8,8,8,0.18)] dark:border-white/10 dark:bg-[#121214]/88 dark:shadow-[0_28px_80px_-30px_rgba(0,0,0,0.95)] sm:p-10"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FF6900]/75 to-transparent"
            />

          {submittedId ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500 dark:text-emerald-400">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="font-display mt-5 text-2xl font-bold text-[#080808] dark:text-white">
                Solicitação enviada com sucesso!
              </h3>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                Obrigado, <strong className="text-[#080808] dark:text-white">{name}</strong>. Nossa
                equipe recebeu suas informações e analisará cuidadosamente a sua solicitação antes
                de entrar em contato pelos canais informados.
              </p>
              <p className="mt-4 font-mono-tabular text-xs text-neutral-500 dark:text-neutral-400">
                Protocolo de registro: {submittedId}
              </p>
              <button
                type="button"
                onClick={resetForm}
                className="mt-8 rounded-xl border border-black/15 bg-[#080808] px-6 py-3 text-sm font-semibold text-white hover:border-[#FF6900] hover:bg-[#FF6900] transition-colors dark:border-white/15"
              >
                Enviar nova solicitação
              </button>
            </div>
          ) : (
            <>
              {/* Step Indicator */}
              <div className="mb-8 grid grid-cols-4 gap-3 border-b border-black/10 pb-6 dark:border-white/10">
                {[
                  { num: 1, label: 'Contato' },
                  { num: 2, label: 'Projeto' },
                  { num: 3, label: 'Detalhes' },
                  { num: 4, label: 'Revisão' },
                ].map((item) => {
                  const active = step === item.num;
                  const done = step > item.num;
                  return (
                    <div key={item.num} className="flex flex-col gap-2">
                      <div
                        className={`h-1.5 w-full rounded-full transition-colors ${
                          active
                            ? 'bg-[#FF6900]'
                            : done
                              ? 'bg-emerald-500'
                              : 'bg-black/10 dark:bg-white/10'
                        }`}
                      />
                      <span
                        className={`text-xs font-medium ${
                          active
                            ? 'text-[#080808] dark:text-white'
                            : done
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-neutral-400 dark:text-neutral-500'
                        }`}
                      >
                        <span className="font-mono-tabular">0{item.num}.</span> {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
                >
                  {errorMsg}
                </div>
              )}

              {/* Step 1: Contact */}
              {step === 1 && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Seu nome completo *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex.: Mariana Silva"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Nome da empresa (se possuir)</label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Opcional para projetos pessoais"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>E-mail para retorno *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="voce@exemplo.com"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>WhatsApp *</label>
                    <input
                      type="tel"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="(00) 00000-0000"
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Type & Features */}
              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <label className={labelClass}>Tipo de site ou sistema desejado *</label>
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {QUOTE_SITE_TYPES.map((typeOption) => (
                        <button
                          key={typeOption}
                          type="button"
                          onClick={() => setSiteType(typeOption)}
                          className={`rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                            siteType === typeOption
                              ? 'border-[#FF6900] bg-[#FF6900]/15 font-semibold text-[#080808] dark:text-white'
                              : 'border-black/10 bg-white/70 text-neutral-700 hover:border-black/25 dark:border-white/10 dark:bg-[#080808]/80 dark:text-neutral-300 dark:hover:border-white/25'
                          }`}
                        >
                          {typeOption}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Qual é o objetivo principal do projeto? *</label>
                    <input
                      type="text"
                      value={projectGoal}
                      onChange={(e) => setProjectGoal(e.target.value)}
                      placeholder="Ex.: Apresentar minha empresa, vender produtos ou organizar minhas receitas"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Funcionalidades desejadas (opcional)</label>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {QUOTE_SUGGESTED_FEATURES.map((feat) => {
                        const selected = features.includes(feat);
                        return (
                          <button
                            key={feat}
                            type="button"
                            onClick={() => toggleFeature(feat)}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                              selected
                                ? 'border-[#FF6900] bg-[#FF6900] text-white'
                                : 'border-black/10 bg-white/70 text-neutral-700 hover:border-black/30 dark:border-white/10 dark:bg-[#080808]/80 dark:text-neutral-300 dark:hover:border-white/30'
                            }`}
                          >
                            {feat}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={customFeature}
                        onChange={(e) => setCustomFeature(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addCustomFeature();
                          }
                        }}
                        placeholder="Adicionar outra funcionalidade..."
                        className="flex-1 rounded-xl border border-black/15 bg-white/85 px-3.5 py-2 text-xs text-[#080808] placeholder:text-neutral-400 focus:border-[#FF6900] focus:outline-none dark:border-white/15 dark:bg-[#080808]/90 dark:text-white dark:placeholder:text-neutral-500"
                      />
                      <button
                        type="button"
                        onClick={addCustomFeature}
                        className="inline-flex items-center gap-1 rounded-xl border border-black/15 bg-[#080808] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#FF6900] dark:border-white/15"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Adicionar</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Details, Timeline, Budget, Reference Images */}
              {step === 3 && (
                <div className="space-y-6">
                  <div>
                    <label className={labelClass}>Descrição detalhada da ideia *</label>
                    <textarea
                      rows={5}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Explique como você imagina o site ou sistema, quem vai utilizar e o que considera mais importante..."
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Prazo desejado *</label>
                      <select
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                        className={inputClass}
                      >
                        <option value="O quanto antes / Urgente">O quanto antes / Urgente</option>
                        <option value="Dentro de 30 dias">Dentro de 30 dias</option>
                        <option value="Entre 1 e 3 meses">Entre 1 e 3 meses</option>
                        <option value="Flexível / A combinar">Flexível / A combinar</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Faixa de orçamento prevista (opcional)</label>
                      <input
                        type="text"
                        value={budgetRange}
                        onChange={(e) => setBudgetRange(e.target.value)}
                        placeholder="Opcional — deixe em branco se preferir avaliar conosco"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Imagens de referência (opcional, até 3 imagens)
                    </label>
                    <div className="mt-2 flex flex-wrap items-center gap-4">
                      {referenceImages.length < 3 && (
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-black/25 bg-white/70 px-4 py-3 text-xs font-medium text-neutral-700 hover:border-[#FF6900] hover:text-[#080808] dark:border-white/25 dark:bg-[#080808]/80 dark:text-neutral-300 dark:hover:text-white transition-colors">
                          <ImagePlus className="h-4 w-4 text-[#FF6900]" />
                          <span>Anexar imagem</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      )}
                      {referenceImages.map((img, idx) => (
                        <div
                          key={idx}
                          className="relative h-20 w-24 overflow-hidden rounded-xl border border-black/15 bg-[#080808] dark:border-white/15"
                        >
                          <img
                            src={img}
                            alt={`Referência ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setReferenceImages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="absolute right-1 top-1 rounded-md bg-black/80 p-1 text-white hover:text-red-400"
                            aria-label="Remover imagem"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Review */}
              {step === 4 && (
                <div className="space-y-4 rounded-2xl border border-black/10 bg-white/80 p-6 text-sm dark:border-white/10 dark:bg-[#080808]/90">
                  <h3 className="font-display text-lg font-semibold text-[#080808] dark:text-white">
                    Confira os dados antes de enviar
                  </h3>
                  <div className="grid grid-cols-1 gap-4 border-t border-black/10 pt-4 dark:border-white/10 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">Solicitante</p>
                      <p className="mt-0.5 font-medium text-[#080808] dark:text-white">
                        {name} {company ? `(${company})` : ''}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">Contato</p>
                      <p className="mt-0.5 text-neutral-700 dark:text-neutral-200">
                        {email} · {whatsapp}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Tipo de projeto
                      </p>
                      <p className="mt-0.5 font-medium text-[#FF6900]">{siteType}</p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Prazo e orçamento
                      </p>
                      <p className="mt-0.5 text-neutral-700 dark:text-neutral-200">
                        {deadline}
                        {budgetRange ? ` · ${budgetRange}` : ''}
                      </p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">Objetivo</p>
                      <p className="mt-0.5 text-neutral-700 dark:text-neutral-200">{projectGoal}</p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Descrição detalhada
                      </p>
                      <p className="mt-0.5 whitespace-pre-wrap text-neutral-700 dark:text-neutral-200">
                        {description}
                      </p>
                    </div>
                    {features.length > 0 && (
                      <div className="sm:col-span-2">
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          Funcionalidades
                        </p>
                        <p className="mt-0.5 text-neutral-700 dark:text-neutral-200">
                          {features.join(' · ')}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="mt-8 flex items-center justify-between gap-4 border-t border-black/10 pt-6 dark:border-white/10">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      setStep((s) => Math.max(1, s - 1));
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-black/15 bg-white px-5 py-2.5 text-sm font-medium text-[#080808] hover:border-[#FF6900] dark:border-white/15 dark:bg-[#080808] dark:text-neutral-200 dark:hover:border-white/30 dark:hover:text-white"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Voltar</span>
                  </button>
                ) : (
                  <div />
                )}

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#FF6900] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(255,105,0,0.6)] hover:bg-[#e55e00]"
                  >
                    <span>Próxima etapa</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmit}
                    className="nexo-cms-btn inline-flex min-h-11 items-center gap-2 rounded-xl px-7 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Enviando solicitação...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>{cmsTexts?.quoteCtaButton?.trim() || 'Enviar solicitação'}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </>
          )}
          </ScrollRevealBlock>
        </div>
      </div>
    </section>
  );
}
