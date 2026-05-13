import { test } from "node:test";
import assert from "node:assert/strict";
import { LusidFramePacket } from "../src/LusidFramePacket.mjs";

test("LusidFramePacket frame creation", () => {
  const packet = LusidFramePacket.frame({
    mode: "resolved",
    time: 1.0,
    timeBasis: "scene",
    senderTime: 100,
    nodes: [],
  });

  assert.equal(packet.protocol, "lusid-stream");
  assert.equal(packet.protocolVersion, "0.1");
  assert.equal(packet.packetType, "frame");
});

test("LusidFramePacket parse and stringify", () => {
  const packet = LusidFramePacket.frame({
    mode: "resolved",
    time: 1.0,
    timeBasis: "scene",
    senderTime: 100,
    nodes: [],
  });

  const json = LusidFramePacket.stringify(packet);
  const parsed = LusidFramePacket.parse(json);
  assert.equal(parsed.packetType, "frame");
});

test("LusidFramePacket end creation", () => {
  const packet = LusidFramePacket.end({
    time: 2.0,
    timeBasis: "scene",
    senderTime: 200,
  });

  assert.equal(packet.packetType, "end");
  assert.equal(packet.reason, "scene-complete");
});
