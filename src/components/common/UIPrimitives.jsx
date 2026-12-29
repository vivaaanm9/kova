import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, AlertTriangle, Info, Sparkles, Award } from 'lucide-react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none whitespace-nowrap rounded-[var(--radius-control)]';

  const variants = {
    primary:
      'bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] active:scale-[0.98]',
    dark:
      'bg-[var(--text)] text-[var(--surface)] hover:opacity-90 active:scale-[0.98]',
    secondary:
      'bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)] active:scale-[0.98]',
    soft:
      'bg-[var(--accent-soft)] text-[var(--accent)] hover:opacity-90 active:scale-[0.98]',
    ghost:
      'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg-subtle)]',
    danger:
      'bg-[var(--danger)] text-white hover:opacity-90 active:scale-[0.98]',
  };

  const sizes = {
    xs: 'text-xs px-2.5 py-1.5',
    sm: 'text-sm px-3.5 py-2',
    md: 'text-sm px-5 py-2.5',
    lg: 'text-base px-6 py-3.5 font-semibold',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
    accent: 'bg-[var(--accent-soft)] text-[var(--accent)]',
    success: 'bg-[var(--success-soft)] text-[var(--success)]',
    warning: 'bg-[var(--warning-soft)] text-[var(--warning)]',
    danger: 'bg-[var(--danger-soft)] text-[var(--danger)]',
    info: 'bg-[var(--info-soft)] text-[var(--info)]',
    dark: 'bg-[var(--text)] text-[var(--surface)]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium tracking-tight ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function ProgressBar({ value = 0, className = '', height = 'h-2', color = 'var(--accent)' }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className={`w-full ${height} rounded-full bg-[var(--bg-subtle)] overflow-hidden ${className}`}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
      />
    </div>
  );
}

export function SectionHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5 ${className}`}>
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold text-[var(--text)] tracking-tight">{title}</h2>
        {subtitle && <p className="text-sm text-[var(--text-secondary)] mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function EmptyState({ icon: Icon = Info, title, description, action, className = '' }) {
  return (
    <div
      className={`card-surface flex flex-col items-center justify-center text-center py-12 px-6 ${className}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mb-4">
        <Icon size={22} />
      </div>
      <h3 className="text-base font-semibold text-[var(--text)]">{title}</h3>
      {description && (
        <p className="text-sm text-[var(--text-secondary)] max-w-md mt-1.5">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-lg', children, hideClose = false }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape' && !hideClose) onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, hideClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => !hideClose && onClose?.()}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={`relative z-10 w-full ${maxWidth} card-surface p-6 shadow-[var(--shadow-lg)] max-h-[90vh] overflow-y-auto`}
          >
            {(title || !hideClose) && (
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  {title && <h3 className="text-xl font-semibold text-[var(--text)]">{title}</h3>}
                  {subtitle && <p className="text-sm text-[var(--text-secondary)] mt-0.5">{subtitle}</p>}
                </div>
                {!hideClose && (
                  <button
                    onClick={onClose}
                    aria-label="Close modal"
                    className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)] cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ToastContainer({ toasts, onDismiss }) {
  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon =
            t.tone === 'success'
              ? CheckCircle2
              : t.tone === 'warning' || t.tone === 'danger'
              ? AlertTriangle
              : t.tone === 'accent'
              ? Sparkles
              : Info;
          const color =
            t.tone === 'success'
              ? 'var(--success)'
              : t.tone === 'warning'
              ? 'var(--warning)'
              : t.tone === 'danger'
              ? 'var(--danger)'
              : t.tone === 'accent'
              ? 'var(--accent)'
              : 'var(--info)';

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className="pointer-events-auto card-surface px-4 py-3 flex items-center gap-3 shadow-[var(--shadow-md)]"
            >
              <Icon size={18} style={{ color }} className="shrink-0" />
              <p className="text-sm text-[var(--text)] flex-1">{t.message}</p>
              <button
                onClick={() => onDismiss(t.id)}
                aria-label="Dismiss notification"
                className="text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
              >
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export function CelebrationOverlay({ celebration, effect = 'classic', onDismiss }) {
  return (
    <AnimatePresence>
      {celebration && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onDismiss}
        >
          <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" />
          {effect === 'pulse' && (
            <motion.div
              className="absolute w-72 h-72 rounded-full border-2 border-[var(--accent)]"
              initial={{ scale: 0.5, opacity: 0.8 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 1.4, repeat: Infinity }}
            />
          )}
          <motion.div
            initial={{ scale: 0.86, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 card-surface max-w-sm w-full p-7 text-center shadow-[var(--shadow-lg)] overflow-hidden"
          >
            {effect === 'prism' && (
              <div className="pointer-events-none absolute inset-0 opacity-20 bg-gradient-to-br from-violet-400 via-sky-300 to-amber-200" />
            )}
            <div className="relative">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mb-4">
                {celebration.type === 'levelup' ? <Sparkles size={26} /> : <Award size={26} />}
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)] mb-1">
                {celebration.type === 'levelup' ? 'Level Up' : 'Achievement Unlocked'}
              </p>
              <h3 className="text-2xl font-bold text-[var(--text)]">{celebration.title}</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-2">{celebration.subtitle}</p>
              {celebration.meta && (
                <p className="mt-3 inline-flex px-3 py-1 rounded-full text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text)]">
                  {celebration.meta}
                </p>
              )}
              <div className="mt-6">
                <Button variant="primary" onClick={onDismiss} className="w-full">
                  Continue
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
