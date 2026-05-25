import React from 'react';
import { cn } from '../../utils';
import { Loader2 } from 'lucide-react';

// ─── Input ────────────────────────────────────────────────────────────────────

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix' | 'suffix'> {
  label?: string;
  error?: string;
  hint?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  glass?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, prefix, suffix, glass, className, ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-[11px] font-semibold text-void-300 uppercase tracking-[0.1em]">
          {label}{props.required && <span className="text-gold-400 ml-1">*</span>}
        </label>
      )}
      <div className="relative group">
        {prefix && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-void-400 text-sm pointer-events-none">
            {prefix}
          </div>
        )}
        <input
          ref={ref}
          className={cn(
            'w-full rounded-xl border text-sm text-white placeholder:text-void-500',
            'focus:outline-none focus:ring-1 transition-all duration-200',
            'disabled:opacity-40 disabled:cursor-not-allowed',
            glass
              ? 'bg-white/5 border-white/10 focus:border-gold-500/50 focus:ring-gold-500/20 focus:bg-white/10'
              : 'bg-void-800/80 border-void-600/50 focus:border-gold-500/60 focus:ring-gold-500/20 hover:border-void-500/80',
            prefix ? 'pl-9' : 'pl-3.5',
            suffix ? 'pr-9' : 'pr-3.5',
            'py-2.5',
            error ? '!border-rose-500/70 !focus:ring-rose-500/20' : '',
            className
          )}
          {...props}
        />
        {suffix && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-void-400 text-sm pointer-events-none">
            {suffix}
          </div>
        )}
        {/* shine effect */}
        <div className="absolute inset-0 rounded-xl pointer-events-none bg-card-shine opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
      {hint && !error && <p className="text-[11px] text-void-400">{hint}</p>}
      {error && <p className="text-[11px] text-rose-400 flex items-center gap-1">⚠ {error}</p>}
    </div>
  )
);
Input.displayName = 'Input';

// ─── Select ───────────────────────────────────────────────────────────────────

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { label: string; value: string | number }[];
  placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, placeholder, className, ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-[11px] font-semibold text-void-300 uppercase tracking-[0.1em]">
          {label}{props.required && <span className="text-gold-400 ml-1">*</span>}
        </label>
      )}
      <select
        ref={ref}
        className={cn(
          'w-full rounded-xl border bg-void-800/80 border-void-600/50 text-sm text-white',
          'focus:outline-none focus:ring-1 focus:border-gold-500/60 focus:ring-gold-500/20',
          'hover:border-void-500/80 transition-all duration-200 cursor-pointer',
          'px-3.5 py-2.5 appearance-none',
          error ? '!border-rose-500/70' : '',
          className
        )}
        {...props}
      >
        {placeholder && <option value="" className="bg-void-900">{placeholder}</option>}
        {options.map(o => (
          <option key={o.value} value={o.value} className="bg-void-900">{o.label}</option>
        ))}
      </select>
      {error && <p className="text-[11px] text-rose-400">⚠ {error}</p>}
    </div>
  )
);
Select.displayName = 'Select';

// ─── Textarea ─────────────────────────────────────────────────────────────────

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className, ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-[11px] font-semibold text-void-300 uppercase tracking-[0.1em]">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        rows={3}
        className={cn(
          'w-full rounded-xl border bg-void-800/80 border-void-600/50 text-sm text-white',
          'placeholder:text-void-500 resize-none px-3.5 py-2.5',
          'focus:outline-none focus:ring-1 focus:border-gold-500/60 focus:ring-gold-500/20',
          'hover:border-void-500/80 transition-all duration-200',
          error ? '!border-rose-500/70' : '',
          className
        )}
        {...props}
      />
      {error && <p className="text-[11px] text-rose-400">⚠ {error}</p>}
    </div>
  )
);
Textarea.displayName = 'Textarea';

// ─── Button ───────────────────────────────────────────────────────────────────

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'gold' | 'ghost' | 'outline' | 'danger' | 'success' | 'glass';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'ghost',
  size = 'md',
  loading,
  icon,
  iconRight,
  children,
  className,
  disabled,
  ...props
}) => {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-offset-void-900 disabled:opacity-40 disabled:cursor-not-allowed relative overflow-hidden group';

  const variants = {
    gold: 'bg-gradient-to-r from-gold-500 to-gold-400 text-void-950 focus:ring-gold-400/50 hover:from-gold-400 hover:to-gold-300 shadow-glow-gold hover:shadow-lg',
    ghost: 'text-void-200 hover:text-white hover:bg-void-700/60 focus:ring-void-500/30',
    outline: 'border border-void-600/60 text-void-200 hover:border-gold-500/50 hover:text-gold-300 focus:ring-gold-500/20 hover:bg-void-800/40',
    danger: 'bg-rose-500/20 border border-rose-500/40 text-rose-400 hover:bg-rose-500/30 focus:ring-rose-500/30',
    success: 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/30 focus:ring-emerald-500/30',
    glass: 'bg-white/5 border border-white/10 text-white hover:bg-white/10 backdrop-blur-sm focus:ring-white/20',
  };

  const sizes = {
    xs: 'px-2.5 py-1 text-xs',
    sm: 'px-3.5 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
  };

  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {/* shine sweep on hover */}
      <span className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
      {children}
      {iconRight}
    </button>
  );
};

// ─── Badge ────────────────────────────────────────────────────────────────────

