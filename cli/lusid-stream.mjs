#!/usr/bin/env node

import {
  JsonlTransport,
  LusidFrameReceiver,
  LusidFrameSender,
  LusidScene,
  LusidTimeline,
  WebSocketBroadcastTransport,
} from "../src/index.mjs";

function parseArgs(args) {
  const options = { _: [] };
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = args[i + 1];
      if (next && !next.startsWith("--")) {
        options[key] = next;
        i += 1;
      } else {
        options[key] = true;
      }
    } else {
      options._.push(arg);
    }
  }
  return options;
}

function usage() {
  console.log("LUSIDstream CLI");
  console.log(
    "  send <scenePath> --fps 60 --transport jsonl|websocket --port 9001",
  );
  console.log(
    "  send <scenePath> --time 12.5 --transport jsonl|websocket --port 9001",
  );
  console.log("  receive --transport jsonl --print");
}

const args = process.argv.slice(2);
const command = args.shift();
const options = parseArgs(args);

if (!command) {
  usage();
  process.exit(1);
}

if (command === "send") {
  const scenePath = options._[0];
  if (!scenePath) {
    usage();
    process.exit(1);
  }

  const transportType = options.transport || "jsonl";
  const fps = Number(options.fps || 60);
  const port = Number(options.port || 9001);
  const host = options.host || "127.0.0.1";
  const time = options.time !== undefined ? Number(options.time) : null;

  const scene = LusidScene.fromFile(scenePath);
  const timeline = new LusidTimeline(scene);

  const transport =
    transportType === "websocket"
      ? new WebSocketBroadcastTransport({ port, host })
      : new JsonlTransport();

  const sender = new LusidFrameSender({ timeline, transport, fps });

  if (time !== null && Number.isFinite(time)) {
    if (typeof transport.onConnection === "function") {
      transport.onConnection(() => {
        sender.sendOnce(time);
        transport.close?.();
      });
    } else {
      sender.sendOnce(time);
    }
  } else {
    sender.start();
  }
} else if (command === "receive") {
  const transportType = options.transport || "jsonl";
  const print = Boolean(options.print);

  if (transportType !== "jsonl") {
    console.error("Only jsonl receive is supported in v1.");
    process.exit(1);
  }

  const receiver = new LusidFrameReceiver();

  if (print) {
    receiver.onFrame((packet) => console.log(JSON.stringify(packet)));
    receiver.onEnd((packet) => console.log(JSON.stringify(packet)));
    receiver.onError(({ error }) => console.error(error.message));
  }

  let buffer = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk) => {
    buffer += chunk;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed) {
        receiver.receive(trimmed);
      }
    }
  });
  process.stdin.on("end", () => {
    const trimmed = buffer.trim();
    if (trimmed) {
      receiver.receive(trimmed);
    }
  });
} else {
  usage();
  process.exit(1);
}
