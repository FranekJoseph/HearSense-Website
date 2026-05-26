# Spec Precedence
1. docs/ws-contract.md  — websocket message shapes. AUTHORITATIVE.
2. docs/feature-spec.md — locked F1..F9 behaviour. AUTHORITATIVE.
3. docs/legacy/*.md     — older planning notes. OUTDATED; ignore on any conflict.

## Hard overrides (these win over any legacy spec)
- ASR primary = Moonshine v2 TINY (English). NOT Moonshine Small. Vosk small-pl is the Polish FALLBACK, not primary.
- The ONLY websocket protocol is docs/ws-contract.md. IGNORE every other message/protocol definition in legacy docs.
- F9 = RETRIEVAL TIER ONLY. No LLM, no TTS/spoken output, no four-tier escalation, no AR-glasses/phone, no CAM++ self-speaker. Output = 3 reply chips in the browser.
- F2 (EfficientAT) expects 32 kHz audio; resample the 16 kHz stream to 32 kHz for F2's mel frontend. F1/VAD stay 16 kHz.
- Ignore all hardware/CM5/ALSA/USB-CDC/threading/thermal/systemd. Audio is browser-captured. F4/F5 are excluded.
