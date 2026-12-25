import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  GitBranch,
  Layers,
  ShieldCheck,
  Terminal,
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
 * Software-native miniature preview for projects.
 * - If `project.coverImage` is configured in frontmatter, renders the real screenshot/diagram.
 * - Otherwise auto-renders an authentic software artifact preview (code editor, CLI session,
 *   agent pipeline, or cross-model eval matrix) matched to `project.previewType`.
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

  const heightClass = compact ? 'min-h-[196px]' : 'min-h-[244px]'

  // 1. Go / Library Code Preview (e.g. backoff_chain)
  if (project.previewType === 'code') {
    const codeLines = [
      { n: '01', content: 'err := backoff.NewChain().', accent: false },
      { n: '02', content: '  WithInitialInterval(100 * time.Millisecond).', accent: false },
      { n: '03', content: '  WithMaxElapsedTime(5 * time.Second).', accent: false },
      { n: '04', content: '  WithMaxRetries(4).WithContext(ctx).', accent: true },
      { n: '05', content: '  Retry(func() error {', accent: false },
      { n: '06', content: '    return callDownstreamService(ctx)', accent: false },
      { n: '07', content: '  })', accent: false },
    ]
    return (
      <div
        className={cn(
          'flex flex-col overflow-hidden rounded-[8px] border border-border bg-[#1B1D22] text-[#E7E5DE]',
          heightClass
        )}
      >
        <div className="flex items-center justify-between border-b border-white/10 bg-[#15171B] px-3.5 py-2 font-mono text-[10.5px] text-[#9A9CA6]">
          <span className="inline-flex items-center gap-1.5 text-[#ECEAE4]">
            <Code2 className="h-3.5 w-3.5 text-[#DF6E4B]" />
            <span>chain_retry.go</span>
          </span>
          <span className="rounded bg-white/8 px-1.5 py-0.5 text-[10px] text-[#56B898]">
            Go · Fluent API
          </span>
        </div>

        <div className="flex-1 space-y-1 p-3.5 font-mono text-[11.5px] leading-[1.6]">
          {codeLines.map((line, i) => (
            <motion.div
              key={line.n}
              initial={prefersReducedMotion ? false : { opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.22, delay: i * 0.03 }}
              className={cn(
                'flex items-center gap-3 rounded px-1.5',
                line.accent && 'bg-[#DF6E4B]/14 text-[#F5F4F0]'
              )}
            >
              <span className="w-4 shrink-0 select-none text-[10px] text-[#666A75]">
                {line.n}
              </span>
              <span className="truncate whitespace-pre">{line.content}</span>
            </motion.div>
          ))}
        </div>
      </div>
    )
  }

  // 2. CLI / Local-First Tooling Terminal Preview (e.g. arc-forever)
  if (project.previewType === 'terminal') {
    const logs =
      locale === 'zh'
        ? [
            { cmd: '$ arc-forever inspect --profile default', kind: 'cmd' },
            { cmd: '✓ 已检测到本地 Spaces 与固定标签（14 个工作区）', kind: 'ok' },
            { cmd: '✓ 云端账号强校验依赖已解耦，保留离线启动能力', kind: 'ok' },
            { cmd: '✓ 零后台常驻进程 · 所有变更支持一键回滚', kind: 'ok' },
            { cmd: '→ 状态：Local-First Continuity 已就绪', kind: 'accent' },
          ]
        : [
            { cmd: '$ arc-forever inspect --profile default', kind: 'cmd' },
            { cmd: '✓ Local Spaces & pinned tabs detected (14 workspaces)', kind: 'ok' },
            { cmd: '✓ Cloud login coupling bypassed for offline startup', kind: 'ok' },
            { cmd: '✓ Zero background daemons · fully reversible config', kind: 'ok' },
            { cmd: '→ Status: Local-First Continuity Ready', kind: 'accent' },
          ]
    return (
      <div
        className={cn(
          'flex flex-col overflow-hidden rounded-[8px] border border-border bg-[#1B1D22] text-[#E7E5DE]',
          heightClass
        )}
      >
        <div className="flex items-center justify-between border-b border-white/10 bg-[#15171B] px-3.5 py-2 font-mono text-[10.5px] text-[#9A9CA6]">
          <span className="inline-flex items-center gap-1.5 text-[#ECEAE4]">
            <Terminal className="h-3.5 w-3.5 text-[#DF6E4B]" />
            <span>zsh — {project.slug}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] text-[#56B898]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#56B898]" />
            macOS Local
          </span>
        </div>

        <div className="flex-1 space-y-2 p-3.5 font-mono text-[11.5px] leading-[1.6]">
          {logs.map((row, idx) => (
            <motion.div
              key={row.cmd}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.04 }}
              className={cn(
                'truncate',
                row.kind === 'cmd' && 'font-semibold text-[#F5F4F0]',
                row.kind === 'ok' && 'text-[#56B898]',
                row.kind === 'accent' && 'pt-1 font-semibold text-[#DF6E4B]'
              )}
            >
              {row.cmd}
            </motion.div>
          ))}
        </div>
      </div>
    )
  }

  // 3. Cross-Model Eval & Visual Diff Matrix Preview (e.g. EvalGuard Studio)
  if (project.previewType === 'eval') {
    const checks =
      locale === 'zh'
        ? [
            { name: '异构模型交叉评审', detail: '2/2 一致性通过', ok: true },
            { name: '1440×900 桌面实景', detail: '对比度 & 对齐 0 告警', ok: true },
            { name: '390×844 窄屏巡检', detail: '0px 横向溢出', ok: true },
          ]
        : [
            { name: 'Cross-Model Peer Review', detail: '2/2 consensus verified', ok: true },
            { name: '1440×900 Desktop Audit', detail: 'Contrast & grid clean', ok: true },
            { name: '390×844 Mobile Audit', detail: '0px horizontal overflow', ok: true },
          ]

    return (
      <div
        className={cn(
          'flex flex-col justify-between overflow-hidden rounded-[8px] border border-border bg-[var(--surface-recessed)] p-4',
          heightClass
        )}
      >
        <div className="flex items-center justify-between border-b border-border pb-2.5 font-mono text-[10.5px]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--signal)]" />
            <span>EVAL MATRIX · DIFF GUARD</span>
          </span>
          <span className="rounded bg-[var(--led-green)]/12 px-2 py-0.5 font-semibold text-[var(--led-green)]">
            {project.highlightMetric}
          </span>
        </div>

        <div className="my-3 space-y-2">
          {checks.map((item, idx) => (
            <motion.div
              key={item.name}
              initial={prefersReducedMotion ? false : { opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.05 }}
              className="flex items-center justify-between gap-2 rounded-[6px] border border-border bg-card px-3 py-2 text-[12px]"
            >
              <span className="inline-flex items-center gap-2 font-medium text-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--led-green)]" />
                <span className="truncate">{item.name}</span>
              </span>
              <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground">
                {item.detail}
              </span>
            </motion.div>
          ))}
        </div>

        <div className="flex items-center justify-between font-mono text-[10.5px] text-muted-foreground">
          <span>CI GATE · GITHUB ACTIONS</span>
          <span className="text-[var(--led-green)]">ALL CHECKS PASS</span>
        </div>
      </div>
    )
  }

  // 4. Default: AI Agent Harness Execution Pipeline Preview (e.g. Agent Harness Kit)
  const stages =
    locale === 'zh'
      ? [
          { code: '01', name: '任务契约解析', meta: '目标 & 非目标锁定' },
          { code: '02', name: 'Worktree 隔离', meta: '读写边界零冲突' },
          { code: '03', name: '硬门禁验收', meta: 'typecheck · build · UI' },
        ]
      : [
          { code: '01', name: 'Contract Parser', meta: 'Scope & invariants' },
          { code: '02', name: 'Worktree Runner', meta: 'Isolated write paths' },
          { code: '03', name: 'Gatekeeper', meta: 'typecheck · build · UI' },
        ]

  return (
    <div
      className={cn(
        'flex flex-col justify-between overflow-hidden rounded-[8px] border border-border bg-[var(--surface-recessed)] p-4',
        heightClass
      )}
    >
      <div className="flex items-center justify-between border-b border-border pb-2.5 font-mono text-[10.5px]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
          <Layers className="h-3.5 w-3.5 text-[var(--signal)]" />
          <span>HARNESS PIPELINE · ARCHITECTURE</span>
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-[var(--led-green)]">
          <GitBranch className="h-3 w-3" />
          <span>{project.highlightMetric}</span>
        </span>
      </div>

      {/* Horizontal 3-Stage Pipeline */}
      <div className="my-3 grid grid-cols-3 gap-2">
        {stages.map((stage, idx) => (
          <motion.div
            key={stage.code}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: idx * 0.06 }}
            className="relative flex flex-col justify-between rounded-[6px] border border-border bg-card p-2.5"
          >
            <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
              <span className="font-bold text-[var(--signal)]">{stage.code}</span>
              {idx < stages.length - 1 ? (
                <ArrowRight className="h-3 w-3 opacity-50" />
              ) : (
                <CheckCircle2 className="h-3 w-3 text-[var(--led-green)]" />
              )}
            </div>
            <div className="mt-2 text-[12px] leading-snug font-semibold text-foreground">
              {stage.name}
            </div>
            <div className="mt-1 truncate font-mono text-[9.5px] text-muted-foreground">
              {stage.meta}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-[5px] border border-border bg-[#1B1D22] px-3 py-1.5 font-mono text-[10.5px] text-[#E7E5DE]">
        <span className="truncate">$ harness verify --gates typecheck,build,visual</span>
        <span className="ml-2 shrink-0 text-[#56B898]">EXIT 0</span>
      </div>
    </div>
  )
}
