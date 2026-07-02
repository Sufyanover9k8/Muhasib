import type { ButtonHTMLAttributes, ReactNode } from 'react'

// ─── Icon Component ─────────────────────────────────
export function Icon({ name, size = 16, className = '' }: { name: string; size?: number; className?: string }) {
  return <i className={`ion-${name} ${className}`} style={{ fontSize: size, lineHeight: 1 }} />
}

// ─── Panel (sidebar section) ────────────────────────
export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`w-80 bg-surface border-l border-border flex-shrink-0 ${className}`}>{children}</div>
}

export function PanelHeader({ icon, title, subtitle, children }: { icon?: string; title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between px-3 py-2.5 border-b border-border bg-elevated/50">
      <div className="flex items-center gap-2 min-w-0">
        {icon && <Icon name={icon} size={14} className="text-teal flex-shrink-0" />}
        <div className="min-w-0">
          <h2 className="text-[11px] font-bold text-text tracking-wider uppercase">{title}</h2>
          {subtitle && <p className="text-[9px] text-text-muted truncate">{subtitle}</p>}
        </div>
      </div>
      {children && <div className="flex items-center gap-1.5 flex-shrink-0">{children}</div>}
    </div>
  )
}

// ─── Button variants ────────────────────────────────
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { size?: 'sm' | 'xs'; loading?: boolean }

export function Btn({ children, className = '', size = 'xs', loading, disabled, ...props }: BtnProps) {
  const sz = size === 'sm' ? 'text-[11px] px-3 py-1.5' : 'text-[10px] px-2 py-1'
  return (
    <button className={`${sz} ${className} rounded font-bold transition-all duration-150 disabled:opacity-30 disabled:cursor-not-allowed`}
      disabled={disabled || loading} {...props}>
      {loading ? <span className="flex items-center gap-1"><Icon name="sync-outline" size={12} className="animate-spin" /> {children}</span> : children}
    </button>
  )
}

export function BtnPrimary({ children, ...props }: BtnProps) {
  return <Btn className="bg-teal text-black hover:brightness-110 active:brightness-90" {...props}>{children}</Btn>
}

export function BtnAmber({ children, ...props }: BtnProps) {
  return <Btn className="bg-amber/15 text-amber hover:bg-amber/25" {...props}>{children}</Btn>
}

export function BtnRed({ children, ...props }: BtnProps) {
  return <Btn className="bg-red/15 text-red hover:bg-red/25" {...props}>{children}</Btn>
}

export function BtnPurple({ children, ...props }: BtnProps) {
  return <Btn className="bg-purple/15 text-purple hover:bg-purple/25" {...props}>{children}</Btn>
}

export function BtnGhost({ children, ...props }: BtnProps) {
  return <Btn className="bg-elevated text-text-dim hover:bg-hovered hover:text-text" {...props}>{children}</Btn>
}

export function BtnIcon({ name, size = 14, label, className = '', ...props }: { name: string; size?: number; label?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`flex items-center gap-1 px-1.5 py-1 rounded text-text-muted hover:text-text hover:bg-hovered transition-colors flex-shrink-0 ${className}`} title={label} {...props}>
      <Icon name={name} size={size} />
    </button>
  )
}

// ─── Badge ──────────────────────────────────────────
export function Badge({ children, color = '#64748b', className = '' }: { children: ReactNode; color?: string; className?: string }) {
  return (
    <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${className}`}
      style={{ backgroundColor: color + '22', color }}>
      {children}
    </span>
  )
}

// ─── Progress Bar ───────────────────────────────────
export function ProgressBar({ value, color = '#14b8a6', height = 4, className = '' }: { value: number; color?: string; height?: number; className?: string }) {
  return (
    <div className={`bg-elevated rounded-full overflow-hidden ${className}`} style={{ height }}>
      <div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: color }} />
    </div>
  )
}

// ─── Modal ─────────────────────────────────────────
export function Modal({ open, onClose, children, width = 480 }: { open: boolean; onClose: () => void; children: ReactNode; width?: number }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-base/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface border border-border rounded-xl shadow-2xl animate-fade-in overflow-hidden" style={{ width: Math.min(width, 92), maxWidth: '92vw' }}>
        {children}
      </div>
    </div>
  )
}

export function ModalHeader({ title, icon, onClose }: { title: string; icon?: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between px-5 py-3 border-b border-border">
      <div className="flex items-center gap-2">
        {icon && <Icon name={icon} size={16} className="text-teal" />}
        <h2 className="text-xs font-bold text-text tracking-wider uppercase">{title}</h2>
      </div>
      <BtnIcon name="close-outline" size={16} label="Close" onClick={onClose} />
    </div>
  )
}

// ─── Input ─────────────────────────────────────────
export function Input({ className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input className={`w-full bg-elevated text-[11px] text-text px-2.5 py-1.5 rounded border border-border focus:border-teal outline-none transition-colors ${className}`} {...props} />
  )
}

export function Select({ className = '', children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`w-full bg-elevated text-[11px] text-text px-2.5 py-1.5 rounded border border-border focus:border-teal outline-none transition-colors ${className}`} {...props}>
      {children}
    </select>
  )
}

export function Textarea({ className = '', ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea className={`w-full bg-elevated text-[11px] text-text px-2.5 py-1.5 rounded border border-border focus:border-teal outline-none transition-colors resize-none ${className}`} {...props} />
  )
}

// ─── Section (inside a panel) ──────────────────────
export function Section({ title, icon, children, className = '' }: { title?: string; icon?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`px-3 py-2 ${className}`}>
      {title && (
        <div className="flex items-center gap-1.5 mb-1.5">
          {icon && <Icon name={icon} size={11} className="text-text-muted" />}
          <span className="text-[9px] text-text-muted uppercase tracking-wider font-bold">{title}</span>
        </div>
      )}
      {children}
    </div>
  )
}

// ─── Stat display ──────────────────────────────────
export function Stat({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[10px] text-text-muted">{label}</span>
      <span className="text-[10px] font-bold font-mono" style={{ color: color || 'var(--color-text)' }}>{value}</span>
    </div>
  )
}

// ─── Key-Value row ─────────────────────────────────
export function KV({ k, v, className = '' }: { k: string; v: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center justify-between gap-2 ${className}`}>
      <span className="text-[10px] text-text-muted">{k}</span>
      <span className="text-[10px] text-text font-medium text-right">{v}</span>
    </div>
  )
}

// ─── Divider ───────────────────────────────────────
export function Divider({ className = '' }: { className?: string }) {
  return <div className={`border-t border-border ${className}`} />
}
