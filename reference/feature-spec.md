# Feature Spec (LOCKED)

Concise, authoritative behaviour for the seven features. For exact message field names
and shapes, see `docs/ws-contract.md` (this file does not duplicate them). Thresholds
marked *(tune)* are starting points to adjust at the HUMAN-GATEs.

## Pipeline orchestration
All features consume audio from the single `ingest_pcm()` entry (fed by live browser
audio or WAV injection — identical downstream). Rough flow:

```
ingest_pcm(16 kHz mono) ─┬─▶ VAD ──(on speech)──▶ F1 transcription ─┬─▶ F7 name (over transcript)
                         │                         F6 prosody       └─▶ F9 assist (on finalized utterance)
                         └─▶ F2 sound classification (continuous) ──────▶ F8 laughter (derived from F2)
            emit latency for F1 (asr_ms) and F2 (sound_ms)
```

Heroes (build deepest, demo, explain): **F1, F2, F9.** Secondaries: VAD, F6, F7, F8.
F4 (direction) and F5 (haptics) are EXCLUDED.

---

## F1 — Transcription  (HERO)
- **Model:** Moonshine v2 Tiny (English) streaming, primary. Vosk small-pl, Polish fallback.
- **Input:** VAD-gated 16 kHz mono PCM.
- **Behaviour:** stream interim partials (`interim: true`) as audio arrives; finalize
  (`interim: false`) at a speech endpoint / on silence. Default engine = Moonshine/EN;
  the Vosk/PL path exists and is reported via `status.engine`/`status.lang`. Emit
  `latency.asr_ms` per finalized utterance.
- **Emits:** `transcript`, `latency`, `status`.
- **Speaker:** single speaker (`speaker: 1`) is fine for the demo; only add basic
  diarization if it's cheap. Don't block F1 on it.
- **Target:** ~300 ms perceived latency *(tune)*.

## F2 — Sound classification  (HERO)
- **Model:** EfficientAT mn10_as via ONNX Runtime (CPU). The 128-mel frontend is
  computed OUTSIDE the ONNX graph (librosa/numpy), then fed to the model.
- **Input:** sliding ~1 s windows of the 16 kHz stream (independent of VAD).
- **Behaviour:** classify each window over AudioSet's 527 classes; map to display labels;
  emit when the top class changes or `confidence > 0.30` *(tune)*, debounced so it
  doesn't flicker. Provide `topk` (3). Set `severity`:
  - **critical:** Alarm, Smoke detector, Fire alarm, Siren, Carbon monoxide.
  - **notify:** Doorbell, Knock, Telephone, Vehicle horn, Dog/Bark, Baby cry, Glass.
  - **ambient:** everything else (Speech, Music, Water, …).
- **Emits:** `sound`, `latency.sound_ms`.

## F8 — Laughter  (secondary, derived from F2)
- **Method:** NOT a separate model. Read AudioSet "Laughter"/"Giggle"/"Chuckle" scores
  from the SAME F2 forward pass; if above `0.40` *(tune)*, emit.
- **Emits:** `laughter`.

## VAD — voice activity  (secondary)
- **Model:** Silero VAD over the ingest stream.
- **Behaviour:** gate F1 (only transcribe during speech). Emit `active` on transitions
  and a periodic `level` (input RMS/energy, 0–1) to drive the listening waveform.
- **Emits:** `vad`.

## F6 — Prosody  (secondary)
- **Method:** pitch (pyin or CREPE) + short-term energy over voiced segments.
- **Behaviour (heuristic, tune):** rising pitch contour toward the end of an utterance
  → `"question"`; high energy + high pitch variance → `"excited"`; otherwise `"calm"`.
  Emit on each finalized utterance (and optionally periodically during speech).
- **Emits:** `prosody`.

## F7 — Name detection  (secondary)
- **Method:** rapidfuzz fuzzy-match over F1 transcript tokens against a configurable name
  list (default `["Franek"]`); openWakeWord optional as a second path.
- **Behaviour:** emit when fuzzy ratio `>= 80` *(tune)*. The name list lives in config,
  not hard-coded in logic.
- **Emits:** `name`.

## F9 — Conversation assist  (HERO)
- **Method:** Model2Vec (e.g. potion-base) static embeddings; **retrieval tier only — NO LLM.**
- **Data:** `data/responses.json` — a fixed DB of intents, each with a short list of
  example phrasings and exactly 3 candidate replies.
- **Behaviour:** on a finalized transcript (or an F7 trigger), embed the incoming
  utterance, retrieve the nearest intent by cosine similarity, return that intent's 3
  suggestions. Retrieval is sub-millisecond; this is what makes it demo-fast.
- **Emits:** `assist` (intent + exactly 3 suggestions).

---

## Notes
- Keep thresholds in one config module so they're easy to tune live at the gates.
- Every feature's Definition-of-Done: emits the correct message(s), has a passing
  fixture test via `inject_wav`, and `uv run ruff check .` is clean.
