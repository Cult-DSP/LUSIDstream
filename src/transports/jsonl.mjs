export class JsonlTransport {
  constructor(options = {}) {
    this._stream = options.stream || process.stdout;
  }

  send(packet) {
    this._stream.write(`${JSON.stringify(packet)}\n`);
  }

  close() {
    return undefined;
  }
}
