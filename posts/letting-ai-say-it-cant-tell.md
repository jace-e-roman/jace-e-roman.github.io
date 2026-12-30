---
title: We let an AI say "I can't tell", and it got more right
summary: Same small model, same 200 test cases. Organizing the evidence first took serious errors from 12 to 0.
topic: AI agents
date: 2026-12-29
sprite: network
mosaic: blue
---
Real records are messy. Some are out of date and some contradict each other. Some are missing. An AI agent that has to give an answer anyway will give one, and it will often sound sure.

AEGIS is a research project that tests a different setup. The agent can pass a case to a person when the records can't settle it, and that counts as correct when it's the right call.

## The test

There were 200 made-up scenarios the system had never been tuned on. Each one went to the same small model, Qwen3 4B, running on a Mac. It was run two ways:

- **Agent alone.** The model reads the records and decides.
- **With organized evidence.** The records are sorted first: where each came from, which is newer, which one replaces another. Then the model decides.

{{aegis}}

A "serious error" here means a wrong answer given with high confidence, or given when the records couldn't settle the case.

## What changed

The model itself didn't change. What changed was how the evidence reached it. It answered more cases by itself, 56 instead of 35, and none of those 56 answers was wrong.

It still passed 144 of the 200 cases to a person. That was the right call in 78 of them. The other 66 could have been answered from the records, which is why the total is 67% and not higher.

## What this doesn't show

The scenarios are synthetic: fictional depot ledgers and document timelines, all noncombat. This is one small model on one set of tests. It says nothing yet about real records or larger models.

[Read the code and manuscript on GitHub](https://github.com/jace-e-roman/aegis)
