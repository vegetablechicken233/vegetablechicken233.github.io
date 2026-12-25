# AGENTS.md

本仓库是 `https://vegetablechicken233.github.io` 个人主页工程（Vite + React 19 + TypeScript + Tailwind CSS v4 + Motion）。

## 核心规矩

1. **内容与代码解耦**：个人资料、指标与能力矩阵一律维护在 `content/profile.ts`；方法论长文放 `content/methodology/*.{zh,en}.md`；项目案例放 `content/projects/*.{zh,en}.md`。`src/lib/content.ts` 通过 `import.meta.glob` 自动发现，不得把业务长文硬编码进 TSX。
2. **中英双语同步**：任何新增 UI 文案必须同步补齐 `src/lib/i18n.ts` 的 `zh` 与 `en` 键；内容缺失单一语言时依赖加载器兜底，但正式交付须补齐双语。
3. **单一图标集**：全站锁死 `lucide-react`，禁止引入或混用 `@radix-ui/react-icons`、Heroicons 等其他图标库。
4. **动效与可访问性**：复用 `src/components/atoms/` 中的 `magicui`、`motion-primitives`、`reactbits` 真实组件原语，所有动画须尊重 `prefers-reduced-motion`。
5. **验收与部署边界**：
   - 改动提交前必须通过 `pnpm typecheck && pnpm build`，并检查 `dist/404.html` 存在。
   - 浏览器实景验证截图放在 `.verify-screenshots/`（已在 `.gitignore` 忽略，禁止提交进仓库）。
   - 未经主人明确确认，禁止创建远端仓库或执行 `git push`。
