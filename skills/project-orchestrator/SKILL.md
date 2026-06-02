---
name: project-orchestrator
description: Organizes many concurrent projects into a main orchestrator, project workrooms, and role-specific workers. Use when running multiple repos, Telegram workgroups, or business lanes at once and you need stable delegation, context isolation, and clear ownership. Also use for 작업방 구조 정리, 오케스트레이터 역할 분리, and workspace ownership cleanup.
---

# Project Orchestrator

## Overview
Project Orchestrator defines how to run a growing OpenClaw workspace without collapsing everything into one overloaded assistant context. It separates the system into a main orchestrator, project workrooms, and optional role workers so that priorities stay clear and project contexts do not contaminate each other.

## When to Use
- Running multiple active projects at the same time
- Managing several Telegram groups or workrooms
- Splitting execution between content, commerce, product, and client work
- Deciding whether work belongs in the main session, a project room, or a role-specific lane
- Designing a sustainable multi-agent operating model before moving to a heavier orchestration platform
- Not for one-off tasks that can be completed safely in a single session

## Core Model
Use this three-level structure.

1. **Main orchestrator**
   - Acts as the command center
   - Owns global priorities, routing, escalation, and final reporting
   - Avoids deep project execution unless necessary

2. **Project workrooms**
   - One per major project or business lane
   - Hold the persistent context for that project
   - Execute project-specific work and commands

3. **Role workers**
   - Optional lanes inside a project for repeated specialist work
   - Used for content, research, commerce, build, review, or publishing
   - Keep repetitive specialist tasks out of the project lead context

## Default Structure for This Workspace
Use this structure as the current working baseline.

```text
댕댕봇 메인
├─ MOM-voice 작업방
├─ prototype-factory 작업방
├─ 주식 실험실 작업방 (dragon-trader/stock-lab)
├─ marry1 작업방
└─ side-hustle-hq
   ├─ dragon-blog
   ├─ dragon-commerce
   ├─ dragon-build
   └─ tracked peer sessions: MOM-voice, prototype-factory, 주식 실험실
```

## Routing Rules
1. Send high-level planning, cross-project prioritization, and final operator reports to the main orchestrator.
2. Send project-specific execution into the matching workroom.
3. Create role workers only when a project has repeated specialist lanes.
4. Do not let project contexts drift into each other unless the user explicitly wants shared coordination.
5. Prefer command namespaces and group prompts that make ownership obvious.

## Design Rules
- One main orchestrator, not many competing mains
- One workroom per major project or business lane
- Role workers only when repetition justifies them
- Keep commands short and distinct by lane
- Prefer stable ownership over clever automation
- Treat the main orchestrator as a dispatcher and reviewer, not the dumping ground for everything

## Why This Matters
- Reduces context pollution between unrelated projects
- Makes Telegram group routing more understandable
- Supports incremental automation without a full platform migration
- Creates a clean path to future multi-agent orchestration platforms if needed

## Common Rationalizations
| Rationalization | Reality |
|---|---|
| One smart main assistant can hold everything | As projects grow, context pollution and priority confusion get worse. |
| Every project needs lots of sub-workers immediately | Too many workers create coordination overhead. Start simple and add lanes only when repetition proves the need. |
| It is fine if project contexts mix a little | Small leaks become recurring confusion, especially in long-running workrooms. |
| A new orchestration platform is required before better structure is possible | Clean structure can be implemented first inside the current system. |

## Red Flags
- The main session is doing detailed execution for every project
- Telegram groups have unclear ownership or overlapping command namespaces
- Different business lanes keep reusing the wrong context
- The user asks the same routing question repeatedly because the structure is unclear
- New workers are created faster than they are actually used

## Verification
After applying this skill, confirm:
- [ ] The main orchestrator role is clearly defined
- [ ] Each major project has one clear workroom or lane
- [ ] Specialist workers exist only where repetition justifies them
- [ ] Command ownership and channel purpose are easy to explain
- [ ] Cross-project coordination happens through the main orchestrator, not by context bleed
