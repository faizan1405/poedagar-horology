import { useState, type DragEvent } from 'react';
import { ArrowDown, ArrowUp, GripVertical, ImagePlus, Star, Trash2, Upload, X } from 'lucide-react';
import type { WatchEdition } from '../data/watches';

type WatchGalleryItem = WatchEdition['gallery'][number];

interface AdminProductModalProps {
  product: WatchEdition | null; // null = create new
  onClose: () => void;
  onSave: (payload: Partial<WatchEdition> & { id?: string }, isNew: boolean) => Promise<void>;
}

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

async function uploadImageFile(file: File): Promise<string> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error(`Unsupported file type (${file.type}). Use JPEG, PNG, or WebP.`);
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(`File "${file.name}" exceeds 2 MB limit.`);
  }
  const dataBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      const idx = res.indexOf(',');
      resolve(idx >= 0 ? res.slice(idx + 1) : res);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });

  const res = await fetch('/api/images', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mimeType: file.type, dataBase64 }),
  });
  const data = (await res.json()) as { url?: string; error?: string };
  if (!res.ok || !data.url) {
    throw new Error(data.error || 'Image upload failed');
  }
  return data.url;
}

export function AdminProductModal({ product, onClose, onSave }: AdminProductModalProps) {
  const isNew = !product;
  const [name, setName] = useState(product?.name ?? '');
  const [subtitle, setSubtitle] = useState(product?.subtitle ?? 'Date Aperture · Stainless Steel');
  const [tagline, setTagline] = useState(product?.tagline ?? '');
  const [editorialStory, setEditorialStory] = useState(product?.editorialStory ?? '');
  const [dialColor, setDialColor] = useState(product?.dialColor ?? '');
  const [bezelFinish, setBezelFinish] = useState(product?.bezelFinish ?? 'Polished Stainless Steel');
  const [braceletFinish, setBraceletFinish] = useState(product?.braceletFinish ?? 'Multi-Link Stainless Steel');
  const [accentHex, setAccentHex] = useState(product?.accentHex ?? '#B8924A');
  const [priceRupees, setPriceRupees] = useState(Math.round((product?.pricePaise ?? 100000) / 100));
  const [discountRupees, setDiscountRupees] = useState(Math.round((product?.discountPaise ?? 0) / 100));
  const [stockQty, setStockQty] = useState(product?.stockQty ?? 10);
  const [isArchived, setIsArchived] = useState(product?.isArchived ?? false);
  const [seoTitle, setSeoTitle] = useState((product as { seoTitle?: string } | null)?.seoTitle ?? '');
  const [seoDescription, setSeoDescription] = useState((product as { seoDescription?: string } | null)?.seoDescription ?? '');
  const [seoKeywords, setSeoKeywords] = useState((product as { seoKeywords?: string } | null)?.seoKeywords ?? '');

  const [primaryImage, setPrimaryImage] = useState(product?.image ?? '/assets/watch-gold-front.jpg');
  const [gallery, setGallery] = useState<WatchGalleryItem[]>(
    product?.gallery?.length
      ? product.gallery
      : [{ id: 'studio-front', src: '/assets/watch-gold-front.jpg', label: '01 · Studio Front', alt: 'POEDAGAR Studio Front' }]
  );
  const [specs, setSpecs] = useState(
    product?.specs?.length
      ? product.specs
      : [
          { label: 'Case Diameter', value: '41 mm' },
          { label: 'Water Resistance', value: '30M (3 ATM)' },
        ]
  );

  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUploadMultiple = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      const added: WatchGalleryItem[] = [];
      for (let i = 0; i < files.length; i += 1) {
        const url = await uploadImageFile(files[i]);
        added.push({
          id: `img-${Date.now()}-${i}`,
          src: url,
          label: `0${gallery.length + added.length + 1} · Studio View`,
          alt: files[i].name.replace(/\.[^.]+$/, ''),
        });
      }
      const nextGallery = [...gallery, ...added];
      setGallery(nextGallery);
      if (!primaryImage && nextGallery[0]) {
        setPrimaryImage(nextGallery[0].src);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleReplaceImage = async (idx: number, files: FileList | null) => {
    if (!files || !files[0]) return;
    setError(null);
    setUploading(true);
    try {
      const newUrl = await uploadImageFile(files[0]);
      const oldSrc = gallery[idx]?.src;
      const next = gallery.map((item, i) => (i === idx ? { ...item, src: newUrl } : item));
      setGallery(next);
      if (primaryImage === oldSrc) {
        setPrimaryImage(newUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Replace failed');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = async (idx: number) => {
    const target = gallery[idx];
    const next = gallery.filter((_, i) => i !== idx);
    setGallery(next);
    if (primaryImage === target?.src) {
      setPrimaryImage(next[0]?.src ?? '');
    }
    if (target?.src.startsWith('/api/images?id=')) {
      const id = target.src.split('id=')[1];
      if (id) {
        await fetch(`/api/images?id=${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
      }
    }
  };

  const moveGalleryItem = (from: number, to: number) => {
    if (to < 0 || to >= gallery.length || from === to) return;
    const next = [...gallery];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setGallery(next);
  };

  const handleDrop = (targetIdx: number, e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (dragIdx !== null && dragIdx !== targetIdx) {
      moveGalleryItem(dragIdx, targetIdx);
    }
    setDragIdx(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Product name is required.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onSave(
        {
          id: product?.id,
          name: name.trim(),
          subtitle: subtitle.trim(),
          tagline: tagline.trim(),
          editorialStory: editorialStory.trim(),
          dialColor: dialColor.trim(),
          bezelFinish: bezelFinish.trim(),
          braceletFinish: braceletFinish.trim(),
          accentHex,
          pricePaise: Math.max(0, Math.round(priceRupees * 100)),
          discountPaise: Math.max(0, Math.round(discountRupees * 100)),
          isDemoPrice: false,
          stockQty: Math.max(0, Math.round(stockQty)),
          isArchived,
          image: primaryImage || gallery[0]?.src || '/assets/watch-gold-front.jpg',
          gallery,
          specs: specs.filter((s) => s.label.trim() && s.value.trim()),
          ...(seoTitle.trim() ? { seoTitle: seoTitle.trim() } : {}),
          ...(seoDescription.trim() ? { seoDescription: seoDescription.trim() } : {}),
          ...(seoKeywords.trim() ? { seoKeywords: seoKeywords.trim() } : {}),
        } as Partial<WatchEdition> & { id?: string },
        isNew
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-white/15 bg-[#1C1C21] p-6 text-[#F6F2EA] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <div className="font-mono-tech text-xs tracking-[0.2em] text-[#C9A96E] uppercase">
              {isNew ? 'Create Edition' : `Edit · ${product.name}`}
            </div>
            <h2 className="font-display mt-1 text-2xl">
              {isNew ? 'New Timepiece Edition' : 'Product & Gallery Manager'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-white/15 p-2 text-[#D8D2C7] hover:border-[#C9A96E] hover:text-white"
            aria-label="Close product modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="font-mono-tech text-xs text-[#D8D2C7]/70 uppercase">Product Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F6F2EA]"
              />
            </div>
            <div>
              <label className="font-mono-tech text-xs text-[#D8D2C7]/70 uppercase">Subtitle</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F6F2EA]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="font-mono-tech text-xs text-[#D8D2C7]/70 uppercase">Tagline</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F6F2EA]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="font-mono-tech text-xs text-[#D8D2C7]/70 uppercase">Editorial Description</label>
              <textarea
                rows={3}
                value={editorialStory}
                onChange={(e) => setEditorialStory(e.target.value)}
                className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F6F2EA]"
              />
            </div>
          </div>

          {/* Pricing & Inventory */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="font-mono-tech text-xs text-[#D8D2C7]/70 uppercase">Price (₹)</label>
              <input
                type="number"
                min={0}
                value={priceRupees}
                onChange={(e) => setPriceRupees(Number(e.target.value))}
                className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F6F2EA]"
              />
            </div>
            <div>
              <label className="font-mono-tech text-xs text-[#D8D2C7]/70 uppercase">Discount (₹)</label>
              <input
                type="number"
                min={0}
                value={discountRupees}
                onChange={(e) => setDiscountRupees(Number(e.target.value))}
                className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F6F2EA]"
              />
            </div>
            <div>
              <label className="font-mono-tech text-xs text-[#D8D2C7]/70 uppercase">Stock Qty</label>
              <input
                type="number"
                min={0}
                value={stockQty}
                onChange={(e) => setStockQty(Number(e.target.value))}
                className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F6F2EA]"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-[#D8D2C7]">
                <input
                  type="checkbox"
                  checked={isArchived}
                  onChange={(e) => setIsArchived(e.target.checked)}
                />
                Archived (Hidden)
              </label>
            </div>
          </div>

          {/* Finishes */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="font-mono-tech text-xs text-[#D8D2C7]/70 uppercase">Dial Color</label>
              <input
                type="text"
                value={dialColor}
                onChange={(e) => setDialColor(e.target.value)}
                className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F6F2EA]"
              />
            </div>
            <div>
              <label className="font-mono-tech text-xs text-[#D8D2C7]/70 uppercase">Bezel Finish</label>
              <input
                type="text"
                value={bezelFinish}
                onChange={(e) => setBezelFinish(e.target.value)}
                className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F6F2EA]"
              />
            </div>
            <div>
              <label className="font-mono-tech text-xs text-[#D8D2C7]/70 uppercase">Bracelet</label>
              <input
                type="text"
                value={braceletFinish}
                onChange={(e) => setBraceletFinish(e.target.value)}
                className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F6F2EA]"
              />
            </div>
            <div>
              <label className="font-mono-tech text-xs text-[#D8D2C7]/70 uppercase">Accent Hex</label>
              <input
                type="text"
                value={accentHex}
                onChange={(e) => setAccentHex(e.target.value)}
                className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F6F2EA]"
              />
            </div>
          </div>

          {/* Gallery & Image Upload */}
          <div className="border border-white/10 bg-[#141418] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono-tech text-xs tracking-[0.16em] text-[#C9A96E] uppercase">
                  Product Gallery & Primary Image
                </div>
                <p className="mt-1 text-xs text-[#D8D2C7]/70">
                  Drag to reorder, upload JPEG/PNG/WebP (max 2 MB), replace, remove, or set primary image.
                </p>
              </div>
              <label className="font-mono-tech inline-flex cursor-pointer items-center gap-2 border border-[#C9A96E] bg-[#C9A96E]/10 px-3.5 py-2 text-xs text-[#C9A96E] uppercase hover:bg-[#C9A96E] hover:text-[#17171A]">
                <ImagePlus className="h-4 w-4" />
                {uploading ? 'Uploading...' : 'Upload Images'}
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => handleUploadMultiple(e.target.files)}
                />
              </label>
            </div>

            <div className="mt-4 space-y-3">
              {gallery.map((item, idx) => {
                const isPrimary = primaryImage === item.src;
                return (
                  <div
                    key={`${item.src}-${idx}`}
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDrop(idx, e)}
                    className={`flex flex-wrap items-center gap-3 border p-3 ${
                      isPrimary ? 'border-[#C9A96E] bg-[#C9A96E]/5' : 'border-white/10 bg-[#0A0A0B]'
                    }`}
                  >
                    <GripVertical className="h-4 w-4 cursor-grab text-[#D8D2C7]/50" />
                    <img src={item.src} alt={item.label} className="h-14 w-14 object-cover" />
                    <div className="min-w-[180px] flex-1 space-y-1.5">
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) =>
                          setGallery(gallery.map((g, i) => (i === idx ? { ...g, label: e.target.value } : g)))
                        }
                        placeholder="Label"
                        className="w-full border border-white/10 bg-[#17171A] px-2.5 py-1 text-xs text-[#F6F2EA]"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(item.src)}
                        className={`inline-flex items-center gap-1 border px-2.5 py-1.5 text-xs ${
                          isPrimary
                            ? 'border-[#C9A96E] bg-[#C9A96E] text-[#17171A]'
                            : 'border-white/15 text-[#D8D2C7] hover:border-[#C9A96E]'
                        }`}
                      >
                        <Star className="h-3 w-3" />
                        {isPrimary ? 'Primary' : 'Set Primary'}
                      </button>
                      <label className="inline-flex cursor-pointer items-center gap-1 border border-white/15 px-2.5 py-1.5 text-xs text-[#D8D2C7] hover:border-[#C9A96E]">
                        <Upload className="h-3 w-3" />
                        Replace
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => handleReplaceImage(idx, e.target.files)}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => moveGalleryItem(idx, idx - 1)}
                        disabled={idx === 0}
                        className="border border-white/15 p-1.5 text-[#D8D2C7] disabled:opacity-30"
                        aria-label="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveGalleryItem(idx, idx + 1)}
                        disabled={idx === gallery.length - 1}
                        className="border border-white/15 p-1.5 text-[#D8D2C7] disabled:opacity-30"
                        aria-label="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        className="border border-red-400/30 p-1.5 text-red-300 hover:bg-red-500/20"
                        aria-label="Remove image"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Specifications */}
          <div className="border border-white/10 bg-[#141418] p-4">
            <div className="flex items-center justify-between">
              <div className="font-mono-tech text-xs tracking-[0.16em] text-[#C9A96E] uppercase">
                Specifications
              </div>
              <button
                type="button"
                onClick={() => setSpecs([...specs, { label: '', value: '' }])}
                className="font-mono-tech border border-white/15 px-3 py-1 text-xs text-[#F6F2EA] hover:border-[#C9A96E]"
              >
                + Add Spec
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {specs.map((spec, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={spec.label}
                    onChange={(e) =>
                      setSpecs(specs.map((s, i) => (i === idx ? { ...s, label: e.target.value } : s)))
                    }
                    placeholder="Spec Label (e.g. Case Diameter)"
                    className="w-1/2 border border-white/15 bg-[#0A0A0B] px-3 py-1.5 text-xs text-[#F6F2EA]"
                  />
                  <input
                    type="text"
                    value={spec.value}
                    onChange={(e) =>
                      setSpecs(specs.map((s, i) => (i === idx ? { ...s, value: e.target.value } : s)))
                    }
                    placeholder="Value (e.g. 41 mm)"
                    className="w-1/2 border border-white/15 bg-[#0A0A0B] px-3 py-1.5 text-xs text-[#F6F2EA]"
                  />
                  <button
                    type="button"
                    onClick={() => setSpecs(specs.filter((_, i) => i !== idx))}
                    className="border border-red-400/30 p-1.5 text-red-300"
                    aria-label="Remove spec"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* SEO Metadata */}
          <div className="border border-white/10 bg-[#141418] p-4">
            <div className="font-mono-tech text-xs tracking-[0.16em] text-[#C9A96E] uppercase">
              SEO Metadata
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="font-mono-tech text-xs text-[#D8D2C7]/70 uppercase">SEO Title</label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="POEDAGAR Midnight Blue 50M Watch"
                  className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3 py-1.5 text-xs text-[#F6F2EA]"
                />
              </div>
              <div>
                <label className="font-mono-tech text-xs text-[#D8D2C7]/70 uppercase">SEO Keywords</label>
                <input
                  type="text"
                  value={seoKeywords}
                  onChange={(e) => setSeoKeywords(e.target.value)}
                  placeholder="poedagar, quartz watch, 50m waterproof"
                  className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3 py-1.5 text-xs text-[#F6F2EA]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-mono-tech text-xs text-[#D8D2C7]/70 uppercase">SEO Description</label>
                <input
                  type="text"
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Corrosion-resistant stainless steel, 5 ATM water resistance..."
                  className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3 py-1.5 text-xs text-[#F6F2EA]"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="font-mono-tech border border-white/15 px-5 py-2.5 text-xs tracking-[0.14em] text-[#D8D2C7] uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="font-mono-tech bg-[#C9A96E] px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-[#17171A] uppercase hover:bg-[#D8BA82] disabled:opacity-50"
            >
              {saving ? 'Saving...' : isNew ? 'Create Product' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
