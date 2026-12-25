---
slug: backoff-chain
order: 2
title: backoff_chain
tagline: A fluent, chain-style Go exponential backoff library built atop cenkalti/backoff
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

## Problem Statement

`cenkalti/backoff` is a battle-tested staple in Go services, yet configuring exponential intervals, jitter, retry caps, `context.Context` propagation, and retry hooks typically produces repetitive, deeply nested boilerplate across every downstream caller.

## Design Approach

`backoff_chain` preserves the proven engine of `cenkalti/backoff` while exposing a clean **fluent, chainable builder API**:

- Expresses retry policies top-to-bottom at a glance—initial interval, backoff factor, retry bounds, context cancellation, and notification hooks;
- Eliminates ad-hoc `for + time.Sleep` loops across microservices and RPC clients.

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

## Engineering Impact

- Makes resilience policies readable, composable, and effortless to audit in code review;
- Respects Go context cancellation cleanly to prevent goroutine leaks and retry storms.
