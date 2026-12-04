# Running Small Language Models Locally — Approved Research Note

Source: prototype fixture, summarising local-first inference practice.
Status: approved fixture document for offline prototype testing only.

## Key facts

- Ollama runs open-weight models locally over HTTP on 127.0.0.1:11434.
  Setting OLLAMA_NO_CLOUD=1 disables cloud inference and web-search
  features, keeping inference fully local.
- Quantized models (Q4_K_M) shrink weights to roughly 4 bits per parameter.
  A 2B-parameter model needs about 1.9 GB of download and fits in 8 GB RAM
  with a short context window.
- One active inference request at a time is the safe default on 4-8 GB RAM
  machines. A second concurrent request can exhaust memory.
- Structured JSON output (format "json") plus server-side schema validation
  is required: small models can return malformed JSON.
- llama.cpp is the lower-level alternative for CPU inference and GGUF
  models, with grammar-constrained JSON generation.

## Limitations

- Benchmarks in this note are indicative, not measured on the founder's
  machine. Real tokens-per-second and peak RAM must be measured locally.
- Model quality on tool calling must be measured per task before live use.
