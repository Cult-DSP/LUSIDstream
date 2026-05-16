import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { LusidScene } from "../src/LusidScene.mjs";
import { LusidTimeline } from "../src/LusidTimeline.mjs";

const currentDir = dirname(fileURLToPath(import.meta.url));
const fixturePath = join(currentDir, "../fixtures/simple_scene.lusid.json");

const scene = LusidScene.fromFile(fixturePath);
const timeline = new LusidTimeline(scene);

test("LusidTimeline clamps frame lookup", () => {
  assert.equal(timeline.getFrameAtOrBefore(-1).time, 0.0);
  assert.equal(timeline.getFrameAtOrBefore(0.5).time, 0.0);
  assert.equal(timeline.getFrameAtOrBefore(10).time, 2.0);

  assert.equal(timeline.getFrameAtOrAfter(-1).time, 0.0);
  assert.equal(timeline.getFrameAtOrAfter(0.5).time, 1.0);
  assert.equal(timeline.getFrameAtOrAfter(10).time, 2.0);
});

test("LusidTimeline resolves with hold behavior", () => {
  const frame = timeline.resolveAt(0.75);
  assert.equal(frame.time, 0.0);
});

test("LusidTimeline creates packets", () => {
  const packet = timeline.createFramePacket(0.75);
  assert.equal(packet.packetType, "frame");
  assert.equal(packet.time, 0.75);
  assert.equal(packet.nodes.length, 2);
});

test("LusidTimeline converts seconds to sample time", () => {
  const sampleScene = LusidScene.fromObject({
    version: "1.0",
    timeUnit: "samples",
    sampleRate: 48000,
    frames: [
      { time: 0, nodes: [] },
      { time: 48000, nodes: [] },
    ],
  });
  const sampleTimeline = new LusidTimeline(sampleScene);
  assert.equal(sampleTimeline.toSceneTime(1), 48000);
});
