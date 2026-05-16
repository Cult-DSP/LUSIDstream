# LUSIDstream Design

## Purpose and scope

LUSIDstream is a lightweight JavaScript reference implementation for streaming LUSID-compatible
frame data. It is intended to be embedded as a Git submodule in other projects.

## Relationship to LUSID and related projects

- LUSID defines a schema-only spatial audio scene contract.
- LUSIDstream consumes LUSID-compatible frames and streams them as packets.
- Spatial Root, CULT, and Spatial Seed are upstream concepts that should not be reimplemented here.

## Core concepts

- scene file: LUSID-compatible JSON with frames and nodes
- frame packet: flat packet with top-level nodes for transport
- sender: resolves a timeline and emits packets
- receiver: replaces current state and provides interpolation

## Packet contract (v0.1)

- protocol: lusid-stream
- protocolVersion: 0.1
- packetType: frame, end, error, status
- mode: resolved (raw reserved for later)
- timeBasis: scene, live, external

## Timing model

- scene playback uses timeBasis = scene
- the sender uses wall-clock time to emit packets at a fixed FPS
- wall-clock seconds are converted to scene time using timeUnit (samples require sampleRate)
- timeline resolution is hold-based and clamps to the first and last frame

## Send mode

- resolve the scene timeline at a requested time
- construct a frame packet with top-level nodes
- emit packets over JSONL stdout or WebSocket
- emit an end packet when playback completes

## Receive mode

- validate incoming packets lightly
- replace current state on each frame packet
- drop missing nodes by default
- optionally keep a ring buffer of recent packets

## Receiver cache and interpolation

- none: return current state as-is
- hold: return the most recent packet at or before the requested time
- linear: interpolate cart arrays for nodes present in both packets

## Transport adapters

- JSONL: one packet per line, suitable for stdout
- WebSocket: minimal local-only broadcast server for send mode (no built-in client)

The WebSocket transport is intended for local demos only and is not hardened for public networks.

## JavaScript implementation

- ES module syntax
- small classes and pure helpers
- no TypeScript in v1
- .mjs file extensions for ES module support

## CLI

- send: emit packets from a scene file
- receive: parse JSONL packets from stdin and print packets

## Example applications

- viewer and slime mold demos live in separate repositories and consume this repo as a submodule

## AES AVARIG demo path

Keep AES AVARIG demos in external repositories that consume LUSIDstream as a submodule.
This repository remains a protocol and reference implementation only.

## Non-goals

- audio playback or rendering
- ADM, MPEG-H, or IAMF parsing
- schema ownership
- editor or timeline authoring

## Future work

- raw mode
- slerp interpolation
- additional transports

## Agent guidance

- keep scope small and inspectable
- preserve packet compatibility
- update README.md and DESIGN.md when behavior changes
- add tests for protocol and timeline changes
