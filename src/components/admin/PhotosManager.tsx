import { useRef, useState } from 'react';
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Check, Link2, Loader2, Trash2, Upload } from 'lucide-react';
import { db } from '../../lib/firebase';
import {
  PHOTO_SLOT_LABELS,
  compressImageToDataUrl,
  isValidExternalPhotoUrl,
  type PhotosMap,
} from '../../lib/photos';
import { PhotoFrame } from '../PhotoFrame';

interface PhotosManagerProps {
  photos: PhotosMap;
}

export function PhotosManager({ photos }: PhotosManagerProps) {
  const [busySlot, setBusySlot] = useState<number | null>(null);
  const [urlInputs, setUrlInputs] = useState<Record<number, string>>({});
  const [openUrlSlot, setOpenUrlSlot] = useState<number | null>(null);
  const [statusBySlot, setStatusBySlot] = useState<Record<number, string>>({});
  const [errorBySlot, setErrorBySlot] = useState<Record<number, string>>({});
  const fileInputsRef = useRef<Record<number, HTMLInputElement | null>>({});

  const setSlotMessage = (slot: number, ok?: string, err?: string) => {
    setStatusBySlot((prev) => ({ ...prev, [slot]: ok || '' }));
    setErrorBySlot((prev) => ({ ...prev, [slot]: err || '' }));
  };

  const handleFileSelected = async (slot: number, file: File | undefined) => {
    if (!file) return;
    setBusySlot(slot);
    setSlotMessage(slot);
    try {
      const { dataUrl, approxKb } = await compressImageToDataUrl(file);
      await setDoc(doc(db, 'content', `photo_${slot}`), {
        dataUrl,
        updatedAt: serverTimestamp(),
      });
      setSlotMessage(slot, `Saved (${approxKb} KB)`);
    } catch (err) {
      setSlotMessage(
        slot,
        undefined,
        err instanceof Error ? err.message : 'Could not upload this photo.',
      );
    } finally {
      setBusySlot(null);
      const inputEl = fileInputsRef.current[slot];
      if (inputEl) inputEl.value = '';
    }
  };

  const handleSaveUrl = async (slot: number) => {
    const raw = (urlInputs[slot] || '').trim();
    if (!isValidExternalPhotoUrl(raw)) {
      setSlotMessage(slot, undefined, 'Enter a valid https:// or http:// image link.');
      return;
    }
    setBusySlot(slot);
    setSlotMessage(slot);
    try {
      await setDoc(doc(db, 'content', `photo_${slot}`), {
        dataUrl: raw,
        updatedAt: serverTimestamp(),
      });
      setOpenUrlSlot(null);
      setUrlInputs((prev) => ({ ...prev, [slot]: '' }));
      setSlotMessage(slot, 'Link saved');
    } catch (err) {
      setSlotMessage(
        slot,
        undefined,
        err instanceof Error ? err.message : 'Could not save this image link.',
      );
    } finally {
      setBusySlot(null);
    }
  };

  const handleRemovePhoto = async (slot: number) => {
    setBusySlot(slot);
    setSlotMessage(slot);
    try {
      await deleteDoc(doc(db, 'content', `photo_${slot}`));
      setSlotMessage(slot, 'Removed');
    } catch (err) {
      setSlotMessage(
        slot,
        undefined,
        err instanceof Error ? err.message : 'Could not remove this photo.',
      );
    } finally {
      setBusySlot(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-[#2f172b] border border-[#f0ac3c]/25 rounded-2xl p-4 text-sm leading-relaxed text-[#f7f0ee]/85">
        Upload photos straight from your phone or computer — they are automatically resized and saved privately in Firebase so only invited guests can view them. You can also paste an image link for any slot.
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Array.from({ length: 12 }, (_, idx) => {
          const slot = idx + 1;
          const isBusy = busySlot === slot;
          const hasCustom = Boolean(photos[slot]);
          const status = statusBySlot[slot];
          const error = errorBySlot[slot];

          return (
            <div
              key={slot}
              className="bg-[#2f172b] border border-[#f7f0ee]/10 rounded-2xl p-4 space-y-3"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-20 h-24 rounded-xl overflow-hidden bg-[#22101f] border border-[#f0ac3c]/20 shrink-0">
                  <PhotoFrame
                    index={slot}
                    alt={`Photo ${slot}`}
                    caption={`#${slot}`}
                    overrideSrc={photos[slot]}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-[#f7f0ee]">
                      Photo {slot}
                    </h3>
                    {hasCustom && (
                      <span className="text-[11px] text-[#f0ac3c]">Saved</span>
                    )}
                  </div>
                  <p className="text-xs text-[#f7f0ee]/60 leading-snug">
                    {PHOTO_SLOT_LABELS[slot]}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <input
                      ref={(el) => {
                        fileInputsRef.current[slot] = el;
                      }}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => void handleFileSelected(slot, e.target.files?.[0])}
                    />
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => fileInputsRef.current[slot]?.click()}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-lg bg-[#f0ac3c] hover:bg-[#f6c978] disabled:opacity-60 text-[#22101f] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {isBusy ? 'Saving...' : hasCustom ? 'Replace' : 'Upload'}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setOpenUrlSlot(openUrlSlot === slot ? null : slot)}
                      aria-label={`Paste link for photo ${slot}`}
                      className="inline-flex items-center justify-center gap-1 min-h-[40px] px-2.5 rounded-lg border border-[#f7f0ee]/20 text-xs text-[#f7f0ee]/80 hover:bg-[#f7f0ee]/10 transition-colors cursor-pointer"
                    >
                      <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Link
                    </button>

                    {hasCustom && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleRemovePhoto(slot)}
                        aria-label={`Remove photo ${slot}`}
                        className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg border border-[#f7f0ee]/15 text-[#f7f0ee]/65 hover:text-[#f7f0ee] hover:bg-[#7d1f46]/55 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {openUrlSlot === slot && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="url"
                    value={urlInputs[slot] || ''}
                    onChange={(e) =>
                      setUrlInputs((prev) => ({ ...prev, [slot]: e.target.value }))
                    }
                    placeholder="https://example.com/photo.jpg"
                    className="flex-1 min-w-0 px-3 py-2 text-xs bg-[#22101f] border border-[#f7f0ee]/20 rounded-lg text-[#f7f0ee] placeholder:text-[#f7f0ee]/40 focus:outline-none focus:border-[#f0ac3c]"
                  />
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleSaveUrl(slot)}
                    className="min-h-[38px] px-3 rounded-lg bg-[#7d1f46] text-[#f7f0ee] text-xs font-semibold hover:bg-[#9b2757] shrink-0 cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              )}

              {status && (
                <p className="text-xs text-[#f0ac3c] flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  {status}
                </p>
              )}
              {error && (
                <p role="alert" className="text-xs text-[#f7f0ee] bg-[#7d1f46]/70 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
