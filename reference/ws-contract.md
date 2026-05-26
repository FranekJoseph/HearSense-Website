# WebSocket Contract (AUTHORITATIVE)

Single endpoint: `ws://localhost:8000/ws`. All traffic is JSON text frames, **one JSON
object per message**, dispatched on the `type` field. The frontend (`web/index.html`)
renders ONLY the message types below and binds to these exact field names.

**Rules (do not break):**
- Never add, rename, or change a field without editing this file in the same change.
- The frontend never fabricates data — a panel stays in its empty/listening state until
  a real message for it arrives.
- Both the live browser-audio path and the WAV test-injection path MUST funnel into the
  one `ingest_pcm()` entry; the server→client messages are produced identically whether
  audio came from the mic or a fixture.

---

## Client → Server

### `audio` — live microphone frames (from `web/capture.js`)
```json
{ "type": "audio", "pcm": "<base64>", "sr": 16000 }
```
- `pcm` (str, required): base64 of **16 kHz, mono, 16-bit signed little-endian PCM**.
  The browser downsamples in the AudioWorklet before sending; frames ~20–100 ms each.
- `sr` (int, required): sample rate, always `16000`. Reject anything else.
- Server decodes → int16 → float32 in [-1, 1] → `ingest_pcm(frames)`.

### `inject_wav` — test-only injection (used by `tests/test_pipeline.py`)
```json
{ "type": "inject_wav", "path": "tests/fixtures/clap.wav", "lang": "EN" }
```
- `path` (str, required): path to a WAV fixture. Server loads it, resamples to 16 kHz
  mono, and feeds it through the **same** `ingest_pcm()` as live audio, emitting all
  resulting server→client messages. This path is how the automated tests verify the
  pipeline without a microphone.
- `lang` (str, optional): `"EN"` or `"PL"`. Overrides the session's ASR language for
  this injection (and updates it for subsequent ones on the same connection). When
  omitted, the current session lang is used (default `"EN"`).

### `set_lang` — live ASR language toggle
```json
{ "type": "set_lang", "lang": "PL" }
```
- `lang` (str, required): `"EN"` or `"PL"`. Sets the session's ASR engine for the
  LIVE mic path (and any subsequent `inject_wav` without its own `lang`).
- Server response: any in-progress VAD speech segment is finalized FIRST (so an EN
  buffer is never decoded by the PL model and vice-versa). Session lang is then
  updated, and a fresh `status` message is sent back with `engine` set to the new
  engine (`"moonshine-en"` or `"vosk-pl"`).

### `set_name` — F7 live name-detection target
```json
{ "type": "set_name", "name": "Franek" }
```
- `name` (str, required): the word to listen for in finalized transcripts. Empty
  string disables F7 for the session. Trimmed of leading/trailing whitespace.
- No server response — detection takes effect on the NEXT finalized transcript.

---

## Server → Client

### `status` — connection / engine state
```json
{ "type": "status", "mic": true, "engine": "moonshine-en", "lang": "EN" }
```
- `mic` (bool): backend is receiving audio.
- `engine` (str): active ASR engine, e.g. `"moonshine-en"` or `"vosk-pl"`.
- `lang` (str): `"EN"` or `"PL"`.

### `transcript` — F1
```json
{ "type": "transcript", "text": "hello there", "interim": false, "speaker": 1,
  "prosody": { "is_question": true, "intensity": "raised", "affect": "animated" } }
```
- `text` (str): recognized text.
- `interim` (bool): `true` = partial/in-progress (rendered as a live "typing" bubble);
  `false` = finalized.
- `speaker` (int, optional): 1–4. Omit if unknown.
- `prosody` (object, optional): **F6 prosody travels HERE, not as a separate
  message.** Present only on FINAL (`interim:false`) transcripts with text.
  Fields: `is_question` (bool), `intensity` (`"quiet"|"normal"|"raised"`),
  `affect` (`"animated"|"flat"|null`). Backend computes on the SAME PCM the
  ASR consumed; emitted unconditionally after the safety gates so it works
  identically for EN + PL + every engine. Attaching to the transcript
  eliminates the separate-message race / wrong-bubble association.

**Per-engine emission shape:**
The shape depends on which engine the per-language flag resolves to
(`EN_ENGINE` ∈ {parakeet, moonshine}, `PL_ENGINE` ∈ {parakeet, vosk}; both
default to `parakeet`).

- **Parakeet** (default, both languages) — batch. Emits exactly ONE
  `transcript {interim:false}` per VAD segment. No partials. The `status.engine`
  field is `"parakeet"` (no `-lang` suffix; Parakeet v3 auto-detects language
  internally — the UI toggle is an intent hint only, mis-detection possible).
- **Moonshine** (EN rollback) — batch. ONE `transcript {interim:false}` per
  segment. `status.engine` is `"moonshine-en"`.
- **Vosk** (PL rollback) — streaming. Emits `transcript {interim:true}` whenever
  the growing partial decoded text changes during a segment, then ONE
  `transcript {interim:false}` (may be empty) on the VAD active→inactive
  transition. `status.engine` is `"vosk-pl"`. An empty final clears the
  renderer's live line without creating a bubble.

