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

test("receiver interpolates cart coordinates", () => {
  const receiver = new LusidFrameReceiver({ historySize: 3 });
  const frameA = makeFrame(0, [
    { id: "a", type: "audio_object", cart: [0, 0, 0] },
    { id: "b", type: "audio_object", cart: [0, 1, 0] },
  ]);
  const frameB = makeFrame(1, [
    { id: "a", type: "audio_object", cart: [2, 0, 0] },
  ]);

  receiver.receive(frameA);
  receiver.receive(frameB);

  const interpolated = receiver.getInterpolatedState(0.5, "linear");
  const nodeA = interpolated.nodes.find((node) => node.id === "a");
  const nodeB = interpolated.nodes.find((node) => node.id === "b");

  assert.deepEqual(nodeA.cart, [1, 0, 0]);
  assert.equal(nodeB, undefined);
  assert.equal(interpolated.nodes.length, 1);
});
