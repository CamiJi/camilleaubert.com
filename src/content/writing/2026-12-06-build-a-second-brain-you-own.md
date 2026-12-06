---
title: "Building a sovereign second brain"
date: 2026-12-06
excerpt: "Your notes should not live in someone else's database. Markdown, Git, voice dictation and an agent: the architecture I use, for less than €2 a month."
lang: en
translationOf: 2026-12-06-second-cerveau-souverain
draft: false
---

![A small figure pushes his notes into his own vault, while locked silos charge at the door](/writing/second-cerveau-souverain/cover-cartoon.jpg)

Modern note-taking tools share a flaw, and it is structural. Notion, Obsidian and their cousins promise you clearer thinking, then lock your intellectual capital inside a closed database, a proprietary format and a recurring subscription. The day the vendor changes strategy, shuts the service down or moves AI behind a paid plan, access to your own reflections turns into a line on an invoice.

Even when the files stay on your disk, it is the application, the sync and the pace of change that remain in someone else's hands. You are renting your own memory.

I built mine differently, for free, on my VPS. A second brain that keeps my data at home, in files any tool will still read in ten years. As an AI solutions architect, I apply the same standard to my own setup as to an enterprise system: data sovereignty, durable formats, and an agent that can query the whole thing.

## Four architectural principles

1. **Immediate readability.** A Markdown file opens in a text editor, a `grep`, a script. No server, no licence, no app version to track down.
2. **No proprietary lock-in.** The format is a de facto standard; the tool is just a window on top of it. Switching editors breaks nothing.
3. **Native traceability.** Every note is dated by a commit. You know what was written, when, and what changed since — without a third-party database.
4. **Queryable and actionable.** The corpus is not a graveyard: an agent can read it, search it, fix it and write to it.

Frictionless capture is not a separate principle, it is the condition of use. If writing a note takes more than ten seconds, you stop writing notes — and the best system in the world stays empty.

## The full architecture

```
Phone (voice dictation)
    │  native transcription
    ▼
Markdown files  ──►  Git (VPS + private repo)
    ▲                        │
    │                        ▼
Editor (VS Code, WSL 2)  ◄──  Agent (OpenCode + OpenRouter)
```

Three building blocks, one format. The phone captures, Git keeps, the agent queries and writes. Nothing else.

## Storage: files and versioning

The foundation is a folder of Markdown files, versioned in a private Git repository hosted on my VPS. No database, no service to maintain: a filesystem and a history.

Git does the job you normally ask a note-taking app to do. Every addition is a commit, therefore dated. Every correction is a readable diff. Nothing is lost, nothing is rewritten silently — and if a manipulation goes wrong, you roll back.

I work in VS Code, on my WSL 2 environment. The same folder is reachable from the server and from my phone. There is no sync to babysit, no version conflict, no "premium" feature standing between me and my own files.

## Capture: dictate instead of type

An idea does not show up when you are sitting at a keyboard. It arrives while walking, driving, between two meetings. So the entry point of the system is the voice.

I use the native transcription on my Samsung phone. It is free, already installed, and turns my voice into text directly — no third-party service, no subscription, no extra app in the stack.

I dictate, the transcription lands in the repository, and the note exists. The entry cost is close to zero, which is exactly the condition for the system to stay alive.

## Intelligence: the agent, directly on the repository

This is the centrepiece, the part that turns a folder of files into a real asset.

You could build a full RAG pipeline: chunking, embeddings, a vector store, retrieval. For a few hundred notes, that is a lot of plumbing for very little benefit. I chose something simpler: the agent works directly on the repository.

OpenCode, on mobile, connected to OpenRouter. Running cost stays under €2 a month. And concretely, from my phone:

- "Find all my notes on this topic."
- "Create a note for what I just said."
- "Summarise my reading notes from this week."

The agent reads the files, searches, cross-checks, writes. I did not build a machine to query my own memory: I plugged an agent into a folder.

## What it changes day to day

**Continuity.** A note dictated in the morning is edited in VS Code, in my WSL 2 environment, and immediately available and queryable on my phone. The desk and the road are no longer two worlds.

**Compounding.** My notes no longer die in a chat history. They accumulate, connect, get corrected.

**Independence.** No vendor can cut off my access, raise my subscription or move my data. The day a tool annoys me, I switch — the files stay.

**Memory.** A chat thread forgets as soon as the context overflows. The agent goes and fetches the information from my personal base, at the moment it needs it. The limit is no longer the context window, it is the quality of what I wrote.

## Build assets, don't rent tools

This approach sums up my engineering philosophy: open standards, ownership of your data, and AI as a light orchestration layer rather than an expensive black box.

A second brain is not a product you subscribe to. It is an asset you build, one file at a time.

---

*Camille Aubert — December 2026*
