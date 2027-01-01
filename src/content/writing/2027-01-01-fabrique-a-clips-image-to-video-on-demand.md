---
title: "Fabrique à clips: generate an image, validate it, set it in motion"
date: 2027-01-01
excerpt: "A $0.01 image validated before a $0.20 clip, an ffmpeg ping-pong that doubles duration for free, and a small server orchestrating with no GPU: the architecture, real costs and bugs of a five-second clip factory."
lang: en
translationOf: 2027-01-01-fabrique-a-clips-image-video-a-la-demande
draft: false
---

![Fabrique à clips cover: a validated still becomes a looping video clip](/writing/fabrique-a-clips/cover.webp)

*A private, single-user application hosted on my personal server. The address is deliberately not published here: this article is about technique, costs and lessons — not about access.*

## The problem: paying for video before knowing what it shows

Generating a video with AI costs twenty times an image. That order of magnitude structures everything else: a starting image costs about **$0.01**, a five-second clip **$0.20**. Generating video straight from text means paying full price to discover afterwards that the framing drifts, the hands are absurd, or the subject simply isn't the one you wanted.

The answer fits in one sentence: **validate the image before paying for the clip**. One cent to look at four candidates, pick one, retouch it — only then commit the video spend on a still whose content you know exactly. That is the whole architecture of Fabrique à clips, a small private application built over a few weeks on my usual server.

## What Fabrique à clips does

Four stages, a single code file, no local GPU:

```
Idea (free text)
    │
    ├─ 1 · LLM framing ──────► structured prompt (image + motion + dialogue)
    │                            │
    ├─ 2 · Image gallery ────► 4 candidates, one validated
    │                            │
    ├─ 3 · Variation ────────► retouches from the chosen image
    │                            │
    └─ 4 · Direction + video ► motion, dialogue, sound, clip
                                 │
                    local ffmpeg: web encoding,
                    free extension, playback montage
```

The server performs **no inference at all**. It orchestrates: it compiles the prompt with an LLM, calls specialized APIs (image, video, voice — all with a single pay-as-you-go provider), downloads the media, re-encodes it with `ffmpeg`, and serves it to the browser. The server itself is a small Lightsail box already running my other personal projects: the app runs on loopback behind an outbound tunnel and SSO authentication, for about thirty megabytes of RAM at idle. Marginal hosting cost: **zero** — the machine already exists.

The rest of this article covers the decisions that mattered — and the bugs that cost the most time.

## Decision 1 — image first, spend second

The pipeline is sequential, and each step is gated by the previous one:

- **Framing**: a free-text idea becomes, via an LLM, three structured prompts — image, motion, dialogue — editable by hand. Framing re-runs automatically when the idea changes; it costs on the order of a ten-thousandth of a dollar per call.
- **Gallery**: 4 image candidates at one cent apiece. Pick one, validate it — or retouch it.
- **Variation**: retouching an existing image ($0.04 per edit) preserves the subject's identity, where regenerating starts from zero. This is the project's core coherence mechanism: **never regenerate, edit**.
- **Video**: only then — the clip costs twenty times the image, and it launches on a validated still with a written direction.

A real session measured during development: framing ($0.0002) + 4 images ($0.04) + 1 retouch ($0.04) + 1 480p clip ($0.20) = **$0.2802** for a complete first clip, voice not included.

## Decision 2 — five seconds rented, ten seconds delivered

Clips are the dominant cost. The counter-move isn't at the provider, it's at home, in `ffmpeg`, for **$0 of API**:

- **Ping-pong**: the clip plays back in reverse after the end. 5 generated seconds → **10 readable seconds**. Any sound stays forward on the first pass — never reversed, which avoids a backwards voice on the second half.
- **Slow motion ×1.25** (`setpts`): 5 s → ~6.3 s, for slow movements — smoke, water, a drifting camera.
- **Fused loop**: a 0.5 s crossfade between the end and the start makes the junction invisible in looped playback, at constant duration.

Verified to the hundredth on test clips (10.000 s, 6.250 s, 5.000 s). The general lesson: **between the generated clip and the delivered clip sits a free local post-process** worth more than most generation parameters.

## Decision 3 — every model has its own prompt dialect

The project's most counter-intuitive lesson. I use three image model families, and the same prompt does not speak to them at all alike:

