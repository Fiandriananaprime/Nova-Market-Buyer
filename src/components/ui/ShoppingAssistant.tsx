import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUp,
  Move,
  Sparkles,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { catalogApi } from '../../lib/api/catalog';
import type { Product } from '../../lib/types';
import { imageUrl, money } from '../../lib/format';
import { StorageImage } from './StorageImage';
import { AssistantOrb, type AssistantOrbState } from './AssistantOrb';

type Position = { x: number; y: number };
type Viewport = { width: number; height: number };
type Message = {
  id: number;
  from: 'assistant' | 'user';
  text: string;
  products?: Product[];
};

const nudges = ['nudgeOne', 'nudgeTwo'] as const;
const suggestions = ['suggestionOne', 'suggestionTwo', 'suggestionThree'] as const;

export const ShoppingAssistant = () => {
  const { t } = useTranslation('common');
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const [viewport, setViewport] = useState<Viewport>({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  const [nudge, setNudge] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [orbState, setOrbState] = useState<AssistantOrbState>('idle');
  const [isThinking, setIsThinking] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const dragOffset = useRef<Position | null>(null);
  const dragOrigin = useRef<Position | null>(null);
  const moved = useRef(false);
  const speakTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messageId = useRef(0);

  useEffect(() => {
    const updateViewport = () => {
      const nextViewport = {
        width: window.innerWidth,
        height: window.innerHeight,
      };
      setViewport(nextViewport);
      setPosition((current) =>
        current
          ? {
              x: Math.min(current.x, nextViewport.width - 82),
              y: Math.min(current.y, nextViewport.height - 82),
            }
          : current,
      );
    };

    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  useEffect(() => {
    let nudgeCount = 0;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    let nextTimer: ReturnType<typeof setTimeout> | undefined;

    const showNudge = () => {
      if (open || nudgeCount >= nudges.length) {
        return;
      }

      setNudge(nudges[nudgeCount]);
      nudgeCount += 1;
      hideTimer = setTimeout(() => setNudge(null), 6500);
      if (nudgeCount < nudges.length) {
        nextTimer = setTimeout(showNudge, 28000);
      }
    };

    nextTimer = setTimeout(showNudge, 6500);
    return () => {
      clearTimeout(nextTimer);
      clearTimeout(hideTimer);
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      document.body.style.overflow = '';
      return;
    }

    document.body.style.overflow = 'hidden';
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
      block: 'end',
    });
  }, [messages, isThinking, open]);

  useEffect(
    () => () => {
      if (speakTimer.current) clearTimeout(speakTimer.current);
    },
    [],
  );

  const closePanel = useCallback(() => {
    setOpen(false);
    setNudge(null);
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  }, []);

  const sendMessage = async (rawMessage: string) => {
    const query = rawMessage.trim();
    if (!query || isThinking) return;

    if (speakTimer.current) clearTimeout(speakTimer.current);
    setMessages((current) => [
      ...current,
      { id: ++messageId.current, from: 'user', text: query },
    ]);
    setMessage('');
    setIsThinking(true);
    setOrbState('thinking');

    try {
      const result = await catalogApi.products({ search: query, limit: 3 });
      const products = result.data.slice(0, 3);
      setMessages((current) => [
        ...current,
        {
          id: ++messageId.current,
          from: 'assistant',
          text: products.length
            ? t('assistant.results', { count: products.length })
            : t('assistant.noResults'),
          products,
        },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: ++messageId.current,
          from: 'assistant',
          text: t('assistant.error'),
        },
      ]);
    } finally {
      setIsThinking(false);
      setOrbState('speaking');
      speakTimer.current = setTimeout(() => {
        setOrbState(inputFocused ? 'listening' : 'idle');
      }, 1500);
    }
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    dragOffset.current = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    dragOrigin.current = { x: event.clientX, y: event.clientY };
    moved.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
    setNudge(null);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragOffset.current) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const next = {
      x: Math.min(
        Math.max(12, event.clientX - dragOffset.current.x),
        window.innerWidth - bounds.width - 12,
      ),
      y: Math.min(
        Math.max(12, event.clientY - dragOffset.current.y),
        window.innerHeight - bounds.height - 12,
      ),
    };

    if (!moved.current && dragOrigin.current) {
      moved.current =
        Math.hypot(
          event.clientX - dragOrigin.current.x,
          event.clientY - dragOrigin.current.y,
        ) > 5;
    }

    if (moved.current) setPosition(next);
  };

  const handlePointerUp = () => {
    dragOffset.current = null;
    dragOrigin.current = null;
    window.setTimeout(() => {
      moved.current = false;
    }, 0);
  };

  const handleOrbClick = () => {
    if (moved.current) return;
    setOpen(true);
    setNudge(null);
  };

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closePanel();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [closePanel, open]);

  const bubblePosition = position ?? {
    x: viewport.width - 94,
    y: viewport.height - (viewport.width <= 560 ? 92 : 28) - 70,
  };
  const nudgeSide =
    bubblePosition.y + 35 < viewport.height / 2 ? 'below' : 'above';
  const nudgeAlignment =
    bubblePosition.x + 35 < viewport.width / 2 ? 'start' : 'end';
  const bubbleStyle = position
    ? { left: position.x, top: position.y }
    : undefined;

  return (
    <>
      <div
        className={`assistant-launcher${position ? ' assistant-launcher--placed' : ''}${open ? ' assistant-launcher--hidden' : ''}`}
        style={bubbleStyle}
        aria-hidden={open}
      >
        {nudge && !open && (
          <button
            type="button"
            className={`assistant-nudge assistant-nudge--${nudgeSide} assistant-nudge--${nudgeAlignment}`}
            onClick={handleOrbClick}
          >
            {t(`assistant.${nudge}`)}
          </button>
        )}
        <button
          ref={triggerRef}
          type="button"
          className="assistant-launcher__button"
          aria-label={t('assistant.open')}
          aria-haspopup="dialog"
          tabIndex={open ? -1 : 0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={handleOrbClick}
        >
          <AssistantOrb state="idle" size="bubble" />
          <span className="assistant-launcher__move" aria-hidden="true">
            <Move size={12} />
          </span>
        </button>
      </div>

      {open && (
        <div className="assistant-dialog-layer">
          <button
            type="button"
            className="assistant-backdrop"
            aria-label={t('assistant.close')}
            tabIndex={-1}
            onClick={closePanel}
          />
          <aside
            ref={dialogRef}
            className="assistant-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="assistant-title"
            onKeyDown={(event) => {
              if (event.key !== 'Tab') return;

              const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
                'button:not(:disabled), input:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
              );
              if (!focusable?.length) {
                event.preventDefault();
                return;
              }

              const first = focusable[0];
              const last = focusable[focusable.length - 1];
              if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
              }
            }}
          >
            <header className="assistant-panel__header">
              <button
                type="button"
                className="assistant-panel__close"
                aria-label={t('assistant.close')}
                onClick={closePanel}
              >
                <X size={19} />
              </button>
              <div className="assistant-panel__orb">
                <AssistantOrb state={orbState} size="panel" />
              </div>
              <div className="assistant-panel__identity">
                <span className="assistant-panel__eyebrow">
                  <Sparkles size={13} />
                  NOVAMARKET
                </span>
                <h2 id="assistant-title">{t('assistant.title')}</h2>
                <p>{t(`assistant.state.${orbState}`)}</p>
              </div>
            </header>

            <div className="assistant-conversation" aria-live="polite">
              <div className="assistant-welcome">
                <p>{t('assistant.welcome')}</p>
                {messages.length === 0 && (
                  <div className="assistant-suggestions">
                    {suggestions.map((key) => (
                      <button
                        type="button"
                        key={key}
                        onClick={() => void sendMessage(t(`assistant.${key}`))}
                      >
                        {t(`assistant.${key}`)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {messages.map((item) => (
                <div
                  key={item.id}
                  className={`assistant-message assistant-message--${item.from}`}
                >
                  <p>{item.text}</p>
                  {item.products?.map((product) => (
                    <Link
                      key={product.id}
                      className="assistant-product"
                      to={`/products/${product.id}`}
                      onClick={closePanel}
                    >
                      {imageUrl(product.images) ? (
                        <StorageImage
                          src={imageUrl(product.images)}
                          alt=""
                          loading="lazy"
                        />
                      ) : (
                        <span className="assistant-product__placeholder">
                          <Sparkles size={17} />
                        </span>
                      )}
                      <span className="assistant-product__details">
                        <strong>{product.name}</strong>
                        <small>{product.storeName}</small>
                        <b>{money(product.price)}</b>
                      </span>
                    </Link>
                  ))}
                </div>
              ))}
              {isThinking && (
                <div
                  className="assistant-message assistant-message--assistant assistant-typing"
                  role="status"
                  aria-label={t('assistant.state.thinking')}
                >
                  <span />
                  <span />
                  <span />
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form
              className="assistant-composer"
              onSubmit={(event) => {
                event.preventDefault();
                void sendMessage(message);
              }}
            >
              <label className="sr-only" htmlFor="assistant-message">
                {t('assistant.inputLabel')}
              </label>
              <input
                ref={inputRef}
                id="assistant-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onFocus={() => {
                  setInputFocused(true);
                  if (!isThinking) setOrbState('listening');
                }}
                onBlur={() => {
                  setInputFocused(false);
                  if (!isThinking) setOrbState('idle');
                }}
                placeholder={t('assistant.placeholder')}
                maxLength={160}
                autoComplete="off"
              />
              <button
                type="submit"
                aria-label={t('assistant.send')}
                disabled={!message.trim() || isThinking}
              >
                <ArrowUp size={18} />
              </button>
              <small>{t('assistant.catalogNote')}</small>
            </form>
          </aside>
        </div>
      )}
    </>
  );
};
