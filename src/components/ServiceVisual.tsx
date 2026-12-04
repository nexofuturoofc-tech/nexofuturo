import { useState } from 'react';
import { Award, GraduationCap, Image as ImageIcon, Trophy } from 'lucide-react';

interface ServiceVisualProps {
  imageKey: string;
  title: string;
}

export function ServiceVisual({ imageKey, title }: ServiceVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (imageKey === 'svg:sports') {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#141414] via-[#181818] to-[#080808] p-6">
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#FF6900]/15 blur-2xl" />
        <div className="w-full max-w-[260px] rounded-xl border border-white/10 bg-[#0d0d0d] p-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="text-xs font-medium text-neutral-300">Tabela Oficial</span>
            <Trophy className="h-4 w-4 text-[#FF6900]" />
          </div>
          <div className="mt-3 space-y-2 font-mono-tabular text-[11px]">
            <div className="flex items-center justify-between text-white">
              <span>01. Atlético Norte</span>
              <span className="text-[#FF6900]">24 PTS</span>
            </div>
            <div className="flex items-center justify-between text-neutral-300">
              <span>02. Real Vértice</span>
              <span>21 PTS</span>
            </div>
            <div className="flex items-center justify-between text-neutral-400">
              <span>03. União Sul</span>
              <span>18 PTS</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (imageKey === 'svg:education') {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#141414] via-[#181818] to-[#080808] p-6">
        <div className="absolute -left-8 -bottom-8 h-32 w-32 rounded-full bg-[#FF6900]/15 blur-2xl" />
        <div className="w-full max-w-[260px] rounded-xl border border-white/10 bg-[#0d0d0d] p-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="text-xs font-medium text-neutral-300">Trilha de Aprendizagem</span>
            <GraduationCap className="h-4 w-4 text-[#FF6900]" />
          </div>
          <div className="mt-3 space-y-2.5">
            <div>
              <div className="flex justify-between text-[11px] text-neutral-300">
                <span>Módulo 01 · Fundamentos</span>
                <span className="font-mono-tabular text-[#FF6900]">100%</span>
              </div>
              <div className="mt-1 h-1.5 w-full rounded-full bg-white/10">
                <div className="h-full w-full rounded-full bg-[#FF6900]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-neutral-300">
                <span>Módulo 02 · Prática Guiada</span>
                <span className="font-mono-tabular text-neutral-400">64%</span>
              </div>
              <div className="mt-1 h-1.5 w-full rounded-full bg-white/10">
                <div className="h-full w-2/3 rounded-full bg-white/50" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (imageKey === 'svg:portfolio') {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#141414] via-[#181818] to-[#080808] p-6">
        <div className="absolute right-1/3 top-0 h-32 w-32 rounded-full bg-[#FF6900]/15 blur-2xl" />
        <div className="grid w-full max-w-[260px] grid-cols-2 gap-2.5 rounded-xl border border-white/10 bg-[#0d0d0d] p-3.5 shadow-xl">
          <div className="col-span-2 flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-xs font-medium text-white">Acervo Curado</span>
            <Award className="h-4 w-4 text-[#FF6900]" />
          </div>
          <div className="h-16 rounded-lg bg-gradient-to-br from-[#242424] to-[#121212] border border-white/5" />
          <div className="h-16 rounded-lg bg-gradient-to-br from-[#FF6900]/25 to-[#161616] border border-[#FF6900]/20" />
        </div>
      </div>
    );
  }

  if (!imageKey || imgError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#181818] to-[#0c0c0c] p-6 text-center">
        <ImageIcon className="h-7 w-7 text-[#FF6900]" />
        <span className="text-xs font-medium text-neutral-300">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={imageKey}
      alt={title}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
    />
  );
}
