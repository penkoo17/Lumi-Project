import { useState } from 'react';
import { loadVoicePersona, saveVoicePersona } from '../../lib/voicePreference';
import type { VoicePersona } from '../../services/voice';
import { Award, BookOpen, Calendar, Camera, CheckCircle2, Pencil, Sparkles, Trash2, X } from 'lucide-react';
import type { EducationLevel } from '../../types';
import { getAverageScore, getLatestAttempt, getTotalAttempts } from '../../lib/progress';
import { useLearning } from '../../state/learning-context';
import { useToast } from '../../components/toast/toast-context';
import { Button } from '../../components/ui/Button';
import { OceanSurfaceBg } from '../../components/ui/OceanSurfaceBg';
import { DEFAULT_AVATAR, SeaAvatar, SeaAvatarPicker } from '../../components/ui/SeaAvatar';
import { JellyfishMotif, WhaleMotif } from '../../components/ui/SeaMotifs';
import { ProfileForm } from './ProfileForm';

const ADAPTATION_SUMMARY: Record<
  EducationLevel,
  { badge: string; style: string; focus: string }
> = {
  TK: {
    badge: 'Penjelajah Kecil',
    style: 'Kalimat pendek, ceria, dan tanpa istilah rumit.',
    focus: 'Analogi mainan, hewan, dan cerita seru di rumah.',
  },
  SD: {
    badge: 'Penyelam Dasar',
    style: 'Bahasa ringan sehari-hari yang gampang dibayangkan.',
    focus: 'Konsep inti dengan contoh kegiatan di sekolah dan rumah.',
  },
  SMP: {
    badge: 'Penjelajah Arus',
    style: 'Bahasa santai tapi runtut seperti belajar bareng mentor.',
    focus: 'Pengenalan istilah penting bertahap lewat contoh nyata.',
  },
  'SMA / SMK': {
    badge: 'Navigator Samudra',
    style: 'Bahasa natural dengan istilah teknis yang tepat dan aplikatif.',
    focus: 'Alur sebab-akibat, praktik kode/hitungan, dan studi kasus.',
  },
  'Lulus / Umum': {
    badge: 'Kapten Eksplorasi',
    style: 'Lugas, mengalir, dan langsung ke inti permasalahan.',
    focus: 'Pendalaman konsep fleksibel dan penerapan di dunia nyata.',
  },
};

