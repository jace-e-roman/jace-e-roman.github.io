---
title: AI helped doctors spot rare diseases. It also made them too sure
summary: In a randomized trial, doctors using an open AI model found the right rare disease far more often. When they were wrong, they were also more confident.
topic: AI in medicine
date: 2026-12-29
sprite: brain
mosaic: gold
order: 1
---
Rare diseases are hard to diagnose, partly because a doctor may never have seen one before. A study published in *Nature Medicine* on December 9 tested whether an AI model could help.

The model is called RaDaR, short for Rare Disease Navigator. Its makers trained it on about 49,000 public case reports and 105,000 synthetic ones. They also released it for anyone to download.

## The test

The trial enrolled 84 doctors from 28 hospitals, and 76 finished it. Each doctor worked through five real past cases from a hospital's rare disease records. One group could search the internet. The other could search the internet and ask RaDaR.

A doctor got a case right if the confirmed disease was on their list of possible diagnoses.

{{radar}}

The AI group was right 49% of the time, compared with 28% for the internet group. Both groups took just under four minutes per case, so the gain didn't cost extra time.

## The catch

The researchers also asked doctors how sure they were. In the cases doctors got wrong, the internet group felt confident 27% of the time. The AI group felt confident 66% of the time.

That matters because a doctor who feels sure may stop looking. The authors say this could send someone down the wrong path and make a diagnosis take longer.

This part was an extra analysis, not the main goal of the trial. It's a warning sign that needs its own study.

## What this doesn't show

- **It wasn't tested on patients in a clinic.** Doctors read written cases from the past, so we don't know if anyone gets diagnosed sooner.
- **Half the answers were still wrong.** Even with the AI, doctors missed the disease in about half the cases.
- **The trial didn't compare it with other AI models.** It shows RaDaR beat internet search alone. It doesn't show it's better than another chatbot.
- **There are gaps.** The authors say nearly 2,000 rare diseases aren't in its training data.

## Why it's worth watching

The useful question for medical AI is changing from "is the model right?" to "what happens to the person using it?" Here, the same tool made doctors better and made their mistakes feel more certain. A good design has to deal with both.

### Sources

- Chen and others, [A reasoning large language model for rare-disease diagnosis: a randomized AI physician-assistance trial](https://www.nature.com/articles/s41591-026-04765-0), *Nature Medicine*, December 9, 2026.
- [RaDaR model files](https://huggingface.co/sczzz/RaDaR-32B) on Hugging Face.
