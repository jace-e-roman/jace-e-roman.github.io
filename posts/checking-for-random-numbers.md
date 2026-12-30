---
title: How to catch a random number generator in a spreadsheet
summary: Inside the new check in qevora Studio, including how we tested it and what it still misses.
topic: Engineering
date: 2026-12-29
sprite: scope
mosaic: violet
---
qevora Studio 0.5.1 has a new check in its data integrity audit. Give it a table and it tells you if a column matches the output of a common random number generator. It runs on your own Mac.

Here's how it works, and where it stops working.

## The idea

A generator with a known seed always produces the same list. If a column of "measurements" is that list, stretched and shifted into a sensible range, then a straight line maps one onto the other almost perfectly.

So the check doesn't need to guess the average or the spread. It slides your column along each known list and asks how well a straight line fits.

```python
seeds = range(1001)            # plus years and favorites like 1234, 31337
for seed in seeds:
    draws = generator(seed, 2000)
    for start in range(len(draws) - n):
        fit = r_squared(column, draws[start:start + n])
```

This is a simplified version. The real one compares many seeds at once, and it allows for all the comparisons it makes, because if you try millions of pairs some will look close by luck.

## What it covers

| Generator | Normal | Uniform |
|---|---|---|
| NumPy | Yes | Yes |
| Python | Yes | Yes |
| R | Yes | Yes |
| MATLAB | No | Yes |

It tries about 1,060 seeds and the first 2,000 numbers from each. It needs at least 10 values, in their original order.

## How we tested it

{{tests}}

The first group shows it can find what it's looking for. The other two matter just as much, because a check that accuses honest data is worse than no check.

## What it misses

- Data that was shuffled or sorted after it was generated.
- Unusual seeds, or numbers from deep into the list.
- MATLAB's normal generator, which the 2021 *Nature* example in Blacklight's report used.
- Data made up in any other way.

A pass means "no match with these generators", and nothing more. A match isn't proof of intent either. The report names the generator, the seed and the starting position, so anyone can repeat the result.

[See the integrity tools on qevora.dev](https://qevora.dev/integrity/)
