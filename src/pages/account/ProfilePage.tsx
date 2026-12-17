import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Camera, Mail, Pencil, Phone, UserRound, X } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { Button, Field, useShop } from '../../components/ui';
import { accountApi } from '../../lib/api';
import type { User } from '../../lib/types';
import { useTranslation } from 'react-i18next';

export const ProfilePage = () => {
  const { t } = useTranslation();
  const { notify } = useShop();
  const { profile, setProfile } = useOutletContext<{
    profile: User;
    setProfile: React.Dispatch<React.SetStateAction<User | null>>;
  }>();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedPhoto) { setPreview(null); return; }
    const url = URL.createObjectURL(selectedPhoto);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedPhoto]);

  const choosePhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { notify(t('account:profile.imageOnly')); return; }
    if (file.size > 5 * 1024 * 1024) { notify(t('account:profile.imageTooLarge')); return; }
    setSelectedPhoto(file);
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      // Avatar upload is intentionally kept local until the storage upload endpoint is provided.
      const updatedProfile = await accountApi.updateProfile({
        firstName: String(form.get('firstName')).trim(),
        lastName: String(form.get('lastName')).trim(),
        phone: String(form.get('phone')).trim() || null,
      });
      setProfile(updatedProfile);
      setEditing(false);
      notify(t('account:profile.saved'));
    } catch (error) {
      notify(error instanceof Error ? error.message : t('account:profile.saveError'));
    } finally { setSaving(false); }
  };

  const photo = preview || profile.avatarUrl;
  const initials = `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}`.toUpperCase();
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--color-parchment-200)] bg-white shadow-[0_12px_32px_var(--color-shadow-soft)]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-parchment-200)] bg-[linear-gradient(120deg,var(--color-parchment-50),white)] px-7 py-6 max-[600px]:px-5">
        <div><p className="mb-1 text-[10px] font-bold uppercase tracking-[.18em] text-[var(--color-smart-blue-700)]">{t('account:profile.eyebrow')}</p><h2 className="m-0">{t('account:profile.title')}</h2><p className="mb-0 mt-1 text-sm text-[var(--color-ink-muted)]">{t('account:profile.description')}</p></div>
        {!editing && <Button type="button" variant="outline" onClick={() => setEditing(true)}><Pencil size={16}/>{t('account:profile.edit')}</Button>}
      </div>
      {!editing ? (
        <div className="p-7 max-[600px]:p-5">
          <div className="flex items-center gap-5 border-b border-[var(--color-parchment-100)] pb-6">
            <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--color-tropical-teal-100)] text-xl font-bold text-[var(--color-smart-blue-950)] ring-4 ring-[var(--color-parchment-50)]">{photo ? <img src={photo} alt={t('account:profile.photoAlt')} className="size-full object-cover"/> : initials || <UserRound size={28}/>}</div>
            <div><h3 className="mb-1 mt-0 text-xl">{profile.firstName} {profile.lastName}</h3><p className="m-0 text-sm text-[var(--color-ink-muted)]">{t('account:profile.memberSince', { date: profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '' })}</p></div>
          </div>
          <dl className="mt-2 divide-y divide-[var(--color-parchment-100)]">
            <div className="flex items-center gap-4 py-5"><Mail size={19} className="text-[var(--color-smart-blue-700)]"/><div><dt className="text-xs text-[var(--color-ink-subtle)]">{t('account:profile.email')}</dt><dd className="mb-0 mt-1 font-semibold">{profile.email}</dd></div></div>
            <div className="flex items-center gap-4 py-5"><Phone size={19} className="text-[var(--color-smart-blue-700)]"/><div><dt className="text-xs text-[var(--color-ink-subtle)]">{t('account:profile.phone')}</dt><dd className="mb-0 mt-1 font-semibold">{profile.phone || t('account:profile.notProvided')}</dd></div></div>
          </dl>
          <p className="mb-0 rounded-xl bg-[var(--color-parchment-50)] p-4 text-xs leading-5 text-[var(--color-ink-muted)]">{selectedPhoto && <span className="mb-2 block font-semibold">{t('account:profile.photoPending')}</span>}{t('account:profile.advancedEmailNote')} <Link className="font-semibold underline underline-offset-2" to="/account">{t('account:profile.advancedLink')}</Link></p>
        </div>
      ) : (
        <form onSubmit={save} className="space-y-6 p-7 max-[600px]:p-5">
          <div className="flex flex-wrap items-center gap-5 rounded-xl bg-[var(--color-parchment-50)] p-4">
            <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--color-tropical-teal-100)] font-bold text-[var(--color-smart-blue-950)]">{photo ? <img src={photo} alt="" className="size-full object-cover"/> : initials || <UserRound/>}</div>
            <div className="min-w-0 flex-1"><label htmlFor="avatar-file" className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-parchment-200)] bg-white px-4 text-sm font-semibold hover:bg-[var(--color-parchment-100)] focus-within:outline-2"><Camera size={17}/>{t('account:profile.choosePhoto')}</label><input id="avatar-file" className="sr-only" type="file" accept="image/*" onChange={choosePhoto}/><p className="mb-0 mt-2 text-xs leading-5 text-[var(--color-ink-subtle)]">{t('account:profile.photoHint')}</p></div>
            {selectedPhoto && <button type="button" className="grid size-11 place-items-center rounded-full hover:bg-white" aria-label={t('account:profile.removePhoto')} onClick={() => setSelectedPhoto(null)}><X size={18}/></button>}
          </div>
          {selectedPhoto && <p className="-mt-4 text-xs text-[var(--color-ink-muted)]">{t('account:profile.photoPending')}</p>}
          <div className="grid grid-cols-2 gap-4 max-[600px]:grid-cols-1"><Field label={t('account:profile.firstName')} name="firstName" defaultValue={profile.firstName} required/><Field label={t('account:profile.lastName')} name="lastName" defaultValue={profile.lastName} required/><div className="col-span-2 max-[600px]:col-span-1"><Field label={t('account:profile.phone')} name="phone" type="tel" defaultValue={profile.phone || ''}/></div></div>
          <div className="flex flex-wrap gap-3"><Button type="submit" disabled={saving}>{saving ? t('account:profile.saving') : t('account:profile.save')}</Button><Button type="button" variant="outline" onClick={() => {setEditing(false);setSelectedPhoto(null);}}>{t('common:actions.cancel')}</Button></div>
        </form>
      )}
    </div>
  );
};
