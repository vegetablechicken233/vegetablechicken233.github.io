---
slug: backoff-chain
order: 2
title: backoff_chain
tagline: 基于 cenkalti/backoff 的 Go 链式流式指数退避重试库
category: open-source
featured: true
highlightMetric: Fluent Go API
techStack: [Go, Exponential Backoff, Resilience, Open Source]
repoUrl: https://github.com/vegetablechicken233/backoff_chain
demoUrl: ""
coverImage: ""
previewType: code
status: Open Source
---

## 背景与痛点

在 Go 服务端开发中，`cenkalti/backoff` 是最常用的指数退避库之一，但在复杂业务链路里，每处调用都要手动拼装 `ExponentialBackOff` 结构体、嵌套 `WithMaxRetries`、`WithContext` 与通知回调，样板代码冗长且可读性差。

## 设计理念

`backoff_chain` 在完整保留 `cenkalti/backoff` 稳定内核的基础上，提供了**零心智负担的链式流式 API（Fluent Chain API）**：

- 一眼读懂整个重试策略：初始间隔、退避倍率、随机抖动、最大重试次数、超时上下文与失败回调串联表达；
- 降低高并发 RPC / 外部 API 调用方的接入成本，避免团队里出现五花八门的手写 `for + sleep` 重试逻辑。

```go
err := backoff.NewChain().
    WithInitialInterval(100 * time.Millisecond).
    WithMaxElapsedTime(5 * time.Second).
    WithMaxRetries(4).
    WithContext(ctx).
    Retry(func() error {
        return callDownstreamService(ctx)
    })
```

## 工程价值

- 让重试策略像管道一样可组合、可复用、易于 Code Review；
- 与 Go `context.Context` 取消信号自然对齐，避免协程泄漏与雪崩重试。
