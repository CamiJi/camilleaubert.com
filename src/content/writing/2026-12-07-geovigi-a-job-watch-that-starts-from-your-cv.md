---
title: "GeoVigi: a job watch that starts from your CV"
date: 2026-12-07
excerpt: "A CV in, a ranked email out, every 72 hours. What twenty-five public sources, an LLM at $0.00026 per task and one botched database migration taught me about automated job watching."
lang: en
translationOf: 2026-12-07-geovigi-une-veille-qui-part-de-ton-cv
draft: false
---

![GeoVigi — one CV, twenty-five public sources, one ranked email](/writing/geovigi/cover.webp)

*A personal project, running since October 2026. Two real profiles use it; names and CVs are deliberately left out of this article.*

## The problem isn't finding job ads

Every job board solves the same problem: showing a lot of ads. None of them solves mine, which is the opposite — **removing**. Search for "hotel director" or "geologist" on a generalist site and you get three hundred listings, almost none of them relevant: HR roles that mention the industry, PhD positions, public-sector competitions, expired ads.

A CV, on the other hand, is a concentrate of signals: skills, seniority, languages, geographic mobility, appetite for a type of role. That asymmetry is what makes the project possible. GeoVigi takes a CV and uses it first as a filter, then as a scoring rubric. Two people use it today, in very different sectors — hotel operations management in the Paris region on one side, geosciences nationwide on the other — and that is exactly what changed the architecture.

