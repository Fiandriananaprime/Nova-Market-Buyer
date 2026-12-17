import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LockKeyhole, UserRound } from 'lucide-react';
import { Button, useShop } from '../../components/ui';
import { accountApi } from '../../lib/api';
import type { SecuritySettings, Session } from '../../lib/types';
import { useTranslation } from 'react-i18next';
import { peekResponseCache } from '../../lib/api/client';
import { date } from '../../lib/format';
export const SecurityPage = () => {
  const { t } = useTranslation();
  const { notify } = useShop();
  const [sessions, setSessions] = useState<Session[]>(() => peekResponseCache('/account/sessions') || []);
  const [security, setSecurity] = useState<SecuritySettings | null>(() => peekResponseCache('/account/security') || null);
  const [loading, setLoading] = useState(() => !peekResponseCache('/account/security') || !peekResponseCache('/account/sessions'));
  const [revokingSessions, setRevokingSessions] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.all([accountApi.security(), accountApi.sessions()])
      .then(([settings, activeSessions]) => {
        if (!active) return;
        setSecurity(settings);
        setSessions(activeSessions);
      })
      .catch((error: unknown) => {
        if (active) {
          notify(
            error instanceof Error
              ? error.message
              : 'Impossible de charger les paramètres de sécurité',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);
  return (
    <div className="rounded-2xl border border-[var(--color-parchment-200)] bg-white p-7 shadow-[0_12px_32px_var(--color-shadow-soft)] max-[800px]:p-5">
      <div className="mb-5 border-b border-[var(--color-parchment-200)] pb-5">
        <h2>{t('Sécurité du compte')}</h2>
        <p>{t('Gardez le contrôle de vos accès et de vos informations.')}</p>
      </div>
      {security && <div className="mb-5 grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
        {[
          { label: t('account:securityInfo.email'), enabled: security.emailVerified },
          { label: t('account:securityInfo.phone'), enabled: security.phoneVerified },
          { label: t('account:securityInfo.twoFactor'), enabled: security.twoFactorEnabled },
        ].map(({ label, enabled }) => <div key={label} className="flex items-center justify-between gap-3 rounded-xl bg-[var(--color-parchment-50)] p-4 text-sm"><span>{label}</span><strong className={enabled ? 'text-[var(--color-smart-blue-800)]' : 'text-[var(--color-ink-subtle)]'}>{enabled ? t('account:advanced.enabled') : t('account:advanced.disabled')}</strong></div>)}
        <div className="rounded-xl bg-[var(--color-parchment-50)] p-4 text-sm"><span className="block text-xs text-[var(--color-ink-subtle)]">{t('account:securityInfo.passwordChanged')}</span><strong>{security.passwordLastChangedAt ? date(security.passwordLastChangedAt) : t('account:securityInfo.unknown')}</strong></div>
        <div className="rounded-xl bg-[var(--color-parchment-50)] p-4 text-sm"><span className="block text-xs text-[var(--color-ink-subtle)]">{t('account:securityInfo.lastLogin')}</span><strong>{security.lastLoginAt ? date(security.lastLoginAt) : t('account:securityInfo.unknown')}</strong></div>
      </div>}
      {loading ? (
        <p role="status">Chargement des paramètres de sécurité...</p>
      ) : (
        <>
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[var(--color-parchment-100)] py-4">
        <div className="flex items-center gap-4"><LockKeyhole size={21} /><span><strong>{t('account:advanced.title')}</strong><small className="block text-[11px] text-[var(--color-ink-subtle)]">{t('account:advanced.securitySummary')}</small></span></div>
        <Link to="/account" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-bold underline underline-offset-4 focus-visible:outline-2">{t('account:advanced.manage')} <ArrowRight size={15} /></Link>
      </div>      <div className="border-b border-[var(--color-parchment-100)] py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <UserRound size={21} />
            <span>
              <strong>{t('Sessions actives')}</strong>
              <small className="block text-[11px] text-[var(--color-ink-subtle)]">
                {t('{{count}} session(s)', { count: sessions.length })}
              </small>
            </span>
          </div>
          {sessions.some((session) => !session.current) && (
            <Button
              type="button"
              variant="outline"
              disabled={revokingSessions}
              onClick={async () => {
                setRevokingSessions(true);
                try {
                  await accountApi.revokeOtherSessions();
                  setSessions((current) => current.filter((session) => session.current));
                  notify(t('Les autres sessions ont été fermées.'));
                } catch (error) {
                  notify(error instanceof Error ? error.message : t('Impossible de fermer les autres sessions.'));
                } finally {
                  setRevokingSessions(false);
                }
              }}
            >
              {revokingSessions ? t('Fermeture...') : t('Fermer les autres sessions')}
            </Button>
          )}
        </div>
        {sessions.map((session) => (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--color-parchment-50)] p-4 text-[12px]" key={session.id}>
            <span className="min-w-0 flex-1 leading-5">
              <strong className="block">{session.device} · {session.browser}</strong>
              <small className="text-[var(--color-ink-subtle)]">{session.operatingSystem}{session.location ? ` · ${session.location}` : ''}</small>
              {session.current && <small className="ml-2 rounded-full bg-[var(--color-tropical-teal-100)] px-2 py-1 font-bold text-[var(--color-smart-blue-950)]">{t('Session actuelle')}</small>}
            </span>
            {!session.current && (
              <button
                type="button"
                className="min-h-11 rounded-lg px-3 font-bold text-[var(--color-smart-blue-800)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                onClick={async () => {
                  try {
                    await accountApi.deleteSession(session.id);
                    setSessions((old) => old.filter((item) => item.id !== session.id));
                    notify('Session révoquée');
                  } catch (error) {
                    notify(
                      error instanceof Error
                        ? error.message
                        : 'Impossible de révoquer cette session',
                    );
                  }
                }}
              >
                {t('Révoquer')}
              </button>
            )}
          </div>
        ))}
      </div>

        </>
      )}
    </div>
  );
};
