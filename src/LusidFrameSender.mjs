import { LusidFramePacket } from "./LusidFramePacket.mjs";

export class LusidFrameSender {
  constructor({
    timeline,
    transport,
    fps = 60,
    timeBasis = "scene",
    mode = "resolved",
  } = {}) {
    if (!timeline) {
      throw new Error("LusidFrameSender requires a timeline.");
    }
    this._timeline = timeline;
    this._transport = transport;
    this._fps = fps;
    this._intervalMs = 1000 / fps;
    this._timeBasis = timeBasis;
    this._mode = mode;
    this._timer = null;
    this._startTime = null;
    this._onPacket = [];
  }

  onPacket(callback) {
    if (typeof callback === "function") {
      this._onPacket.push(callback);
    }
  }

  createPacketAt(time, options = {}) {
    return this._timeline.createFramePacket(time, {
      ...options,
      mode: options.mode ?? this._mode,
      timeBasis: options.timeBasis ?? this._timeBasis,
    });
  }

  sendOnce(time, options = {}) {
    const packet = this.createPacketAt(time, options);
    if (!packet) {
      return null;
    }
    this._emit(packet);
    this._transport?.send(packet);
    return packet;
  }

  start() {
    if (this._timer) {
      return;
    }
    this._startTime = Date.now();
    this._tick();
    this._timer = setInterval(() => this._tick(), this._intervalMs);
  }

  stop() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }

  _tick() {
    const elapsedSeconds = (Date.now() - this._startTime) / 1000;
    const durationSeconds = this._timeline.getDuration();
    if (Number.isFinite(durationSeconds) && elapsedSeconds > durationSeconds) {
      const endTime = this._timeline.toSceneTime(durationSeconds);
      this._sendEnd(endTime);
      this.stop();
      return;
    }
    const sceneTime = this._timeline.toSceneTime(elapsedSeconds);
    this.sendOnce(sceneTime);
  }

  _sendEnd(sceneTime) {
    const packet = LusidFramePacket.end({
      reason: "scene-complete",
      time: sceneTime ?? 0,
      timeBasis: this._timeBasis,
      senderTime: Date.now() / 1000,
    });
    this._emit(packet);
    this._transport?.send(packet);
  }

  _emit(packet) {
    for (const callback of this._onPacket) {
      callback(packet);
    }
  }
}