- The default model (FLUX family, T5 text encoder) understands **long prose**: full sentences, positions, counts. It follows the prompt closely.
- The alternative photo model is an **SDXL** checkpoint: its CLIP encoders truncate at ~77 tokens each and handle sentences poorly. The same prompt becomes a **short tag list**, subject first, quality last, capped around 340 characters, with its own parameters (CFG, steps, native SDXL frame sizes like 832×1216 rather than 720×1280). Without that translation, it "takes part of the prompt and improvises the rest" — exactly the symptom I chased for two days.
- The fast model (distilled to 8 steps) is quality-capped by construction: useful as a fallback, never as a default.

Framing therefore produces **two formulations of the same prompt**, and the call picks the dialect of the requested model. Some ceilings remain architectural, whatever the prompt: counting five distinct people is T5-model territory, not SDXL's.

## Decision 4 — everything is async, or the tunnel cuts you off

Generations last from seconds to minutes; the access tunnel cuts requests at around a hundred seconds. The first synchronous version produced exactly the expected bug: **HTTP 502 on the gallery**, images lost.

The rule became mechanical: **every long job is async** — framing, gallery, retouch, clip, voice, assembly — with a persisted status and browser polling. Two incidents followed, both instructive:

- **The global lock**: jobs held a lock during their provider calls, so a framing could end up stuck behind an image generation. The lock now covers only reload/charge/save, never network calls.
- **The read that overwrites**: refreshing a session's display rewrote its full state to disk — including, sometimes, the state from *before* a job that had just finished in between. Result: ghost "running" statuses forever. Reads no longer write anything; and at startup the service marks any lingering "running" status as failed ("restart and retry"), so the UI never polls a dead thread indefinitely.

## Decision 5 — coherence chains through stills

For a multi-shot scene, the temptation is to chain videos (last frame of clip 1 → first frame of clip 2). Drift accumulates and failures propagate. The chosen mechanism is the reverse: **chain the stills**.

Each next shot is described in free text ("she crosses the room toward the window, evening light"); the LLM reformulates it keeping the same people, then **four candidates** are generated by editing the previous shot's still. Validate one: it becomes the next shot's still, and you iterate. Clips then play back-to-back in a montage player — next/previous, thumbnails, loop — without even producing an assembled file.

Voices follow the same pragmatism: premium voices sound the most natural but some apply their own content filters to submitted text; the economical voice model doesn't filter but sounds robotic. Production picks the premium voice and **falls back to the economical one automatically on refusal**, with a visible note on the clip — no more silently muted clips, experienced twice before the fix.

## The costs, honestly

Prepaid balance (about $10 to start, no subscription):

| Item | Measured unit cost |
|---|---|
| LLM framing | ~$0.0002 – 0.001 |
| Image (default) | $0.01 |
| Retouch / next-shot candidate | $0.04 |
| Silent clip 480p, 5 s | $0.20 |
| Silent clip 720p, 5 s | $0.40 |
| Native sound clip 768p, 5 s | $0.17 |
| Premium voice, one line | ~$0.005 |
| Economical voice, one line | ~$0.0003 |
| Local extension (ping-pong, slow-mo, loop) | **$0** |

Two guardrails: a **per-session cap** ($3, raised after real use — $1 didn't cover three shots) checked before every paid call, with an exact free quote for each clip before launch; and the prepaid balance itself, a physical spending bound. The server, shared with my other projects, adds nothing.

## The limits, honestly

- **No local inference**, non-negotiable on a 2-vCPU box: everything depends on external APIs, their queues (one framing call took over 240 s one day) and their policies, which change without versioning.
- **Groups and counting** remain the weak spot of SDXL-class models; complex scenes belong to the default model.
- **Long or action-heavy video** stays fragile at providers; the pipeline assumes short, ambient shots rather than long sequences.
- **Fallback voice quality**: when a premium voice refuses a text, the economical model takes over — intelligible, but robotic.
- **The montage is playback**, not yet a file: ffmpeg assembly exists on the API side, but the interface chose chained playback — simpler and free.

## What I take away

Three things, applicable far beyond this project. First, **validate at $0.01 before paying $0.20**: when per-step costs vary by 20×, the sequence of validations *is* the architecture. Second, **local post-processing moves the paid/free boundary**: doubling a duration with `ffmpeg` costs compute the server already had, not one more API call. Third, **async state is the real product**: persisted statuses, late results discarded after cancellation, reads that must never write — that is where most incidents were decided, not in the models.

Fabrique à clips isn't a product. It's a small personal factory, built to learn what end-to-end image and video generation really costs — in money, in latency, and in bugs.
