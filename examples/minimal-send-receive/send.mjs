import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  JsonlTransport,
  LusidFrameSender,
  LusidScene,
  LusidTimeline,
} from "../../src/index.mjs";

const currentDir = dirname(fileURLToPath(import.meta.url));
const scenePath = join(currentDir, "../../fixtures/simple_scene.lusid.json");

const scene = LusidScene.fromFile(scenePath);
const timeline = new LusidTimeline(scene);
const transport = new JsonlTransport();

const sender = new LusidFrameSender({ timeline, transport, fps: 2 });

sender.start();
