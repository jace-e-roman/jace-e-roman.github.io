---
title: The result I took back
summary: A neural network looked bad at predicting drug toxicity. Then I ran the same code 21 more times.
topic: Machine learning
date: 2026-12-29
sprite: capsules
mosaic: pink
---
I compared several models on ClinTox, a public dataset of drugs labeled by whether they failed trials for toxicity. A graph neural network scored far below the simpler models, and I reported that they beat it.

I've withdrawn that claim. Here is why.

## Same code, different answer

Training a neural network involves chance, and a seed controls it. My first result came from one run. I reran the same model on the same data with the same settings 21 times, changing only the seed.

{{clintox}}

The score is average precision, where higher is better and 1 is perfect. My original numbers sat below the lowest rerun on one test, and near the bottom on the other. I still don't know exactly what went wrong in the original run.

## What I can still say

XGBoost, a simpler model, has the best single scores: 0.523 on the random split and 0.392 on the harder one. But the neural network's scores swing so much from run to run, with only ten toxic drugs in each test set, that I can't say which model is really better.

The simpler models gave exactly the same results when I reran them.

## The data had a problem too

Nineteen molecules appeared twice in the dataset, and every pair had conflicting labels: toxic in one row, not toxic in the other. Removing them raised the average score by 0.081 on the random split, a bigger gap than the one between the simpler models. Removing them also changed which molecules were tested, so part of that gap may come from the test itself.

## What I do now

- Run anything with a seed many times, and report the range.
- Look for duplicates before training, not after.
- Keep the wrong result on file, next to the note that corrects it.

This study predicts a benchmark label. It doesn't tell you whether a drug is safe.

[Read the code and paper on GitHub](https://github.com/jace-e-roman/AI-Drug-Discovery-ClinTox)
