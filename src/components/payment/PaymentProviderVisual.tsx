import { useState } from 'react';
import mvolaLogo from '../../imports/mvola.png';
import orangeLogo from '../../imports/orange.png';

export type WalletProvider = 'mvola' | 'orange_money' | 'yas' | 'orange';

const providerDetails: Record<WalletProvider, { name: string; logo: string; tint: string }> = {
  mvola: { name: 'Yas / MVola', logo: mvolaLogo, tint: 'from-[#fff8df] to-white' },
  yas: { name: 'Yas / MVola', logo: mvolaLogo, tint: 'from-[#fff8df] to-white' },
  orange_money: { name: 'Orange Money', logo: orangeLogo, tint: 'from-[#fff0df] to-white' },
  orange: { name: 'Orange Money', logo: orangeLogo, tint: 'from-[#fff0df] to-white' },
};

type Props = { provider: WalletProvider; phone?: string | null; compact?: boolean };

export const PaymentProviderVisual = ({ provider, phone, compact = false }: Props) => {
  const [failed, setFailed] = useState(false);
  const details = providerDetails[provider];
  return (
    <div
      className={`payment-provider-visual relative isolate flex min-w-0 items-center overflow-hidden rounded-2xl border border-black/[0.07] bg-gradient-to-br ${details.tint} ${compact ? 'min-h-[72px] gap-3 px-3 py-2' : 'min-h-[112px] gap-4 px-4 py-3'}`}
      role="img"
      aria-label={`${details.name}${phone ? ` · ${phone}` : ''}`}
      style={{ transform: 'perspective(900px) rotateX(2deg) rotateY(-3deg)', transformStyle: 'preserve-3d' }}
    >
      <span aria-hidden="true" className="payment-provider-shine pointer-events-none absolute inset-y-[-40%] left-[-45%] z-10 w-1/3 rotate-[24deg] bg-gradient-to-r from-transparent via-white/75 to-transparent" />
      <span className="grid size-12 shrink-0 place-items-center rounded-lg overflow-hidden bg-white shadow-sm">
        {!failed ? <img src={details.logo} alt="" className="max-h-full max-w-full object-contain" onError={() => setFailed(true)} /> : <span className="text-lg font-black text-[var(--color-smart-blue-800)]">{details.name[0]}</span>}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-bold text-[var(--color-smart-blue-950)]">{details.name}</span>
        {phone && <span className="mt-1 block truncate text-xs text-[var(--color-ink-muted)]">{phone}</span>}
      </span>
    </div>
  );
};
