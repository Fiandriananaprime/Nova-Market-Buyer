import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { MapPin, Plus, X } from 'lucide-react';
import type { Address } from '../../lib/types';
import { Button, Field, useShop } from '../../components/ui';
import { buyerApi } from '../../lib/api';
import { useTranslation } from 'react-i18next';
import { peekResponseCache } from '../../lib/api/client';
export const AddressesPage = () => {
  const { t } = useTranslation();
  const { addresses, setAddresses, notify } = useShop();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [form, setForm] = useState<Partial<Address>>({});
  const [loading, setLoading] = useState(() => !peekResponseCache('/buyer/addresses'));
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    buyerApi
      .addresses()
      .then((items) => {
        if (active) setAddresses(items);
      })
      .catch((error: unknown) => {
        if (active) {
          notify(
            error instanceof Error
              ? error.message
              : 'Impossible de charger les adresses',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify, setAddresses]);
  const start = (a?: Address) => {
    setEditing(a || null);
    setForm(a || {});
    setAdding(true);
  };
  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const address = editing
        ? await buyerApi.updateAddress(editing.id, form)
        : await buyerApi.addAddress({
            ...form,
            label: form.label || 'Maison',
          postalCode: form.postalCode || '',
          instructions: form.instructions || '',
            isDefault: addresses.length === 0,
          });
      setAddresses((old) =>
        editing
          ? old.map((item) => (item.id === editing.id ? address : item))
          : [...old, address],
      );
      setAdding(false);
      notify('Adresse enregistrée');
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Impossible d'enregistrer l'adresse",
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="border border-[var(--color-parchment-200)] bg-white p-7 max-[800px]:p-5">
      <div className="flex items-center justify-between gap-4 border-b border-[var(--color-parchment-200)] pb-5">
        <div>
          <h2>{t('Mes adresses')}</h2>
          <p>{t('Vos destinations préférées, toujours prêtes.')}</p>
        </div>
        <Button onClick={() => start()}>
          <Plus size={17} /> {t('Ajouter')}
        </Button>
      </div>
      {loading && <p role="status">{t('Chargement des adresses...')}</p>}
      {addresses.map((a) => (
        <div className="flex gap-4 border-b border-[var(--color-parchment-100)] py-5" key={a.id}>
          <MapPin size={21} />
          <div>
            <strong>
              {a.label} {a.isDefault && <small>{t('Par défaut')}</small>}
            </strong>
            <p className="my-2 text-[12px] text-[var(--color-ink-muted)]">
              {a.recipientName} · {a.phone}
              <br />
              {a.street}, {a.district}, {a.city}, {a.region}
            </p>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => start(a)}>{t('Modifier')}</button>
              <button
                onClick={async () => {
                  try {
                    await buyerApi.deleteAddress(a.id);
                    setAddresses((old) => old.filter((x) => x.id !== a.id));
                    notify('Adresse supprimée');
                  } catch (error) {
                    notify(
                      error instanceof Error
                        ? error.message
                        : "Impossible de supprimer l'adresse",
                    );
                  }
                }}
              >
                Supprimer
              </button>
              {!a.isDefault && (
                <button
                  onClick={async () => {
                    try {
                      await buyerApi.setDefaultAddress(a.id);
                      setAddresses((old) =>
                        old.map((item) => ({
                          ...item,
                          isDefault: item.id === a.id,
                        })),
                      );
                    } catch (error) {
                      notify(
                        error instanceof Error
                          ? error.message
                          : "Impossible de définir l'adresse par défaut",
                      );
                    }
                  }}
                >
                  Définir par défaut
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
      {adding && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--color-overlay)] p-5" onClick={() => setAdding(false)}>
          <form
            className="relative max-h-[90vh] w-full max-w-[620px] overflow-y-auto bg-[var(--color-surface)] p-7"
            role="dialog"
            aria-modal="true"
            aria-label={t('Adresse')}
            onClick={(e) => e.stopPropagation()}
            onSubmit={save}
          >
            <button
              type="button"
              className="absolute top-4 right-4 border-0 bg-transparent"
              aria-label={t('Fermer')}
              onClick={() => setAdding(false)}
            >
              <X />
            </button>
            <h2>{editing ? t("Modifier l'adresse") : t('Nouvelle adresse')}</h2>
            <div className="grid grid-cols-2 gap-4 max-[800px]:grid-cols-1">
              {[
                ['label', "Nom de l'adresse"],
                ['recipientName', 'Nom du destinataire'],
                ['phone', 'Téléphone'],
                ['street', 'Rue et numéro'],
                ['district', 'Quartier'],
                ['city', 'Ville'],
                ['region', 'Région'],
                ['postalCode', 'Code postal'],
                ['instructions', 'Instructions de livraison'],
              ].map(([key, label]) => (
                <Field
                  key={key}
                  label={label}
                  value={String(form[key as keyof Address] || '')}
                  onChange={(e) =>
                    setForm((old) => ({ ...old, [key]: e.target.value }))
                  }
                  required={key !== 'instructions'}
                />
              ))}
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? 'Enregistrement...' : "Enregistrer l'adresse"}
            </Button>
          </form>
        </div>
      )}
    </div>
  );
};
