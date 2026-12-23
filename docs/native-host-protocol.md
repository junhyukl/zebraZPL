# Native Host protocol

Chrome Native Messaging host name: `com.zpl.emulator`. Messages are JSON.

## Extension → host
- `{ "type": "ping", "protocol": 1 }` — sent on connect.
- `{ "type": "ack", "ok": true }` — a ZPL job was accepted and its preview opened.
- `{ "type": "error", "ok": false, "error": "..." }` — job rejected (empty, >900KB, or >500 labels).

## Host → extension
- `{ "type": "hello", "version": "..." }` or `{ "type": "pong" }` — confirms connection immediately. Legacy hosts that send nothing are treated as connected after 1.5s without disconnect.
- `{ "zpl": "...", "labelSize": "4x6", "dpmm": "8" }` — label job. `labelSize`/`dpmm` optional; size falls back to `^PW`/`^LL`, then settings.

## Security guidance for the companion
- Bind TCP 9191 / HTTP 8765 to `127.0.0.1` by default. LAN exposure should be opt-in and require a token; otherwise anyone on the network can push labels (popup spam / DoS).
- Publish SHA-256 checksums (and signatures where possible) for installers in each GitHub Release.
