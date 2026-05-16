# LUSIDstream

LUSIDstream is a lightweight JavaScript reference implementation for streaming LUSID frame data.
It is intended to be embedded as a Git submodule in other projects. It is not published to a package registry in v1.

## What it is not

- audio renderer or playback engine
- ADM, MPEG-H, or IAMF parser
- spatial panning system
- LUSID schema owner
- demo repository (viewer and slime mold demos live elsewhere)

## Relationship to LUSID

LUSID defines a scene metadata contract. LUSIDstream consumes LUSID-compatible frames and
wraps them in a stream packet protocol suitable for transport.

## Submodule usage

```bash
git submodule add https://github.com/Cult-DSP/LUSIDstream external/LUSIDstream
git submodule update --init --recursive
```

Example import from a consuming project:

```js
import { LusidFrameReceiver } from "../external/LUSIDstream/src/index.mjs";
```

## CLI examples

Send a scene over JSONL:

```bash
node cli/lusid-stream.mjs send fixtures/simple_scene.lusid.json --fps 60 --transport jsonl
```

Send a scene over WebSocket:

```bash
node cli/lusid-stream.mjs send fixtures/simple_scene.lusid.json --fps 60 --transport websocket --port 9001
```

Emit one packet at a specific time:

```bash
node cli/lusid-stream.mjs send fixtures/simple_scene.lusid.json --time 12.5 --transport jsonl
```

Receive and print packets from JSONL stdin:

```bash
node cli/lusid-stream.mjs send fixtures/simple_scene.lusid.json --fps 2 --transport jsonl | \
  node cli/lusid-stream.mjs receive --transport jsonl --print
```

## Packet format (v0.1)

A frame packet is flat and frame-centric:

```json
{
  "protocol": "lusid-stream",
  "protocolVersion": "0.1",
  "packetType": "frame",
  "lusidVersion": "1.0",
  "mode": "resolved",
  "time": 12.5,
  "timeBasis": "scene",
  "senderTime": 1712345678.123,
  "frameIndex": 750,
  "duration": 60.0,
  "timeUnit": "seconds",
  "sampleRate": 48000,
  "nodes": [
    {
      "id": "11.1",
      "type": "audio_object",
      "cart": [0.2, 0.8, 0.1],
      "gain": 0.85
    }
  ]
}
```

End packet example:

```json
{
  "protocol": "lusid-stream",
  "protocolVersion": "0.1",
  "packetType": "end",
  "reason": "scene-complete",
  "time": 60.0,
  "timeBasis": "scene",
  "senderTime": 1712345730.123
}
```

## Transports

- JSONL stdout: one JSON packet per line
- WebSocket: minimal local-only broadcast server for send mode (no built-in client)

The WebSocket transport is a local demo helper, not a hardened public server.

## Receiver behavior

- each frame packet replaces the current state
- missing nodes are dropped by default
- optional ring buffer keeps the last N frames
- interpolation methods: none, hold, linear (cart only)

## Time units

LUSID scene frames use `timeUnit`. LUSIDstream treats sender wall-clock time as
seconds and converts it to scene time for frame lookup and packet `time`.

If `timeUnit` is `samples` or `samp`, `sampleRate` is required for conversion.

When calling `LusidFrameSender.sendOnce()` or `LusidTimeline.createFramePacket()`
directly, pass time in scene units (already converted).

## Scene validation (optional)

You can validate scene objects against LUSID rules before streaming:

```js
import { LusidScene, validateScene } from "../external/LUSIDstream/src/index.mjs";

const scene = LusidScene.fromFile("scene.lusid.json", {
  validate: true,
  strict: true,
});

const result = validateScene(sceneObject, { strict: true });
```

## Tests

```bash
node --test tests/*.test.mjs
```

## Current limitations

- v1 focuses on resolved mode only
- interpolation only covers cart coordinates
- no audio playback, rendering, or schema ownership
- no package registry usage in v1

## Future work

- raw mode handling
- slerp interpolation
- additional transports
