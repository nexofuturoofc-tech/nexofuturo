import {
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  Link2,
  Loader2,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { adminUploadMediaAsset } from '../lib/firebase';
import { compressImageFile, sanitizeHttpUrl } from '../lib/media';
import { ResolvedImage } from './ResolvedImage';

export interface GalleryItemDraft {
  url: string;
  alt: string;
}

interface ImageUploaderProps {
  projectId?: string;
  published: boolean;
  coverImage: string;
  coverAlt: string;
  gallery: GalleryItemDraft[];
  onChange: (next: {
    coverImage: string;
    coverAlt: string;
    gallery: GalleryItemDraft[];
  }) => void;
}

export function ImageUploader({
  projectId,
  published,
  coverImage,
  coverAlt,
  gallery,
  onChange,
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [urlInput, setUrlInput] = useState('');
  const [altInput, setAltInput] = useState('');

  const maxGalleryItems = 12;

  const processFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setErrorMsg('');
    const slotsLeft = maxGalleryItems - gallery.length;
    if (slotsLeft <= 0) {
      setErrorMsg(`Limite máximo de ${maxGalleryItems} imagens na galeria atingido.`);
      return;
    }

    const batch = files.slice(0, slotsLeft);
    setUploading(true);
    let nextGallery = [...gallery];
    let nextCover = coverImage;
    let nextCoverAlt = coverAlt;

    try {
      for (let i = 0; i < batch.length; i++) {
        const file = batch[i];
        setProgressLabel(`Processando ${i + 1} de ${batch.length}: ${file.name}`);
        setProgress(10);

        const compressed = await compressImageFile(file, {
          maxDimension: 1280,
          maxOutputBytes: 340000,
          onProgress: (pct) => setProgress(pct),
        });

        setProgressLabel(`Salvando imagem ${i + 1} no banco seguro...`);
        setProgress(90);

        const defaultAlt =
          altInput.trim() ||
          file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 120);

        const mediaSrc = await adminUploadMediaAsset({
          dataUrl: compressed.dataUrl,
          altText: defaultAlt,
          contentType: compressed.contentType,
          sizeBytes: compressed.sizeBytes,
          published,
          projectId,
        });

        setProgress(100);

        nextGallery = [...nextGallery, { url: mediaSrc, alt: defaultAlt }];
        if (!nextCover) {
          nextCover = mediaSrc;
          nextCoverAlt = defaultAlt;
        }
      }

      onChange({
        coverImage: nextCover,
        coverAlt: nextCoverAlt,
        gallery: nextGallery,
      });
      setAltInput('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível enviar a imagem selecionada.'
      );
    } finally {
      setUploading(false);
      setProgress(0);
      setProgressLabel('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      void processFiles(e.target.files);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void processFiles(e.dataTransfer.files);
    }
  };

  const handleAddExternalUrl = () => {
    setErrorMsg('');
    const valid = sanitizeHttpUrl(urlInput);
    if (!valid || !valid.startsWith('https://')) {
      setErrorMsg('Informe uma URL válida iniciando com https://');
      return;
    }
    if (gallery.length >= maxGalleryItems) {
      setErrorMsg(`Limite máximo de ${maxGalleryItems} imagens atingido.`);
      return;
    }

    const cleanAlt = altInput.trim().slice(0, 180) || 'Imagem do projeto';
    const nextGallery = [...gallery, { url: valid, alt: cleanAlt }];
    onChange({
      coverImage: coverImage || valid,
      coverAlt: coverImage ? coverAlt : cleanAlt,
      gallery: nextGallery,
    });
    setUrlInput('');
    setAltInput('');
  };

  const handleSetAsCover = (item: GalleryItemDraft) => {
    onChange({
      coverImage: item.url,
      coverAlt: item.alt,
      gallery,
    });
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= gallery.length) return;
    const copy = [...gallery];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    onChange({
      coverImage,
      coverAlt,
      gallery: copy,
    });
  };

  const handleRemove = (index: number) => {
    const target = gallery[index];
    const copy = gallery.filter((_, i) => i !== index);
    let nextCover = coverImage;
    let nextCoverAlt = coverAlt;
    if (target && coverImage === target.url) {
      nextCover = copy[0]?.url || '';
      nextCoverAlt = copy[0]?.alt || '';
    }
    onChange({
      coverImage: nextCover,
      coverAlt: nextCoverAlt,
      gallery: copy,
    });
  };

  const handleUpdateItemAlt = (index: number, newAlt: string) => {
    const copy = gallery.map((item, i) =>
      i === index ? { ...item, alt: newAlt.slice(0, 180) } : item
    );
    const target = copy[index];
    onChange({
      coverImage,
      coverAlt: target && coverImage === target.url ? target.alt : coverAlt,
      gallery: copy,
    });
  };

  return (
    <div className="space-y-4 rounded-2xl border border-white/10 bg-[#101012] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FF6900]">
            Imagens &amp; Galeria do Projeto
          </p>
          <p className="mt-0.5 text-xs text-neutral-400">
            Envie imagens do computador/celular (JPG, PNG ou WebP, até 12 MB com otimização automática) ou adicione links HTTPS.
          </p>
        </div>
        <span className="font-mono-tabular text-xs text-neutral-400">
          {gallery.length} / {maxGalleryItems}
        </span>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300"
        >
          {errorMsg}
        </div>
      )}

      {/* Drag and drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
          dragging
            ? 'border-[#FF6900] bg-[#FF6900]/10'
            : 'border-white/15 bg-[#080808] hover:border-[#FF6900]/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleFileSelect}
          className="hidden"
          id="real-project-image-upload"
        />

        {uploading ? (
          <div className="w-full max-w-sm space-y-2">
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-white">
              <Loader2 className="h-4 w-4 animate-spin text-[#FF6900]" />
              <span>{progressLabel || 'Enviando imagem...'}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-[#FF6900] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="font-mono-tabular text-[11px] text-neutral-400">{progress}%</p>
          </div>
        ) : (
          <>
            <Upload className="h-6 w-6 text-[#FF6900]" />
            <p className="mt-2 text-xs font-medium text-white">
              Arraste imagens aqui ou clique para selecionar do dispositivo
            </p>
            <p className="mt-1 text-[11px] text-neutral-400">
              A primeira imagem adicionada vira a capa automaticamente (você pode trocar abaixo).
            </p>
            <label
              htmlFor="real-project-image-upload"
              className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#FF6900] px-4 py-2 text-xs font-semibold text-white hover:bg-[#e55e00]"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span>Selecionar imagens</span>
            </label>
          </>
        )}
      </div>

      {/* Add via HTTPS URL + Optional Alt Text */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
        <div className="sm:col-span-5">
          <input
            type="text"
            value={altInput}
            onChange={(e) => setAltInput(e.target.value)}
            placeholder="Texto alternativo (acessibilidade, opcional)"
            className="w-full rounded-xl border border-white/15 bg-[#080808] px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:border-[#FF6900] focus:outline-none"
          />
        </div>
        <div className="sm:col-span-5">
          <div className="relative">
            <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Ou cole URL HTTPS de imagem..."
              className="w-full rounded-xl border border-white/15 bg-[#080808] py-2 pl-8 pr-3 text-xs text-white placeholder:text-neutral-500 focus:border-[#FF6900] focus:outline-none"
            />
          </div>
        </div>
        <div className="sm:col-span-2">
          <button
            type="button"
            disabled={uploading || !urlInput.trim()}
            onClick={handleAddExternalUrl}
            className="w-full rounded-xl border border-white/15 bg-[#181818] px-3 py-2 text-xs font-semibold text-white hover:border-[#FF6900] disabled:opacity-40"
          >
            Adicionar URL
          </button>
        </div>
      </div>

      {/* Gallery Grid with Reorder & Cover Selector */}
      {gallery.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((item, idx) => {
            const isCover = coverImage === item.url;
            return (
              <div
                key={`${item.url}-${idx}`}
                className={`flex flex-col overflow-hidden rounded-xl border bg-[#080808] ${
                  isCover ? 'border-[#FF6900]' : 'border-white/10'
                }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#141416]">
                  <ResolvedImage
                    src={item.url}
                    alt={item.alt || `Imagem ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {isCover && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-[#FF6900] px-2 py-0.5 text-[10px] font-bold text-white shadow">
                      <Star className="h-3 w-3 fill-current" />
                      Capa
                    </span>
                  )}
                </div>

                <div className="space-y-2 p-2.5">
                  <input
                    type="text"
                    value={item.alt}
                    onChange={(e) => handleUpdateItemAlt(idx, e.target.value)}
                    placeholder="Descrição alt da imagem..."
                    className="w-full rounded-lg border border-white/10 bg-[#141416] px-2.5 py-1.5 text-[11px] text-neutral-200 placeholder:text-neutral-500 focus:border-[#FF6900] focus:outline-none"
                  />

                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        className="rounded-lg border border-white/10 p-1.5 text-neutral-300 hover:border-[#FF6900] disabled:opacity-30"
                        title="Mover para esquerda"
                        aria-label="Mover imagem para esquerda"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === gallery.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        className="rounded-lg border border-white/10 p-1.5 text-neutral-300 hover:border-[#FF6900] disabled:opacity-30"
                        title="Mover para direita"
                        aria-label="Mover imagem para direita"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      {!isCover && (
                        <button
                          type="button"
                          onClick={() => handleSetAsCover(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-[10px] font-medium text-neutral-200 hover:border-[#FF6900] hover:text-[#FF6900]"
                        >
                          <Check className="h-3 w-3" />
                          <span>Capa</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemove(idx)}
                        className="rounded-lg border border-red-500/25 p-1.5 text-red-400 hover:bg-red-500/15"
                        title="Remover imagem"
                        aria-label="Remover imagem"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