export function ProfilePage() {
  const { profile, sessions, saveProfile, clearSessions } = useLearning();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [pickingAvatar, setPickingAvatar] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [voicePersona, setVoicePersona] = useState<VoicePersona>(loadVoicePersona);

  if (!profile) return null;

  const average = getAverageScore(sessions);
  const totalAttempts = getTotalAttempts(sessions);
  const bestScore = sessions.reduce<number | null>((best, session) => {
    const latest = getLatestAttempt(session);
    if (!latest) return best;
    return best === null ? latest.score : Math.max(best, latest.score);
  }, null);

  const joinedLabel = new Date(profile.createdAt).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const adaptation = ADAPTATION_SUMMARY[profile.educationLevel];

  return (
    <div className="relative h-full overflow-hidden">
      <OceanSurfaceBg />
      <div className="relative z-10 h-full overflow-y-auto">
        <div className="mx-auto max-w-5xl px-4 pt-6 pb-28 sm:px-6 md:px-10 md:py-10">
          {/* Identity Hero Card */}
          <section className="relative overflow-hidden rounded-3xl border border-neutral-200/80 bg-white/95 p-6 shadow-xs backdrop-blur-sm sm:p-8">
            <div className="pointer-events-none absolute -right-4 -bottom-4 text-sky-500 opacity-[0.12]">
              <WhaleMotif className="w-44 sm:w-56" />
            </div>

            <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4 sm:gap-5">
                <button
                  type="button"
                  onClick={() => {
                    setPickingAvatar((prev) => !prev);
                    setEditing(false);
                  }}
                  title="Ganti foto profil hewan laut"
                  className="group relative shrink-0 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <SeaAvatar
                    avatar={profile.avatar}
                    className="size-16 rounded-2xl shadow-sm transition group-hover:scale-[1.03] sm:size-20"
                  />
                  <span className="absolute -right-1.5 -bottom-1.5 grid size-6 place-items-center rounded-full border-2 border-white bg-[#111111] text-white shadow-xs transition group-hover:bg-sky-600">
                    <Camera className="size-3" />
                  </span>
                </button>

                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
                    <Sparkles className="size-3" />
                    {adaptation.badge}
                  </div>
                  <h1 className="mt-1.5 truncate text-2xl font-semibold tracking-tight text-[#111111] sm:text-[26px]">
                    {profile.name}
                  </h1>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500 sm:text-[13px]">
                    <span className="font-medium text-neutral-700">{profile.age} tahun</span>
                    <span className="hidden sm:inline">·</span>
                    <span className="inline-flex items-center gap-1 text-neutral-400">
                      <Calendar className="size-3.5" />
                      Sejak {joinedLabel}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                variant={editing ? 'ghost' : 'secondary'}
                size="sm"
                icon={editing ? <X className="size-3.5" /> : <Pencil className="size-3.5" />}
                onClick={() => {
                  setEditing((prev) => !prev);
                  setPickingAvatar(false);
                }}
                className="self-start sm:self-center"
              >
                {editing ? 'Tutup Edit' : 'Ubah Profil'}
              </Button>
            </div>

            {pickingAvatar && (
              <div className="relative z-10 mt-6 border-t border-neutral-100 pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-semibold text-neutral-600">Pilih foto profil hewan laut favoritmu</p>
                  <button
                    type="button"
                    onClick={() => setPickingAvatar(false)}
                    className="text-xs text-neutral-400 hover:text-[#111111]"
                  >
                    Tutup
                  </button>
                </div>
                <SeaAvatarPicker
                  value={profile.avatar ?? DEFAULT_AVATAR}
                  onChange={(avatar) => {
                    saveProfile({ ...profile, avatar });
                    setPickingAvatar(false);
                    toast.success('Foto profil diperbarui.');
                  }}
                />
              </div>
            )}

            {/* Collapsible Inline Edit Form */}
            {editing && (
              <div className="relative z-10 mt-6 border-t border-neutral-100 pt-6">
                <ProfileForm
                  initial={profile}
                  submitLabel="Simpan perubahan"
                  onSubmit={(next) => {
                    saveProfile(next);
                    setEditing(false);
                    toast.success('Profil berhasil diperbarui.');
                  }}
                />
              </div>
            )}
          </section>

          {/* 4-Card Learning Analytics Bento */}
          <section className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-2xl border border-neutral-200/80 bg-white/95 p-4 shadow-xs">
              <div className="flex items-center justify-between text-neutral-400">
                <span className="text-xs font-medium text-neutral-500">Materi</span>
                <BookOpen className="size-4 text-sky-500" />
              </div>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] tabular-nums">
                {sessions.length}
              </p>
              <p className="mt-0.5 text-[11px] text-neutral-400">topik dipelajari</p>
            </div>

            <div className="rounded-2xl border border-neutral-200/80 bg-white/95 p-4 shadow-xs">
              <div className="flex items-center justify-between text-neutral-400">
                <span className="text-xs font-medium text-neutral-500">Rata-rata nilai</span>
                <Sparkles className="size-4 text-sky-500" />
              </div>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] tabular-nums">
                {average.value === null ? '–' : average.value}
              </p>
              <p className="mt-0.5 text-[11px] text-neutral-400">
                {average.value === null ? 'belum latihan' : `dari ${average.materialCount} materi`}
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-200/80 bg-white/95 p-4 shadow-xs">
              <div className="flex items-center justify-between text-neutral-400">
                <span className="text-xs font-medium text-neutral-500">Latihan selesai</span>
                <CheckCircle2 className="size-4 text-sky-500" />
              </div>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] tabular-nums">
                {totalAttempts}
              </p>
              <p className="mt-0.5 text-[11px] text-neutral-400">sesi latihan</p>
            </div>

            <div className="rounded-2xl border border-neutral-200/80 bg-white/95 p-4 shadow-xs">
              <div className="flex items-center justify-between text-neutral-400">
                <span className="text-xs font-medium text-neutral-500">Nilai tertinggi</span>
                <Award className="size-4 text-sky-500" />
              </div>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] tabular-nums">
                {bestScore === null ? '–' : bestScore}
              </p>
              <p className="mt-0.5 text-[11px] text-neutral-400">pencapaian terbaik</p>
            </div>
          </section>

          {/* AI Personalization Preview Card */}
          <section className="relative mt-5 overflow-hidden rounded-2xl border border-sky-200/70 bg-sky-50/45 p-6 shadow-xs">
            <div className="pointer-events-none absolute top-3 right-4 text-sky-600 opacity-[0.14]">
              <JellyfishMotif className="w-14" />
            </div>

            <h2 className="pr-14 text-sm font-semibold text-[#111111]">Cara Lumi Menyesuaikan Materi Untukmu</h2>
            <p className="mt-1 pr-14 text-xs text-neutral-500">
              Otomatis aktif di setiap materi, tanya jawab, dan soal latihan berdasarkan profilmu.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/90 bg-white/90 p-4">
                <p className="text-[11px] font-semibold tracking-wide text-sky-700 uppercase">Gaya Bahasa</p>
                <p className="mt-1 text-sm leading-6 text-neutral-700">{adaptation.style}</p>
              </div>
              <div className="rounded-xl border border-white/90 bg-white/90 p-4">
                <p className="text-[11px] font-semibold tracking-wide text-sky-700 uppercase">Fokus & Contoh</p>
                <p className="mt-1 text-sm leading-6 text-neutral-700">{adaptation.focus}</p>
              </div>
            </div>
          </section>

          {/* Voice Buddy Card */}
          <section className="mt-5 rounded-2xl border border-neutral-200/80 bg-white/95 p-6 shadow-xs">
            <h2 className="text-sm font-semibold text-[#111111]">Teman Ngobrol Lumi Voice</h2>
            <p className="mt-0.5 text-xs leading-5 text-neutral-500">Pilih hiu yang menemanimu ngobrol. Masing-masing punya suara berbeda.</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {([
                { id: 'hiro', name: 'Hiro', note: 'Suara Gemini · biru', color: '#38bdf8' },
                { id: 'nala', name: 'Nala', note: 'Suara Edge · hijau tosca', color: '#5eead4' },
              ] as const).map((option) => {
                const active = voicePersona === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setVoicePersona(option.id);
                      saveVoicePersona(option.id);
                      toast.success(`Teman ngobrol diganti ke ${option.name}`);
                    }}
                    className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-colors ${active ? 'border-sky-300 bg-sky-50/70' : 'border-neutral-200 bg-white hover:bg-neutral-50'}`}
                  >
                    <span className="size-9 shrink-0 rounded-full border-2 border-[#111111]" style={{ backgroundColor: option.color }} />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-[#111111]">{option.name}</span>
                      <span className="block truncate text-[11px] text-neutral-500">{option.note}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Data Management Card */}
          <section className="mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-neutral-200/80 bg-white/95 p-6 shadow-xs sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-semibold text-[#111111]">Data belajar lokal</h2>
              <p className="mt-0.5 text-xs leading-5 text-neutral-500">
                Hapus seluruh riwayat materi, percakapan, dan nilai latihan yang tersimpan di perangkat ini.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {confirming ? (
                <>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      clearSessions();
                      setConfirming(false);
                      toast.success('Riwayat belajar telah dihapus.');
                    }}
                  >
                    Ya, hapus semua
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
                    Batal
                  </Button>
                </>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Trash2 className="size-3.5" />}
                  disabled={sessions.length === 0}
                  onClick={() => setConfirming(true)}
                >
                  Hapus riwayat
                </Button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