![The daily report: offers ranked by fit, with the model's rationale](/writing/geovigi/mail-report.webp)

## What GeoVigi does

Three stages, one SQLite file, no web server:

```
collect.py   →   score.py   →   report.py
 25 sources      LLM scores      daily email
 keywords        /100 + why      sorted by score
     ↓               ↓                  ↓
  ──────────────  SQLite  ───────────────
```

A systemd user timer runs the whole thing every 72 hours. Not `*/3` in cron: a monotonic interval avoids drift when the month changes, and the service runs on the same small box as the rest of my personal projects. Running cost: a few cents a month, plus a process that never asks for attention.

The email does more than rank ads. It opens with a **barometer — a seven-day market survey**: how many relevant ads came in, how that compares with the previous week, the average score, how many cleared the threshold, and the running total. On a recent run: 80 ads over the week against 48 the week before (+67%), 22 above threshold out of 81 scored, 212 ads tracked in total for an average of 34/100.

That is what turns a filter into a measuring instrument. When the volume doubles and the average doesn't move, it isn't the market opening up — it's one source that started publishing more loosely. And when the average climbs while volume drops, it's worth a closer look.

The rest of this article is the decisions that mattered — and the two that cost me something.

## Decision 1 — what you refuse to scrape matters as much as what you collect

LinkedIn is absent, and that is not an oversight. There is no public self-service job search API: the *Job Posting API* is for **posting** ads, not reading them, and the partner programme is application-only. Scraping violates the terms of use and puts the person's account at risk of a ban. A job watch that gets its user banned isn't a job watch.

Same logic elsewhere. **Earthworks Jobs** published perfectly parseable JSON-LD — and explicitly forbids automated tools in §2.7 of its terms. Rejected. **Talent.com** serves a dynamic page with no usable structure. **Indeed**, **APEC** and **Jooble** return 403. **EURAXESS** is reachable but its `geologist` filter filters nothing: ten recent ads, all off-topic, and the supposed RSS feed 404s. Disabled until the POST form is understood.

What remains adds up to **twenty-five sources**: three EGU searches, about fifteen HelloWork and France Travail job-family pages (by job title, never by keyword, to stay inside `robots.txt`), Reed UK, L'Hôtellerie Restauration, Michael Page, the Journal des Palaces RSS feed, and three general-purpose JSON APIs. The discipline is simple and non-negotiable: respect `robots.txt`, identify the `User-Agent`, one request per second, no headless browser — the box doesn't have the RAM, and a website doesn't deserve a Chrome just to hand over HTML.

One source is worth telling, because it illustrates the hidden cost of an aggregator. **Journal des Palaces** publishes a clean RSS feed, but its Cloudflare answers 403 to the box's IP. Rather than give up or pretend to be a browser, the collector reads it through a reading proxy (`r.jina.ai`) that renders the feed as Markdown. That is a third-party dependency, with its own rate limits and its own format — hence the **"Sources: 25/25 OK"** line at the top of every email: it measures the health of the collection, not just its volume. A parser that breaks shows up on the first line.

That is the least spectacular part of the project and the one that took the most time. **The quality of a job watch is measured first by what it refuses to ingest.**

## Decision 2 — the score is called "fit /100", not "probability"

I could display a percentage chance of getting the job. That would be invented. I know neither the number of applicants, nor the process, nor the budget, nor the hiring manager. The model knows none of it either.

What it can do is read an ad and a career, then argue a degree of correspondence. So the metric is called what it is: a **fit score out of 100**, with a few sentences of rationale. It's less marketable and far more useful — when a score surprises you, the reason sits right next to it.

## Decision 3 — cost per task, not price per token

This is the most counter-intuitive part of the project, and the most reproducible.

Scoring an ad is a short LLM call: one prompt, one structured verdict. So I measured **the actual cost per task** rather than the price per million tokens: ten real ads, the same profile, `temperature 0`, exact cost read from OpenRouter usage.

- **`google/gemini-3.7-flash`** — $0.00292 per task, 11× the baseline. 5.9 s, 547 output tokens. Reliable, 10/10.
- **`xiaomi/mimo-v2.6-flash`** — $0.00026 per task. 5.4 s, 597 output tokens. Reliable, 10/10. This is the one I kept.
- **`qwen/qwen3.7-flash`** — $0.00044 per task, **1.7× more expensive than MiMo despite list prices 2 to 5 times lower**. 41.6 s, 2,784 output tokens, 9/10 (one HTTP 429), and two decisions flipped at the selection threshold: an ad scored 94 came out at 65, and one at 45 went to 55.

The lesson fits in one line: **what gets billed is the output**. Qwen's hidden reasoning is billed as generated text, on every call — hence a higher cost per task even though the sticker price is lower, with eight times the latency and degraded reliability.

No public benchmark tells you that. You have to measure your own task. The script is in the repo (`bench_cost.py`) and re-runs against any candidate model, which matters in a field where catalogues change every month.

## Decision 4 — the CV never leaves as-is

A CV contains a name, an address, a phone number, an email. None of that is useful for judging fit.

Before every call, the code strips the header and the Contact block, and sends only the career history with a deliberately coarse location ("France"). Scoring needs skills, seniority and the mobility area; it does not need to know who the person is.

That is basic data minimisation, and it is also what makes the project transposable to someone else without asking for blind trust.

## The day the email sent seven duplicates

The project started single-profile, with the score and the send date stored directly on the `offers` table. Moving to multi-profile relocated that information into `scores` and `reports` — cleanly, with a migration.

Except the migration assigned historical rows to "the historical recipient", resolved by a priority order. On a database where two profiles already coexisted, that order got it wrong. Scores and reports ended up attached to a `default` profile that was invisible to the active ones. The mechanical consequence: deduplication no longer saw already-sent ads, and **seven duplicates landed in Quentin's inbox on 10 November**.

The fix isn't glamorous: an explicit resolution of the legacy profile (`VIGIE_LEGACY_PROFILE`, then the single active profile, then a match against the configured recipient), an explicit warning when history cannot be reattached, and a regression test on the migration.

The real lesson isn't technical. On a personal project you convince yourself a schema migration is a detail because **the data is there**. It was there. It was no longer attached. Two different things — and one email too many to learn it.

## The devil is in the radius

One of the two profiles is looking in France, with a real mobility constraint. An ad 300 km away is noise, even at a score of 95.

Geocoding goes through the French national address database, and the rule is a hard cutoff beyond 45 km. It isn't a scoring parameter the model can negotiate: it's a filter applied afterwards, because a fact of life doesn't average out against a professional appetite. The other profile stays nationwide — hence configuration per profile rather than hardcoded values.

## The limits, honestly

- **No web app, and that's a choice.** A ranked email forces a ranking; a dashboard invites scrolling. The format constrains the product too: fifteen ads maximum, not three hundred.
- **False positives exist.** Scams, PhDs, public competitions. The model's `off-profile` verdict caps them, but it needs watching.
- **Sources are fragile.** A site that changes its page breaks a source. That's what `--check` is for, and it has to be re-run after every change.
- **France Travail still runs on its public page**, for lack of OAuth credentials for the official API. That's the next real improvement: more stable, better structured, and legitimate.

## What I take away

GeoVigi is not a product. It's an exercise in discipline applied to a personal problem: refusing the easy sources, naming a metric honestly, measuring a cost instead of reading a price list, minimising the data you send, and treating a database migration as a risky operation even when the database is 700 KB.

And in the end, a fifteen-line email every 72 hours — that earns back the time it took to build.
