# LUSIDstream Agent Guidance

Keep this repository small, inspectable, and focused on the LUSIDstream protocol.

LUSIDstream is a lightweight JavaScript reference implementation for sending and
receiving LUSID frame metadata. It is consumed as a Git submodule, not a package
registry artifact. It is not the LUSID schema repository.

For a fuller guide, see LUSIDstream_AGENTS.md.

## Current v1 Decisions

- protocol: lusid-stream
- protocolVersion: 0.1
- packetType: frame, end, error, status
- mode: resolved (raw deferred)
- timeBasis: scene, live, external
- packet shape: flat, top-level nodes (do not wrap in state)
- receiver behavior: replace full current state; missing nodes dropped by default
- receiver cache: optional fixed-size ring buffer
- interpolation: none, hold, linear (cart only; receiver side)
- transports: JSONL stdout and local-only WebSocket

## Do

- preserve packet compatibility and the v0.1 schema
- keep LUSIDstream as a submodule-friendly library, not a package
- keep dependencies limited to Node built-ins only
- use .mjs modules for ES module support
- update DESIGN.md and README.md when protocol behavior changes
- add tests for packet or timeline changes

## Do not

- build an audio engine, renderer, or playback system
- add LUSID schema changes here
- add package registry assumptions
- add package tooling or third-party dependencies
- add Spatial Root runtime assumptions
- add browser demos or slime mold demos in this repo
- overbuild interpolation beyond cart linear in v1
