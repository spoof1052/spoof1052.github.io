---
title: "A RAG system, measured on a CAC 40 annual report"
summary: "Finding one exact figure in hundreds of pages, and saying so when the answer isn't there."
period: "July 2026"
context: "Personal project, solo, with Claude as coding assistant"
stack: ["Python", "Jupyter", "sentence-transformers", "BM25", "API Claude", "FAISS"]
kind: data
order: 2
featured: true
diagram: rag
repo: https://github.com/spoof1052/cours-rag
---

## The problem

A CAC 40 annual report runs to several hundred pages. Finding one precise figure takes time, and a general chatbot may invent a plausible answer. I wanted a system that finds the right passage, cites its page, and says "I don't know" when the answer isn't in the document.

## What I did

I applied the system to Bouygues' 2025 Universal Registration Document, split into 4,351 chunks. The course fits in six notebooks:

1. splitting the PDF into chunks;
2. multilingual embeddings (sentence-transformers) and a vector store;
3. semantic search, keyword search (BM25) and hybrid search, fused with RRF;
4. generation by Claude, citing pages and told to abstain without a source;
5. and 6. evaluation on a question set I wrote.

Claude wrote most of the code. I set the goal, chose the document, ran everything on my machine with real data and the real API, and drove the diagnosis. The code is published as an eight-notebook course (in French) that anyone can rerun.

## How I evaluated it

I wrote 58 questions whose answers are checked in the report: key figures, values read from tables, questions per business line, paraphrases, small calculations, and 4 questions whose answer is not in the document.

Before changing any setting, I sorted every failure by cause: the right chunk wasn't retrieved, or it was retrieved but misused. That step drove everything: almost every failure came from retrieval, not from the model.

## What changed

| Step | Correct answers |
| --- | --- |
| First run, 4 chunks retrieved | 38 of 58 |
| 10 chunks retrieved | 47 of 58 |
| Measurement tool fixed | 49 of 58 |

- I had predicted the gain from 4 to 10 chunks, question by question, before measuring it.
- The system correctly abstains on all 4 unanswerable questions and never invents an answer.
- Adding the section title to each chunk also helps retrieval: with 4 chunks, the right chunk is found for 40 questions instead of 35. This count covers 54 questions, because the 4 questions with no answer in the report have no right chunk to find.

## Going further

Two extra notebooks, run on synthetic data, cover what a real enterprise deployment would need: scaling (IVF and HNSW indexes, int8 and PQ compression, FAISS) and security (access rights, personal data, prompt injection, with a demo where a fake document tries to push a fake dividend).

The report analysed is available on Bouygues' official website.
