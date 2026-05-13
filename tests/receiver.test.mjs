import { test } from "node:test";
import assert from "node:assert/strict";
import { LusidFramePacket } from "../src/LusidFramePacket.mjs";
import { LusidFrameReceiver } from "../src/LusidFrameReceiver.mjs";

function makeFrame(time, nodes) {
  return LusidFramePacket.frame({
    mode: "resolved",
    time,
    timeBasis: "scene",
    senderTime: time,
    nodes,
  });
}

test("receiver replaces current state and drops missing nodes", () => {
  const receiver = new LusidFrameReceiver({ historySize: 2 });
  receiver.receive(makeFrame(0, [{ id: "a", type: "audio_object" }]));
  assert.equal(receiver.getCurrentNodes().length, 1);

  receiver.receive(makeFrame(1, []));
  assert.equal(receiver.getCurrentNodes().length, 0);
});

test("receiver keeps bounded history", () => {
  const receiver = new LusidFrameReceiver({ historySize: 2 });
  receiver.receive(makeFrame(0, []));
  receiver.receive(makeFrame(1, []));
  receiver.receive(makeFrame(2, []));
  assert.equal(receiver.getHistory().length, 2);
  assert.equal(receiver.getHistory()[0].time, 1);
});

test("receiver emits end packets", () => {
  const receiver = new LusidFrameReceiver();
  let ended = false;
  receiver.onEnd(() => {
    ended = true;
  });

  const endPacket = LusidFramePacket.end({
    time: 2,
    timeBasis: "scene",
    senderTime: 2,
  });

  receiver.receive(endPacket);
  assert.equal(ended, true);
});