interface BadgeProps {
  variant?: 'gold' | 'success' | 'danger' | 'warning' | 'muted' | 'teal';
  children: React.ReactNode;
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'muted', children, dot }) => {
  const v = {
    gold:    'bg-gold-500/15 text-gold-300 border border-gold-500/30',
    success: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
    danger:  'bg-rose-500/15 text-rose-300 border border-rose-500/30',
    warning: 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
    muted:   'bg-void-700/50 text-void-300 border border-void-600/30',
    teal:    'bg-teal-500/15 text-teal-300 border border-teal-500/30',
  };
  const dots = {
    gold: 'bg-gold-400', success: 'bg-emerald-400', danger: 'bg-rose-400',
    warning: 'bg-amber-400', muted: 'bg-void-400', teal: 'bg-teal-400',
  };
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide', v[variant])}>
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', dots[variant])} />}
      {children}
    </span>
  );
};

// ─── Card ─────────────────────────────────────────────────────────────────────

interface CardProps extends React.HTMLAttributes<HTMLDivElement>{
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
  glass?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className, glow, glass }) => (
  <div className={cn(
    'rounded-2xl border relative overflow-hidden',
    glass
      ? 'bg-white/5 border-white/10 backdrop-blur-md shadow-glass'
      : 'bg-void-900/80 border-void-700/50 shadow-card',
    glow && 'hover:border-gold-500/30 hover:shadow-card-hover',
    'transition-all duration-300',
    className
  )}>
    {/* top shimmer line */}
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
    {children}
  </div>
);

// ─── GlassCard ────────────────────────────────────────────────────────────────

export const GlassCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={cn(
    'rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-glass',
    'relative overflow-hidden',
    className
  )}>
    <div className="absolute inset-0 bg-card-shine pointer-events-none" />
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-400/20 to-transparent" />
    {children}
  </div>
);

// ─── Stat Card ────────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'flat';
  color?: 'gold' | 'teal' | 'rose' | 'emerald';
  delay?: number;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, sub, icon, color = 'gold', delay = 0 }) => {
  const colors = {
    gold:    { glow: 'group-hover:shadow-glow-gold', icon: 'bg-gold-500/15 text-gold-400 border-gold-500/20', border: 'hover:border-gold-500/30' },
    teal:    { glow: 'group-hover:shadow-glow-teal', icon: 'bg-teal-500/15 text-teal-400 border-teal-500/20', border: 'hover:border-teal-500/30' },
    rose:    { glow: '', icon: 'bg-rose-500/15 text-rose-400 border-rose-500/20', border: 'hover:border-rose-500/30' },
    emerald: { glow: '', icon: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20', border: 'hover:border-emerald-500/30' },
  };
  const c = colors[color];
  return (
    <div
      className={cn('group rounded-2xl border border-void-700/50 bg-void-900/80 p-5 transition-all duration-300 cursor-default', c.border, c.glow)}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={cn('w-10 h-10 rounded-xl border flex items-center justify-center', c.icon)}>
          {icon}
        </div>
      </div>
      <p className="font-display text-2xl font-semibold text-white tracking-tight">{value}</p>
      <p className="text-[11px] font-semibold text-void-400 uppercase tracking-[0.1em] mt-1">{label}</p>
      {sub && <p className="text-xs text-void-500 mt-0.5">{sub}</p>}
    </div>
  );
};

// ─── Divider ──────────────────────────────────────────────────────────────────

export const Divider: React.FC<{ label?: string }> = ({ label }) => (
  <div className="flex items-center gap-3 py-1">
    <div className="flex-1 h-px bg-void-700/50" />
    {label && <span className="text-[10px] font-semibold text-void-500 uppercase tracking-widest whitespace-nowrap">{label}</span>}
    <div className="flex-1 h-px bg-void-700/50" />
  </div>
);

// ─── Empty State ──────────────────────────────────────────────────────────────

export const EmptyState: React.FC<{ icon: React.ReactNode; title: string; body: string; action?: React.ReactNode }> = ({ icon, title, body, action }) => (
  <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
    <div className="w-16 h-16 rounded-2xl bg-void-800/60 border border-void-700/50 flex items-center justify-center text-void-400">
      {icon}
    </div>
    <div>
      <p className="font-semibold text-void-200">{title}</p>
      <p className="text-sm text-void-500 mt-1 max-w-xs">{body}</p>
    </div>
    {action}
  </div>
);

// ─── Toggle ───────────────────────────────────────────────────────────────────

export const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label?: string }> = ({ checked, onChange, label }) => (
  <label className="flex items-center gap-2.5 cursor-pointer">
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative w-10 h-6 rounded-full border transition-all duration-300 focus:outline-none',
        checked
          ? 'bg-gold-500 border-gold-400 shadow-glow-gold'
          : 'bg-void-700 border-void-600'
      )}
    >
      <div className={cn(
        'absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300',
        checked ? 'translate-x-[18px]' : 'translate-x-0'
      )} />
    </button>
    {label && <span className="text-sm text-void-300">{label}</span>}
  </label>
);

// ─── Section Header ───────────────────────────────────────────────────────────

export const SectionHeader: React.FC<{ title: string; subtitle?: string; action?: React.ReactNode }> = ({ title, subtitle, action }) => (
  <div className="flex items-center justify-between">
    <div>
      <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
      {subtitle && <p className="text-xs text-void-400 mt-0.5">{subtitle}</p>}
    </div>
    {action}
  </div>
);

// ─── Loading Skeleton ─────────────────────────────────────────────────────────

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('rounded-lg bg-void-800/60 animate-pulse', className)} />
);

// ─── Modal ────────────────────────────────────────────────────────────────────

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  width?: string;
}> = ({ open, onClose, title, children, width = 'max-w-lg' }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-void-950/80 backdrop-blur-sm" onClick={onClose} />
      <div className={cn('relative w-full bg-void-900 border border-void-700/60 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.6)] animate-fade-up', width)}>
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-void-700/50">
            <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-void-700/60 text-void-400 hover:text-white transition-colors">
              ✕
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
};
