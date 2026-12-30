import { useEffect, useState, type FormEvent } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from 'firebase/firestore';
import { ArrowLeft, Check, Images, LogOut, Plus, Save, Trash2, Users, BookOpen } from 'lucide-react';
import { db } from '../../lib/firebase';
import {
  DEFAULT_BIRTHDAY_CONTENT,
  normalizeContent,
  type BirthdayContent,
  type ChatMessage,
} from '../../lib/content';

import type { PhotosMap } from '../../lib/photos';
import { PhotosManager } from './PhotosManager';

interface AllowedEntry {
  email: string;
  name: string;
  addedAt: Timestamp | null;
}

interface AdminPageProps {
  adminEmail: string;
  photos: PhotosMap;
  onBackToSite: () => void;
  onSignOut: () => void;
}

export function AdminPage({ adminEmail, photos, onBackToSite, onSignOut }: AdminPageProps) {
  const [tab, setTab] = useState<'guests' | 'photos' | 'content'>('guests');

  // Guest allowlist state
  const [guests, setGuests] = useState<AllowedEntry[]>([]);
  const [loadingGuests, setLoadingGuests] = useState(true);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [addingGuest, setAddingGuest] = useState(false);
  const [confirmRemoveEmail, setConfirmRemoveEmail] = useState<string | null>(null);
  const [guestStatus, setGuestStatus] = useState<string | null>(null);
  const [guestError, setGuestError] = useState<string | null>(null);

  // Content editor state
  const [draft, setDraft] = useState<BirthdayContent>(DEFAULT_BIRTHDAY_CONTENT);
  const [loadingContent, setLoadingContent] = useState(true);
  const [contentExists, setContentExists] = useState(false);
  const [savingContent, setSavingContent] = useState(false);
  const [contentStatus, setContentStatus] = useState<string | null>(null);
  const [contentError, setContentError] = useState<string | null>(null);

  // Live subscription to allowed guests
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'allowed'),
      (snap) => {
        const list: AllowedEntry[] = snap.docs
          .map((d) => {
            const data = d.data() as { name?: string; addedAt?: Timestamp | null };
            return {
              email: d.id,
              name: typeof data.name === 'string' && data.name.trim() ? data.name : d.id,
              addedAt: data.addedAt ?? null,
            };
          })
          .sort((a, b) => (b.addedAt?.toMillis() ?? 0) - (a.addedAt?.toMillis() ?? 0));
        setGuests(list);
        setLoadingGuests(false);
      },
      (err) => {
        setGuestError(err.message);
        setLoadingGuests(false);
      },
    );
    return unsub;
  }, []);

  // Load content/main once
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const snap = await getDoc(doc(db, 'content', 'main'));
        if (!active) return;
        if (snap.exists()) {
          setContentExists(true);
          setDraft(normalizeContent(snap.data() as Record<string, unknown>));
        } else {
          setContentExists(false);
          setDraft(DEFAULT_BIRTHDAY_CONTENT);
        }
      } catch (err) {
        if (!active) return;
        setContentError(err instanceof Error ? err.message : 'Unable to load content.');
      } finally {
        if (active) setLoadingContent(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleAddGuest = async (e: FormEvent) => {
    e.preventDefault();
    const email = newEmail.trim().toLowerCase();
    const name = newName.trim() || email.split('@')[0] || 'Guest';
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setGuestError('Please enter a valid email address.');
      return;
    }
    setGuestError(null);
    setGuestStatus(null);
    setAddingGuest(true);
    try {
      await setDoc(doc(db, 'allowed', email), {
        name,
        addedAt: serverTimestamp(),
      });
      setNewEmail('');
      setNewName('');
      setGuestStatus(`Added ${email}.`);
    } catch (err) {
      setGuestError(err instanceof Error ? err.message : 'Could not add email.');
    } finally {
      setAddingGuest(false);
    }
  };

  const handleRemoveGuest = async (email: string) => {
    setGuestError(null);
    setGuestStatus(null);
    try {
      await deleteDoc(doc(db, 'allowed', email));
      setConfirmRemoveEmail(null);
      setGuestStatus(`Removed ${email}. Their access has been revoked.`);
    } catch (err) {
      setGuestError(err instanceof Error ? err.message : 'Could not remove email.');
    }
  };

  const handleSaveContent = async (e: FormEvent) => {
    e.preventDefault();
    setContentError(null);
    setContentStatus(null);
    setSavingContent(true);
    try {
      await setDoc(doc(db, 'content', 'main'), {
        ...draft,
        reasons: draft.reasons.map((r) => r.trim()).filter(Boolean),
        thingsAboutTahu: draft.thingsAboutTahu.map((r) => r.trim()).filter(Boolean),
        promises: draft.promises.map((r) => r.trim()).filter(Boolean),
        chatMessages: draft.chatMessages.filter((m) => m.text.trim().length > 0),
        updatedAt: serverTimestamp(),
      });
      setContentExists(true);
      setContentStatus('Saved! Everyone with access will see these updates immediately.');
    } catch (err) {
      setContentError(err instanceof Error ? err.message : 'Could not save content.');
    } finally {
      setSavingContent(false);
    }
  };

  const updateArrayItem = (
    key: 'polaroidCaptions' | 'polaroidNotes' | 'galleryCaptions' | 'photoDiaryNotes',
    index: number,
    value: string,
  ) => {
    setDraft((prev) => {
      const next = [...prev[key]];
      next[index] = value;
      return { ...prev, [key]: next };
    });
  };

  const updateChatMessage = (index: number, patch: Partial<ChatMessage>) => {
    setDraft((prev) => {
      const next = [...prev.chatMessages];
      next[index] = { ...next[index], ...patch };
      return { ...prev, chatMessages: next };
    });
  };

  const inputCls =
    'w-full px-3.5 py-2.5 text-sm bg-[#22101f] border border-[#f7f0ee]/20 rounded-xl text-[#f7f0ee] placeholder:text-[#f7f0ee]/40 focus:outline-none focus:border-[#f0ac3c]';
  const labelCls = 'block text-xs font-medium text-[#f0ac3c] mb-1.5';

  return (
    <div className="min-h-screen bg-[#22101f] text-[#f7f0ee] pb-16">
      <header className="sticky top-0 z-30 bg-[#22101f]/95 backdrop-blur-md border-b border-[#f7f0ee]/10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 min-h-[44px] px-2 -ml-2 text-sm text-[#f7f0ee]/85 hover:text-[#f0ac3c] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>View site</span>
          </button>
          <span className="font-display text-base font-semibold text-[#f7f0ee] truncate">
            Admin
          </span>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-2 -mr-2 text-xs text-[#f7f0ee]/70 hover:text-[#f7f0ee] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#f7f0ee]">
            The Fairytale of Tahu
          </h1>
          <p className="text-xs text-[#f7f0ee]/60">
            Admin account: {adminEmail}
          </p>
        </div>

        {/* Tab switch */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#2f172b] border border-[#f7f0ee]/10">
          <button
            type="button"
            onClick={() => setTab('guests')}
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
              tab === 'guests'
                ? 'bg-[#7d1f46] text-[#f7f0ee]'
                : 'text-[#f7f0ee]/65 hover:text-[#f7f0ee]'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Guests</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('photos')}
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
              tab === 'photos'
                ? 'bg-[#7d1f46] text-[#f7f0ee]'
                : 'text-[#f7f0ee]/65 hover:text-[#f7f0ee]'
            }`}
          >
            <Images className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Photos</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('content')}
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
              tab === 'content'
                ? 'bg-[#7d1f46] text-[#f7f0ee]'
                : 'text-[#f7f0ee]/65 hover:text-[#f7f0ee]'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Story</span>
          </button>
        </div>

        {tab === 'photos' ? (
          <PhotosManager photos={photos} />
        ) : tab === 'guests' ? (
          <div className="space-y-6">
            <form
              onSubmit={handleAddGuest}
              className="bg-[#2f172b] border border-[#f7f0ee]/10 rounded-2xl p-5 space-y-4"
            >
              <h2 className="font-display text-lg text-[#f7f0ee]">Invite a guest</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="guest-name" className={labelCls}>
                    Name
                  </label>
                  <input
                    id="guest-name"
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Tahita (Tahu)"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="guest-email" className={labelCls}>
                    Google Email
                  </label>
                  <input
                    id="guest-email"
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="someone@gmail.com"
                    className={inputCls}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={addingGuest}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#f0ac3c] hover:bg-[#f6c978] disabled:opacity-60 text-[#22101f] text-sm font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {addingGuest ? 'Adding...' : 'Add to allowed list'}
              </button>

              {guestStatus && (
                <p className="text-xs text-[#f0ac3c] flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  {guestStatus}
                </p>
              )}
              {guestError && (
                <p role="alert" className="text-xs text-[#f7f0ee] bg-[#7d1f46]/70 rounded-lg px-3 py-2">
                  {guestError}
                </p>
              )}
            </form>

            <section className="bg-[#2f172b] border border-[#f7f0ee]/10 rounded-2xl divide-y divide-[#f7f0ee]/10">
              <div className="px-5 py-4 flex items-center justify-between">
                <h2 className="font-display text-lg text-[#f7f0ee]">Allowed emails</h2>
                <span className="text-xs text-[#f7f0ee]/55 tabular-nums">{guests.length}</span>
              </div>

              {loadingGuests ? (
                <p className="p-5 text-sm text-[#f7f0ee]/60">Loading guest list...</p>
              ) : guests.length === 0 ? (
                <p className="p-5 text-sm text-[#f7f0ee]/60">
                  Only you ({adminEmail}) can view the site right now. Add Tahu’s email above when you are ready.
                </p>
              ) : (
                guests.map((guest) => (
                  <div
                    key={guest.email}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#f7f0ee] truncate">{guest.name}</p>
                      <p className="text-xs text-[#f7f0ee]/65 break-all">{guest.email}</p>
                      {guest.addedAt && (
                        <p className="text-[11px] text-[#f7f0ee]/45 mt-0.5 tabular-nums">
                          Added {guest.addedAt.toDate().toLocaleDateString()}
                        </p>
                      )}
                    </div>

                    {confirmRemoveEmail === guest.email ? (
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-[#f7f0ee]/70">Remove access?</span>
                        <button
                          type="button"
                          onClick={() => void handleRemoveGuest(guest.email)}
                          className="min-h-[40px] px-3 rounded-lg bg-[#7d1f46] text-[#f7f0ee] text-xs font-semibold hover:bg-[#9b2757] cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveEmail(null)}
                          className="min-h-[40px] px-3 rounded-lg border border-[#f7f0ee]/20 text-xs text-[#f7f0ee]/80 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveEmail(guest.email)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg text-xs text-[#f7f0ee]/70 hover:text-[#f7f0ee] hover:bg-[#7d1f46]/50 transition-colors cursor-pointer shrink-0 self-start sm:self-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    )}
                  </div>
                ))
              )}
            </section>
          </div>
        ) : loadingContent ? (
          <div className="bg-[#2f172b] border border-[#f7f0ee]/10 rounded-2xl p-6 text-sm text-[#f7f0ee]/65">
            Loading story content...
          </div>
        ) : (
          <form onSubmit={handleSaveContent} className="space-y-6">
            {!contentExists && (
              <div className="bg-[#7d1f46]/35 border border-[#f0ac3c]/30 rounded-2xl p-4 text-sm text-[#f7f0ee]">
                No saved content yet — the fields below are pre-filled with warm placeholder text. Edit whatever you like and tap <strong>Save all changes</strong>.
              </div>
            )}

            {/* Opening & Polaroids */}
            <section className="bg-[#2f172b] border border-[#f7f0ee]/10 rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-lg text-[#f7f0ee]">Opening & Butterflies</h2>
              <div>
                <label className={labelCls}>Hero subtitle</label>
                <input
                  type="text"
                  value={draft.heroSubtitle}
                  onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Photo ribbon caption</label>
                <input
                  type="text"
                  value={draft.ribbonCaption}
                  onChange={(e) => setDraft({ ...draft, ribbonCaption: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Butterfly reward message (after all 5)</label>
                <input
                  type="text"
                  value={draft.butterflyWinMessage}
                  onChange={(e) => setDraft({ ...draft, butterflyWinMessage: e.target.value })}
                  className={inputCls}
                />
              </div>
            </section>

            {/* Six Polaroids */}
            <section className="bg-[#2f172b] border border-[#f7f0ee]/10 rounded-2xl p-5 space-y-5">
              <h2 className="font-display text-lg text-[#f7f0ee]">Six Polaroids & Love Notes</h2>
              {draft.polaroidCaptions.map((caption, i) => (
                <div key={i} className="space-y-2 pb-4 border-b border-[#f7f0ee]/10 last:border-0 last:pb-0">
                  <p className="text-xs text-[#f7f0ee]/55">Polaroid {i + 1} (photo {i + 1}.jpg)</p>
                  <input
                    type="text"
                    value={caption}
                    onChange={(e) => updateArrayItem('polaroidCaptions', i, e.target.value)}
                    placeholder={`Caption ${i + 1}`}
                    className={inputCls}
                  />
                  <textarea
                    rows={2}
                    value={draft.polaroidNotes[i] || ''}
                    onChange={(e) => updateArrayItem('polaroidNotes', i, e.target.value)}
                    placeholder={`Love note revealed when tapped...`}
                    className={inputCls}
                  />
                </div>
              ))}
            </section>

            {/* Magazine */}
            <section className="bg-[#2f172b] border border-[#f7f0ee]/10 rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-lg text-[#f7f0ee]">TAHU Magazine (10 Pages)</h2>
              <div>
                <label className={labelCls}>Cover subtitle</label>
                <input
                  type="text"
                  value={draft.magazineSubtitle}
                  onChange={(e) => setDraft({ ...draft, magazineSubtitle: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Why I love you (one reason per line)</label>
                <textarea
                  rows={5}
                  value={draft.reasons.join('\n')}
                  onChange={(e) => setDraft({ ...draft, reasons: e.target.value.split('\n') })}
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-1 gap-3">
                <label className={labelCls}>Her smile — heading & paragraph</label>
                <input
                  type="text"
                  value={draft.herSmileTitle}
                  onChange={(e) => setDraft({ ...draft, herSmileTitle: e.target.value })}
                  className={inputCls}
                />
                <textarea
                  rows={3}
                  value={draft.herSmileBody}
                  onChange={(e) => setDraft({ ...draft, herSmileBody: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-1 gap-3">
                <label className={labelCls}>Us — heading & paragraph</label>
                <input
                  type="text"
                  value={draft.usTitle}
                  onChange={(e) => setDraft({ ...draft, usTitle: e.target.value })}
                  className={inputCls}
                />
                <textarea
                  rows={3}
                  value={draft.usBody}
                  onChange={(e) => setDraft({ ...draft, usBody: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Things about Tahu (one per line)</label>
                <textarea
                  rows={4}
                  value={draft.thingsAboutTahu.join('\n')}
                  onChange={(e) => setDraft({ ...draft, thingsAboutTahu: e.target.value.split('\n') })}
                  className={inputCls}
                />
              </div>
              <div className="space-y-2">
                <label className={labelCls}>A letter for you</label>
                <input
                  type="text"
                  value={draft.letterGreeting}
                  onChange={(e) => setDraft({ ...draft, letterGreeting: e.target.value })}
                  className={inputCls}
                />
                <textarea
                  rows={7}
                  value={draft.letterBody}
                  onChange={(e) => setDraft({ ...draft, letterBody: e.target.value })}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={draft.letterSignOff}
                  onChange={(e) => setDraft({ ...draft, letterSignOff: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Our promises (one per line)</label>
                <textarea
                  rows={4}
                  value={draft.promises.join('\n')}
                  onChange={(e) => setDraft({ ...draft, promises: e.target.value.split('\n') })}
                  className={inputCls}
                />
              </div>
              <div className="space-y-2">
                <label className={labelCls}>Photo diary notes (4 short captions)</label>
                {draft.photoDiaryNotes.map((note, i) => (
                  <input
                    key={i}
                    type="text"
                    value={note}
                    onChange={(e) => updateArrayItem('photoDiaryNotes', i, e.target.value)}
                    className={inputCls}
                  />
                ))}
              </div>
              <div>
                <label className={labelCls}>To many more (final page)</label>
                <textarea
                  rows={3}
                  value={draft.toManyMoreBody}
                  onChange={(e) => setDraft({ ...draft, toManyMoreBody: e.target.value })}
                  className={inputCls}
                />
              </div>
            </section>

            {/* Gallery Captions */}
            <section className="bg-[#2f172b] border border-[#f7f0ee]/10 rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-lg text-[#f7f0ee]">12 Gallery Captions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {draft.galleryCaptions.map((cap, i) => (
                  <div key={i}>
                    <label className="block text-[11px] text-[#f7f0ee]/55 mb-1">Photo {i + 1}.jpg</label>
                    <input
                      type="text"
                      value={cap}
                      onChange={(e) => updateArrayItem('galleryCaptions', i, e.target.value)}
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Lanyard & Birthday Wish */}
            <section className="bg-[#2f172b] border border-[#f7f0ee]/10 rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-lg text-[#f7f0ee]">ID Card & Birthday Wish</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>ID Card Title</label>
                  <input
                    type="text"
                    value={draft.lanyardTitle}
                    onChange={(e) => setDraft({ ...draft, lanyardTitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>ID Card Subtitle</label>
                  <input
                    type="text"
                    value={draft.lanyardSubtitle}
                    onChange={(e) => setDraft({ ...draft, lanyardSubtitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Birthday wish heading</label>
                <input
                  type="text"
                  value={draft.birthdayWishTitle}
                  onChange={(e) => setDraft({ ...draft, birthdayWishTitle: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Birthday wish message</label>
                <textarea
                  rows={4}
                  value={draft.birthdayWishBody}
                  onChange={(e) => setDraft({ ...draft, birthdayWishBody: e.target.value })}
                  className={inputCls}
                />
              </div>
            </section>

            {/* Chat Messages */}
            <section className="bg-[#2f172b] border border-[#f7f0ee]/10 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg text-[#f7f0ee]">Phone Chat Messages</h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      chatMessages: [
                        ...prev.chatMessages,
                        { sender: 'me', text: '', time: '12:02 AM' },
                      ],
                    }))
                  }
                  className="min-h-[38px] px-3 rounded-lg border border-[#f0ac3c]/40 text-xs text-[#f0ac3c] hover:bg-[#f0ac3c]/10 cursor-pointer"
                >
                  + Add message
                </button>
              </div>
              <div>
                <label className={labelCls}>Chat contact header</label>
                <input
                  type="text"
                  value={draft.chatHeader}
                  onChange={(e) => setDraft({ ...draft, chatHeader: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div className="space-y-3">
                {draft.chatMessages.map((msg, i) => (
                  <div key={i} className="p-3 rounded-xl bg-[#22101f]/70 border border-[#f7f0ee]/10 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateChatMessage(i, { sender: 'me' })}
                          className={`px-2.5 py-1 text-xs rounded-md cursor-pointer ${
                            msg.sender === 'me'
                              ? 'bg-[#7d1f46] text-[#f7f0ee]'
                              : 'text-[#f7f0ee]/60 hover:text-[#f7f0ee]'
                          }`}
                        >
                          Me
                        </button>
                        <button
                          type="button"
                          onClick={() => updateChatMessage(i, { sender: 'tahu' })}
                          className={`px-2.5 py-1 text-xs rounded-md cursor-pointer ${
                            msg.sender === 'tahu'
                              ? 'bg-[#f0ac3c] text-[#22101f] font-semibold'
                              : 'text-[#f7f0ee]/60 hover:text-[#f7f0ee]'
                          }`}
                        >
                          Tahu
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={msg.time}
                          onChange={(e) => updateChatMessage(i, { time: e.target.value })}
                          className="w-24 px-2 py-1 text-xs bg-[#2f172b] border border-[#f7f0ee]/15 rounded-md text-[#f7f0ee]"
                        />
                        <button
                          type="button"
                          aria-label="Delete message"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              chatMessages: prev.chatMessages.filter((_, idx) => idx !== i),
                            }))
                          }
                          className="p-1.5 text-[#f7f0ee]/50 hover:text-[#f7f0ee] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={msg.text}
                      onChange={(e) => updateChatMessage(i, { text: e.target.value })}
                      placeholder="Write a message..."
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
            </section>

            {contentStatus && (
              <p className="text-sm text-[#f0ac3c] flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                {contentStatus}
              </p>
            )}
            {contentError && (
              <p role="alert" className="text-sm text-[#f7f0ee] bg-[#7d1f46]/70 rounded-xl px-4 py-3">
                {contentError}
              </p>
            )}

            <button
              type="submit"
              disabled={savingContent}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#f0ac3c] hover:bg-[#f6c978] disabled:opacity-60 text-[#22101f] text-sm font-semibold transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              {savingContent ? 'Saving...' : 'Save all changes'}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
