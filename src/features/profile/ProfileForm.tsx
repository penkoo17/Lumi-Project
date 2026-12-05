import { useState, type FormEvent } from 'react';
import type { EducationLevel, SeaAvatarId, UserProfile } from '../../types';
import { EDUCATION_LEVELS } from '../../lib/constants';
import { cn, nowIso } from '../../lib/utils';
import { Button } from '../../components/ui/Button';
import { DEFAULT_AVATAR, SeaAvatarPicker } from '../../components/ui/SeaAvatar';

interface ProfileFormProps {
  initial?: UserProfile | null;
  submitLabel: string;
  onSubmit: (profile: UserProfile) => void;
}

interface FormErrors {
  name?: string;
  age?: string;
}

const inputClass =
  'h-11 w-full rounded-xl border border-neutral-200 bg-white px-3.5 text-base text-[#111111] transition placeholder:text-neutral-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100 focus:outline-none sm:h-10 sm:rounded-lg sm:text-sm';

export function ProfileForm({ initial, submitLabel, onSubmit }: ProfileFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [age, setAge] = useState(initial ? String(initial.age) : '');
  const [level, setLevel] = useState<EducationLevel>(initial?.educationLevel ?? 'SMA / SMK');
  const [avatar, setAvatar] = useState<SeaAvatarId>(initial?.avatar ?? DEFAULT_AVATAR);
  const [errors, setErrors] = useState<FormErrors>({});

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const parsedAge = Number(age);
    const nextErrors: FormErrors = {};

    if (!trimmedName) nextErrors.name = 'Nama wajib diisi.';
    if (!Number.isInteger(parsedAge) || parsedAge < 3 || parsedAge > 100) {
      nextErrors.age = 'Masukkan umur antara 3 sampai 100 tahun.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      name: trimmedName,
      age: parsedAge,
      educationLevel: level,
      avatar,
      createdAt: initial?.createdAt ?? nowIso(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6" noValidate>
      <div>
        <span className="mb-2 block text-xs font-medium text-neutral-700 sm:text-sm">Pilih avatar hewan laut</span>
        <SeaAvatarPicker value={avatar} onChange={setAvatar} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_84px] gap-2.5 sm:grid-cols-[minmax(0,1fr)_120px] sm:gap-4">
        <label className="block min-w-0">
          <span className="mb-1.5 block text-xs font-medium text-neutral-700 sm:text-sm">Nama</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nama panggilan"
            className={inputClass}
          />
          {errors.name && <span className="mt-1.5 block text-xs text-rose-600">{errors.name}</span>}
        </label>

        <label className="block min-w-0">
          <span className="mb-1.5 block text-xs font-medium text-neutral-700 sm:text-sm">Umur</span>
          <input
            type="number"
            inputMode="numeric"
            value={age}
            onChange={(event) => setAge(event.target.value)}
            placeholder="17"
            className={inputClass}
          />
        </label>
        {errors.age && <span className="col-span-2 -mt-2 text-xs text-rose-600">{errors.age}</span>}
      </div>

      <fieldset className="min-w-0">
        <legend className="mb-1.5 text-xs font-medium text-neutral-700 sm:text-sm">Jenjang pendidikan</legend>
        <div className="space-y-2">
          {EDUCATION_LEVELS.map((option) => {
            const active = option.value === level;
            return (
              <label
                key={option.value}
                className={cn(
                  'flex min-w-0 cursor-pointer items-center gap-3 overflow-hidden rounded-xl border px-3.5 py-2.5 transition sm:rounded-lg',
                  active ? 'border-sky-400 bg-sky-50/60' : 'border-neutral-200 hover:border-neutral-300',
                )}
              >
                <input
                  type="radio"
                  name="education-level"
                  value={option.value}
                  checked={active}
                  onChange={() => setLevel(option.value)}
                  className="sr-only"
                />
                <span
                  className={cn(
                    'grid size-4 shrink-0 place-items-center rounded-full border',
                    active ? 'border-sky-500' : 'border-neutral-300',
                  )}
                >
                  {active && <span className="size-2 rounded-full bg-sky-500" />}
                </span>
                <span className="text-sm font-medium whitespace-nowrap text-neutral-900">{option.value}</span>
                <span className="ml-auto truncate pl-3 text-xs text-neutral-500">{option.description}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <Button type="submit" size="lg" className="w-full">
        {submitLabel}
      </Button>
    </form>
  );
}
