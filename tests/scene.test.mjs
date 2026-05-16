import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { LusidScene } from "../src/LusidScene.mjs";

const currentDir = dirname(fileURLToPath(import.meta.url));
const fixturePath = join(currentDir, "../fixtures/simple_scene.lusid.json");

test("LusidScene loads fixture", () => {
  const scene = LusidScene.fromFile(fixturePath);
  assert.equal(scene.getVersion(), "1.0");
  assert.equal(scene.getDuration(), 2.0);
  assert.equal(scene.getSampleRate(), 48000);
  assert.equal(scene.getTimeUnit(), "seconds");
  assert.equal(scene.getFrameCount(), 3);
  assert.equal(scene.getFrame(1).time, 1.0);
});

test("LusidScene validates fixture in strict mode", () => {
  const scene = LusidScene.fromFile(fixturePath);
  const result = scene.validate({ strict: true });
  assert.equal(result.valid, true);
});

test("LusidScene can validate on load", () => {
  assert.doesNotThrow(() => {
    LusidScene.fromFile(fixturePath, { validate: true, strict: true });
  });
});
