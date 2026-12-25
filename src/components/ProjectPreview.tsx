import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Fingerprint,
  GitBranch,
  Layers,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import type { ProjectItem } from '@/lib/content'
import type { Locale } from '@content/profile'
import { cn } from '@/lib/utils'

interface ProjectPreviewProps {
  project: ProjectItem
  locale: Locale
  compact?: boolean
}

/**
 * Software-native miniature architectural preview for each core system.
 * - If `project.coverImage` is set, displays the real screenshot/diagram.
 * - Otherwise renders an authentic miniature system artifact matched to `project.previewType`:
 *   1. `runtime`    — Command Queue → Pure handle(copy) → Atomic Commit & Semantic Fingerprint
 *   2. `flywheel`   — Postmortem (Derived FSM) → Pattern Wiki (Verified Quotes) → Risk Recall & 3D RBAC
 *   3. `compaction` — YEF Invariant ([Head][Y + Bypass][Tail][Current]) & 3-Tier Trigger
 */
export function ProjectPreview({ project, locale, compact = false }: ProjectPreviewProps) {
  const prefersReducedMotion = useReducedMotion()

  if (project.coverImage) {
    return (
      <div className="overflow-hidden rounded-[8px] border border-border bg-[var(--surface-panel)]">
        <img
          src={project.coverImage}
          alt={project.title}
          className={cn('w-full object-cover', compact ? 'h-48' : 'h-60')}
        />
      </div>
    )
  }

  const heightClass = compact ? 'min-h-[208px]' : 'min-h-[252px]'

  // 1. Project 01: Durable Agentic Runtime
  if (project.previewType === 'runtime') {
    const stages =
      locale === 'zh'
        ? [
            { code: '01', name: '单写者队列', meta: compact ? 'Queue' : 'Command Queue' },
            { code: '02', name: '副本纯求值', meta: compact ? 'handle()' : 'handle(copy) + diff' },
            { code: '03', name: '原子提交', meta: compact ? 'Level+Job' : 'Level-Check + Job' },
          ]
        : [
            { code: '01', name: compact ? 'Queue' : 'Command Queue', meta: compact ? 'Single-writer' : 'Single-writer FIFO' },
            { code: '02', name: 'Pure handle()', meta: compact ? 'settle+diff' : 'settle + hook + diff' },
            { code: '03', name: compact ? 'Commit' : 'Atomic Commit', meta: compact ? 'Level+Job' : 'Level-check + Job' },
          ]

    return (
      <div
        className={cn(
          'flex flex-col justify-between overflow-hidden rounded-[8px] border border-border bg-[var(--surface-recessed)] p-3.5 sm:p-4',
          heightClass
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5 font-mono text-[10.5px]">
          <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-foreground">
            <Cpu className="h-3.5 w-3.5 shrink-0 text-[var(--signal)]" />
            <span className="truncate">
              {compact ? 'DURABLE RUNTIME' : 'DURABLE RUNTIME · SINGLE-WRITER'}
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[var(--led-green)]/12 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--led-green)]">
            <GitBranch className="h-3 w-3" />
            <span>0 WRITES</span>
          </span>
        </div>

        {/* 3-Stage Atomic Pipeline */}
        <div className="my-3 grid grid-cols-3 gap-2">
          {stages.map((stage, idx) => (
            <motion.div
              key={stage.code}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: idx * 0.05 }}
              className="flex flex-col justify-between rounded-[6px] border border-border bg-card p-2.5"
            >
              <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                <span className="font-bold text-[var(--signal)]">{stage.code}</span>
                {idx < stages.length - 1 ? (
                  <ArrowRight className="h-3 w-3 opacity-50" />
                ) : (
                  <CheckCircle2 className="h-3 w-3 text-[var(--led-green)]" />
                )}
              </div>
              <div className="mt-2 text-[11.5px] leading-snug font-semibold text-foreground sm:text-[12px]">
                {stage.name}
              </div>
              <div className="mt-1 truncate font-mono text-[9.5px] text-muted-foreground">
                {stage.meta}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Semantic Confirmation Fingerprint Bar */}
        <div className="flex items-center justify-between gap-2 rounded-[5px] border border-border bg-[#1B1D22] px-3 py-1.5 font-mono text-[10px] text-[#E7E5DE] sm:text-[10.5px]">
          <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
            <Fingerprint className="h-3.5 w-3.5 shrink-0 text-[#DF6E4B]" />
            <span className="truncate">
              {compact
                ? 'fp: sha256(plan,gate)'
                : locale === 'zh'
                  ? 'fp: sha256(plan,gate) 校验一致 · 人工暂停态保留'
                  : 'fp: sha256(plan,gate) verified · manual pause respected'}
            </span>
          </span>
          <span className="shrink-0 text-[#56B898]">COMMITTED</span>
        </div>
      </div>
    )
  }

  // 2. Project 02: Postmortem & Risk Flywheel
  if (project.previewType === 'flywheel') {
    const loops =
      locale === 'zh'
        ? [
            {
              stage: '复盘底座',
              detail: compact ? 'Derived FSM' : 'Clean Core · Derived FSM (NEW→DONE)',
              badge: '双轨质检',
            },
            {
              stage: '模式图谱',
              detail: compact ? '逐字核验·代谢' : '程序化逐字核验 · 时间×区分度评分',
              badge: '匹配先例',
            },
            {
              stage: '变更门禁',
              detail: compact ? 'Diff 召回' : 'Code Diff 多通道召回 · 断点续跑',
              badge: '事前拦截',
            },
          ]
        : [
            {
              stage: 'Postmortem',
              detail: compact ? 'Derived FSM' : 'Clean Core · Derived FSM (NEW→DONE)',
              badge: 'Dual QC',
            },
            {
              stage: 'Pattern Graph',
              detail: compact ? 'Quote Check' : 'Literal Quote Check · Time×Specificity',
              badge: 'Precedent',
            },
            {
              stage: 'Merge Gate',
              detail: compact ? 'Diff Recall' : 'Code Diff Recall · Hash Checkpoint',
              badge: 'Intercept',
            },
          ]

    return (
      <div
        className={cn(
          'flex flex-col justify-between overflow-hidden rounded-[8px] border border-border bg-[var(--surface-recessed)] p-3.5 sm:p-4',
          heightClass
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5 font-mono text-[10.5px]">
          <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-foreground">
            <RefreshCw className="h-3.5 w-3.5 shrink-0 text-[var(--signal)]" />
            <span className="truncate">
              {compact ? 'RISK FLYWHEEL · CORE' : 'CLOSED-LOOP FLYWHEEL · CLEAN CORE'}
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[var(--led-green)]/12 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--led-green)]">
            <ShieldCheck className="h-3 w-3" />
            <span>3D RBAC</span>
          </span>
        </div>

        <div className="my-2.5 space-y-1.5">
          {loops.map((row, idx) => (
            <motion.div
              key={row.stage}
              initial={prefersReducedMotion ? false : { opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.04 }}
              className="flex items-center justify-between gap-2 rounded-[6px] border border-border bg-card px-2.5 py-1.5 text-[11.5px] sm:px-3"
            >
              <div className="flex min-w-0 items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--led-green)]" />
                <span className="shrink-0 font-semibold text-foreground">{row.stage}</span>
                <span className="truncate font-mono text-[10px] text-muted-foreground">
                  {row.detail}
                </span>
              </div>
              <span className="shrink-0 rounded bg-[var(--surface-panel)] px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-foreground">
                {row.badge}
              </span>
            </motion.div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 rounded-[5px] border border-border bg-[#1B1D22] px-3 py-1.5 font-mono text-[10px] text-[#E7E5DE] sm:text-[10.5px]">
          <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
            <Lock className="h-3 w-3 shrink-0 text-[#DF6E4B]" />
            <span className="truncate">
              {compact ? 'f(agent, FINALIZE, REVIEW)' : 'f(agent, SYSTEM_FINALIZE, IN_REVIEW)'}
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[#DF6E4B]">
            <ShieldAlert className="h-3 w-3" />
            <span>DENY</span>
          </span>
        </div>
      </div>
    )
  }

  // 3. Project 03: Near-Lossless Context Compaction (YEF Invariant)
  const slots =
    locale === 'zh'
      ? [
          { tag: 'HEAD', name: compact ? '头部' : '固定头部', meta: compact ? 'Rules' : 'System & Rules', accent: false },
          { tag: compact ? 'Y' : 'Y · 摘要', name: compact ? '摘要旁路' : '双摘要 + 旁路', meta: compact ? '失败/文件' : '失败栈 / 文件清单', accent: true },
          { tag: 'E · F', name: compact ? '原文' : '尾部原文', meta: compact ? '配对完整' : 'Tool 配对完整', accent: false },
          { tag: 'NOW', name: compact ? '当前' : '当前指令', meta: compact ? 'Turn' : 'User Turn', accent: false },
        ]
      : [
          { tag: 'HEAD', name: compact ? 'Head' : 'Pinned Head', meta: compact ? 'Rules' : 'System & Rules', accent: false },
          { tag: compact ? 'Y' : 'Y · SUM', name: compact ? 'Bypass' : 'Summary+Bypass', meta: compact ? 'Err/Files' : 'Errors / Files', accent: true },
          { tag: 'E · F', name: compact ? 'Tail' : 'Tail Raw', meta: compact ? 'Paired' : 'Paired tools', accent: false },
          { tag: 'NOW', name: compact ? 'Now' : 'Current', meta: compact ? 'Turn' : 'User Turn', accent: false },
        ]

  return (
    <div
      className={cn(
        'flex flex-col justify-between overflow-hidden rounded-[8px] border border-border bg-[var(--surface-recessed)] p-3.5 sm:p-4',
        heightClass
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5 font-mono text-[10.5px]">
        <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-foreground">
          <Layers className="h-3.5 w-3.5 shrink-0 text-[var(--signal)]" />
          <span className="truncate">
            {compact ? 'YEF INVARIANT (HC0)' : 'YEF INVARIANT (HC0) · CRDT JOIN'}
          </span>
        </span>
        <span className="shrink-0 rounded bg-[var(--signal-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--signal)]">
          HC0–HC15
        </span>
      </div>

      {/* YEF In-Place Context Window Strip */}
      <div className="my-3 grid grid-cols-4 gap-1.5">
        {slots.map((slot, idx) => (
          <motion.div
            key={slot.tag}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: idx * 0.04 }}
            className={cn(
              'flex flex-col justify-between rounded-[6px] border p-2',
              slot.accent
                ? 'border-[var(--signal)]/60 bg-[var(--signal-soft)]'
                : 'border-border bg-card'
            )}
          >
            <span
              className={cn(
                'truncate font-mono text-[9.5px] font-bold',
                slot.accent ? 'text-[var(--signal)]' : 'text-muted-foreground'
              )}
            >
              {slot.tag}
            </span>
            <div className="mt-1.5 truncate text-[11px] font-semibold text-foreground">
              {slot.name}
            </div>
            <div className="mt-0.5 truncate font-mono text-[9px] text-muted-foreground">
              {slot.meta}
            </div>
          </motion.div>
        ))}
      </div>

      {/* 3-Tier Trigger + Pruning Proof Strip */}
      <div className="flex items-center justify-between gap-2 rounded-[5px] border border-border bg-[#1B1D22] px-3 py-1.5 font-mono text-[10px] text-[#E7E5DE]">
        <span className="truncate">
          {compact ? (
            <>
              <span className="text-[#56B898]">ASYNC 70%</span> ·{' '}
              <span className="text-[#DF6E4B]">SYNC 85%/413</span>
            </>
          ) : (
            <>
              NONE &lt;70% · <span className="text-[#56B898]">ASYNC 70%</span> ·{' '}
              <span className="text-[#DF6E4B]">SYNC 85%/413</span>
            </>
          )}
        </span>
        <span className="shrink-0 text-[#9A9CA6]">{compact ? 'min(p,c)' : 'min(prune, cut)'}</span>
      </div>
    </div>
  )
}
