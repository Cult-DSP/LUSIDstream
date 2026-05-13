import http from "node:http";
import { createHash } from "node:crypto";

const WEBSOCKET_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";

export class WebSocketBroadcastTransport {
  constructor({ port = 9001, host = "127.0.0.1" } = {}) {
    this._clients = new Set();
    this._onConnection = [];
    this._server = http.createServer();
    this._server.on("upgrade", (request, socket) => {
      this._handleUpgrade(request, socket);
    });
    this._server.listen(port, host);
  }

  onConnection(callback) {
    if (typeof callback === "function") {
      this._onConnection.push(callback);
    }
  }

  send(packet) {
    const payload = Buffer.from(JSON.stringify(packet), "utf8");
    const frame = createTextFrame(payload);
    for (const client of this._clients) {
      if (client.writable) {
        client.write(frame);
      }
    }
  }

  close() {
    for (const client of this._clients) {
      client.end();
    }
    return new Promise((resolve) => this._server.close(resolve));
  }

  _handleUpgrade(request, socket) {
    const key = request.headers["sec-websocket-key"];
    if (!key) {
      socket.destroy();
      return;
    }

    const accept = createHash("sha1")
      .update(`${key}${WEBSOCKET_GUID}`)
      .digest("base64");

    const headers = [
      "HTTP/1.1 101 Switching Protocols",
      "Upgrade: websocket",
      "Connection: Upgrade",
      `Sec-WebSocket-Accept: ${accept}`,
      "\r\n",
    ];

    socket.write(headers.join("\r\n"));
    this._clients.add(socket);
    socket.on("close", () => this._clients.delete(socket));
    socket.on("error", () => this._clients.delete(socket));

    for (const callback of this._onConnection) {
      callback(socket);
    }
  }
}

function createTextFrame(payload) {
  const length = payload.length;
  if (length < 126) {
    const header = Buffer.alloc(2);
    header[0] = 0x81;
    header[1] = length;
    return Buffer.concat([header, payload]);
  }

  if (length < 65536) {
    const header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(length, 2);
    return Buffer.concat([header, payload]);
  }

  const header = Buffer.alloc(10);
  header[0] = 0x81;
  header[1] = 127;
  header.writeBigUInt64BE(BigInt(length), 2);
  return Buffer.concat([header, payload]);
}