### `sound` — F2
```json
{ "type": "sound", "label": "Doorbell", "confidence": 0.83,
  "topk": [ { "label": "Doorbell", "conf": 0.83 }, { "label": "Knock", "conf": 0.07 } ],
  "latency_ms": 31, "severity": "notify" }
```
- `label` (str): top AudioSet class (English label).
- `confidence` (float 0–1): top score.
- `topk` (array of `{label, conf}`): up to 3, highest first.
- `latency_ms` (number, optional): inference time on this frame.
- `severity` (str, optional): `"critical"` | `"notify"` | `"ambient"`. If omitted, the
  frontend derives it from the label. Critical → red pulsing toast; notify → toast;
  ambient → updates the "Around you" strip only.

### `vad` — voice activity
```json
{ "type": "vad", "active": true, "level": 0.42 }
```
- `active` (bool): speech currently detected.
- `level` (float 0–1): input level, drives the listening waveform.

### `prosody` — F6
**No longer emitted as a separate message.** The server attaches F6 prosody
to the `transcript` message as an optional `prosody` field (see above). The
standalone `{type:"prosody"}` shape is retired — it raced the transcript and
sometimes painted onto the wrong bubble. Field semantics moved verbatim:
`is_question`, `intensity` (`"quiet"|"normal"|"raised"`), `affect`
(`"animated"|"flat"|null`; null = borderline = renderer leaves the tone pill
at its last confident state).

### `name` — F7
```json
{ "type": "name", "detected": true, "name": "Franek", "matched_text": "Franku",
  "transcript": "Cześć Franku, jak się masz?", "score": 0.83 }
```
- `detected` (bool): always `true` when emitted; the renderer keeps the field
  as a defensive gate.
- `name` (str): the configured name (the word the session was listening for).
- `matched_text` (str): the actual word that appeared in the transcript and
  scored above the rapidfuzz threshold — may differ from `name` (Polish
  inflection, ASR variant, near-miss).
- `transcript` (str): the full finalized transcript that contained the match.
- `score` (float 0–1): rapidfuzz similarity scaled from its native 0–100.
- Emitted at most once per `NAME_DEBOUNCE_SEC` (=3 s) per session. Fires only
  on FINAL transcripts, never interim partials.

### `laughter` — F8 (derived from F2)
```json
{ "type": "laughter", "detected": true, "confidence": 0.7 }
```
- `detected` (bool), `confidence` (float 0–1). Adds a "😄 Laughter" annotation in the stream.

> **M5 implementation note.** F8 now ships via the F2 channel: laughter
> classes (`Laughter`, `Baby laughter`, `Giggle`, `Snicker`, `Belly laugh`,
> `Chuckle, chortle`) are part of the EfficientAT curated set and emit
> `sound` messages with `severity="ambient"` — the AROUND YOU strip
> updates, no toast fires. No separate `laughter` message type is
> currently emitted. The shape above is reserved for a future split.

### `assist` — F9 (LEGACY — superseded by `replies` below)
```json
{ "type": "assist", "intent": "greeting",
  "suggestions": ["Yes, I'm free after three.", "Not today — maybe tomorrow?", "What did you have in mind?"] }
```
- Legacy shape; not emitted by the M6 implementation. Kept here for reference.

### `replies` — F9 (M6 implementation)
```json
{ "type": "replies", "intent": "yes_no_question",
  "suggestions": ["Yes, please", "No, thanks", "Maybe later"],
  "lang": "EN", "ts": 12345.6789 }
```
- `intent` (str): one of `request_repeat | apology | thanks | how_are_you |
  offer | agreement_check | farewell | greeting | yes_no_question |
  open_question` (10 categories total, priority-ordered).
- `suggestions` (array of str, 1–4): tap-to-speak replies in the
  **detected** language of the input.
- `lang` (`"EN"` | `"PL"`): **detected** language of the transcript, not
  the session toggle — PL input → PL replies + PL TTS voice even when the
  session is on EN. Auto-detection uses a Polish-character heuristic
  (ą/ć/ę/ł/ń/ó/ś/ź/ż) with session-toggle fallback.
- `ts` (number): backend `perf_counter` at emit; renderer may use for
  debouncing rapid refreshes.
- Server emits ONLY when `hearsense.features.assist.classify` returns a
  non-None intent on the FINAL transcript (strict trigger: silent on long
  declaratives + short ambiguous, no generic fallback chips). Computed
  synchronously after the transcript on every finalize path (EN batch +
  PL streaming).
- Renderer behavior: replaces the empty/stale chip set in the Smart-replies
  panel; on tap → renders a right-aligned mint "You" bubble in the
  conversation stream AND speaks the chip text via `window.speechSynthesis`
  (language-matched voice with default fallback). Production HearSense will
  swap this for on-device neural TTS (Matcha-TTS + Vocos); browser
  speechSynthesis is the demo stand-in.

### `latency` — measured timings (the engineering-evidence readouts)
```json
{ "type": "latency", "asr_ms": 240, "sound_ms": 31 }
```
- `asr_ms` (number, optional): F1 inference latency.
- `sound_ms` (number, optional): F2 inference latency.
- Either may be sent alone. Drives the header latency chips.

---

## Notes
- All floats are 0–1 unless stated (e.g. `pitch_hz` is Hz).
- Messages are independent; send each as soon as its result is ready (don't batch).
- The frontend tolerates missing optional fields; it does NOT tolerate renamed required
  fields — keep `type` and the required names exact.
