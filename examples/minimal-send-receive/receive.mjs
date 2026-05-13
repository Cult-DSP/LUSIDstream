import { LusidFrameReceiver } from "../../src/index.mjs";

const receiver = new LusidFrameReceiver({ historySize: 4 });
receiver.onFrame((packet) => console.log(JSON.stringify(packet)));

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
