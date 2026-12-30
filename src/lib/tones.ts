export type SemanticTone = 'neutral' | 'signal' | 'emerald' | 'amber' | 'rose'

export function normalizeTone(raw?: string, fallback: SemanticTone = 'neutral'): SemanticTone {
  if (!raw) return fallback
  const v = raw.trim().toLowerCase()
  if (v === 'neutral' || v === 'signal' || v === 'emerald' || v === 'amber' || v === 'rose') {
    return v
  }
  if (v === 'info' || v === 'default' || v === 'gray' || v === 'slate') return 'neutral'
  if (v === 'accent' || v === 'primary' || v === 'thesis' || v === 'orange' || v === 'terracotta') return 'signal'
  if (v === 'success' || v === 'pass' || v === 'safe' || v === 'green') return 'emerald'
  if (v === 'warn' || v === 'warning' || v === 'caution' || v === 'yellow') return 'amber'
  if (v === 'error' || v === 'fail' || v === 'danger' || v === 'incident' || v === 'red') return 'rose'
  return fallback
}

export interface ToneStyle {
  text: string
  border: string
  bg: string
  accentBar: string
  dot: string
  badge: string
  cardBorderHover: string
}

export const TONE_STYLES: Record<SemanticTone, ToneStyle> = {
  neutral: {
    text: 'text-[var(--tone-neutral-fg)]',
    border: 'border-[var(--tone-neutral-border)]',
    bg: 'bg-[var(--tone-neutral-bg)]',
    accentBar: 'bg-[var(--tone-neutral-accent)]',
    dot: 'bg-[var(--tone-neutral-accent)]',
    badge:
      'border-[var(--tone-neutral-border)] bg-[var(--tone-neutral-bg)] text-[var(--tone-neutral-fg)]',
    cardBorderHover: 'hover:border-[var(--border-strong)]',
  },
  signal: {
    text: 'text-[var(--tone-signal-fg)]',
    border: 'border-[var(--tone-signal-border)]',
    bg: 'bg-[var(--tone-signal-bg)]',
    accentBar: 'bg-[var(--tone-signal-accent)]',
    dot: 'bg-[var(--tone-signal-accent)]',
    badge:
      'border-[var(--tone-signal-border)] bg-[var(--tone-signal-bg)] text-[var(--tone-signal-fg)]',
    cardBorderHover: 'hover:border-[var(--tone-signal-border-strong)]',
  },
  emerald: {
    text: 'text-[var(--tone-emerald-fg)]',
    border: 'border-[var(--tone-emerald-border)]',
    bg: 'bg-[var(--tone-emerald-bg)]',
    accentBar: 'bg-[var(--tone-emerald-accent)]',
    dot: 'bg-[var(--tone-emerald-accent)]',
    badge:
      'border-[var(--tone-emerald-border)] bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)]',
    cardBorderHover: 'hover:border-[var(--tone-emerald-border-strong)]',
  },
  amber: {
    text: 'text-[var(--tone-amber-fg)]',
    border: 'border-[var(--tone-amber-border)]',
    bg: 'bg-[var(--tone-amber-bg)]',
    accentBar: 'bg-[var(--tone-amber-accent)]',
    dot: 'bg-[var(--tone-amber-accent)]',
    badge:
      'border-[var(--tone-amber-border)] bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)]',
    cardBorderHover: 'hover:border-[var(--tone-amber-border-strong)]',
  },
  rose: {
    text: 'text-[var(--tone-rose-fg)]',
    border: 'border-[var(--tone-rose-border)]',
    bg: 'bg-[var(--tone-rose-bg)]',
    accentBar: 'bg-[var(--tone-rose-accent)]',
    dot: 'bg-[var(--tone-rose-accent)]',
    badge:
      'border-[var(--tone-rose-border)] bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)]',
    cardBorderHover: 'hover:border-[var(--tone-rose-border-strong)]',
  },
}

/**
 * Infers a subtle semantic tone from a state value string in FlowStepper
 * unless explicitly annotated like `RUNNING[emerald]`.
 */
export function parseStateValueAndTone(rawValue: string): {
  value: string
  tone: SemanticTone
} {
  const explicit = rawValue.match(/^(.*?)\[(neutral|signal|emerald|amber|rose)\]\s*$/i)
  if (explicit) {
    return {
      value: explicit[1].trim(),
      tone: normalizeTone(explicit[2]),
    }
  }

  const trimmed = rawValue.trim()
  const upper = trimmed.toUpperCase()

  if (
    /\b(DONE|PASS|PASSED|ALLOW|ALLOWED|COMMITTED|SUCCESS|OK|READY|SYNCED|VALID|SAFE|ACTIVE)\b/.test(
      upper
    ) ||
    /(已提交|已通过|生效|安全|完成|允许|收敛|放行)/.test(trimmed)
  ) {
    return { value: trimmed, tone: 'emerald' }
  }

  if (
    /\b(FAIL|FAILED|DENY|DENIED|REJECT|REJECTED|ERROR|ABORT|BLOCKED|CRASH|STALE|FORBIDDEN|413|400)\b/.test(
      upper
    ) ||
    /(拒绝|拦截|失败|作废|冲突|禁止|熔断|过期)/.test(trimmed)
  ) {
    return { value: trimmed, tone: 'rose' }
  }

  if (
    /\b(WAIT|WAITING|PAUSE|PAUSED|PENDING|WARN|WARNING|UNKNOWN|QUEUED|ASYNC|SOFT|HOLD|RETRY|IN_FLIGHT|PROVISIONAL)\b/.test(
      upper
    ) ||
    /(等待|暂停|排队|挂起|未确认|待定|重试|未知|暂不算数|阻断)/.test(trimmed)
  ) {
    return { value: trimmed, tone: 'amber' }
  }

  if (
    /\b(RUN|RUNNING|IN_REVIEW|SYNC|HARD|COMPACT|APPLY|REOPEN|RERUN)\b/.test(upper) ||
    /(运行中|重新运行|执行中|压缩中|重开|提交中|重跑)/.test(trimmed)
  ) {
    return { value: trimmed, tone: 'signal' }
  }

  return { value: trimmed, tone: 'neutral' }
}
