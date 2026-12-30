---
title: 500 papers published numbers a computer made up
summary: Blacklight Science scanned more than a million papers for the fingerprints of random number generators. You can try the trick behind it here.
topic: Research integrity
date: 2026-12-29
sprite: flask
mosaic: ember
lead: true
---
On December 10, a group called Blacklight Science [published a list of 500 papers](https://blacklight.science/posts/papers-report-rng-data/). In each one, numbers presented as measurements match what a common random number generator puts out.

They looked for this in the source data of more than a million papers. Most of the matches they found had a good explanation, such as a simulation the paper described. The 500 are cases where they found no statement that the numbers were simulated.

## Why this can be checked at all

Computers don't roll real dice. A random number generator starts from a number called a **seed** and follows a formula. The results look random, but the same seed gives the same numbers in the same order, every time, on every computer.

Try it. This is the generator Python uses.

{{seed}}

People pick the same few seeds over and over: 0, 1, 42, 123. So you can generate those lists ahead of time and look for them in published data.

## What a match looks like

One example on the list is a 2026 paper about athletes running 3,000 meters. Blacklight reports that its 15 oxygen readings equal `3.58 + 0.25 × z`, to 14 decimal places. Here `z` is just the first 15 numbers from NumPy's normal generator with seed 42. They put the odds of that happening by chance at around 1 in 10<sup>200</sup>.

## What a match doesn't tell you

It doesn't tell you why. A placeholder might have been left in a file, or a simulation might never have been labeled. Someone might have made the data up. Blacklight says it doesn't know how the numbers came to be in each paper.

The group also says its scan only covers common generators with fixed seeds, in journals whose source data it could reach. Finding nothing doesn't prove a dataset is real.

## If you publish data

- Label simulated and placeholder numbers in the file itself, not only in your notes.
- Keep the first raw export from the instrument, untouched.
- Check your own files before you submit. [The next story](/checking-for-random-numbers/) covers how we built a check that does this.

### Sources

- Blacklight Science, [Hundreds of papers report randomly generated numbers as data](https://blacklight.science/posts/papers-report-rng-data/), December 10, 2026. The page has been updated since, including author responses. Read December 29, 2026.
