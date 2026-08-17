---
title: "The vDSO — Some Syscalls Never Leave User Space"
date: 2026-06-13
tags: ["systems", "linux", "performance"]
description: "How Linux serves hot syscalls like gettimeofday() from a kernel-mapped shared library without ever paying the context-switch cost."
---

## A syscall that isn't a syscall

A real `syscall` instruction traps into the kernel: it flushes the pipeline,
switches the privilege level, and pays for the round trip. For something called
millions of times a second — `gettimeofday()`, `clock_gettime()` — that cost
dominates. The kernel's fix is the **vDSO** (virtual dynamic shared object).

## How it works

At process startup the kernel maps a tiny shared library straight into every
program's address space. You can see it:

```sh
cat /proc/self/maps | grep vdso
# 7ffff7ffd000-7ffff7ffe000 r-xp ... [vdso]
```

For a handful of read-only "give me kernel data" calls, glibc's wrapper jumps
into the vDSO code **inside user space** instead of issuing a trap. The kernel
keeps a page of frequently-updated data (the current time, for instance) mapped
read-only, and the vDSO just reads it.

## Why it matters

- `clock_gettime(CLOCK_MONOTONIC)` becomes a memory read, not a context switch.
- It's transparent — you call the normal glibc function and never know whether
  it went through the vDSO or fell back to a real syscall.
- It pairs directly with how glibc sits between your program and the kernel:
  the vDSO is the kernel handing glibc a shortcut for the hottest paths.

The lesson: the fastest syscall is the one you never make.
