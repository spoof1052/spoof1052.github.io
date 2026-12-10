---
title: "A RAG system, measured on a CAC 40 annual report"
summary: "Finding one precise figure in hundreds of pages, without ever making things up."
period: "December 2026"
context: "Personal project, solo, with Claude as coding assistant"
stack: ["Python", "Jupyter", "sentence-transformers", "BM25", "API Claude", "FAISS"]
kind: data
order: 1
featured: true
---

## The problem

Find one precise figure in an annual report several hundred pages long, with a sourced answer that never makes things up.

## What I did

I led the build of a complete RAG pipeline in six notebooks, applied to Bouygues' 2025 Universal Registration Document, 4,351 chunks: semantic search, BM25, hybrid search, then answers that cite their pages.

I wrote 58 questions with answers checked against the document: key figures, tables, paraphrases, calculations and unanswerable questions. I sorted every failure by cause before changing any setting.

Claude wrote most of the code. I set the goal, ran everything on real data with the real API, and drove the diagnosis.

## What changed

- Accuracy went from 38/58 to 49/58.
- Retrieving 10 chunks instead of 4 explains most of the gain, and I had predicted it question by question before measuring it.
- The system abstained correctly 4 times out of 4 and never invented an answer. Every remaining failure comes from retrieval, not from the model.
- Adding the section title to each chunk raised recall from 35 to 40 out of 54.

The report analysed is available on Bouygues' official website.
