import { LusidFramePacket } from "./LusidFramePacket.mjs";
import { validatePacket } from "./validatePacket.mjs";
import {
  clonePacket,
  interpolateHold,
  interpolateLinear,
} from "./interpolation.mjs";

export class LusidFrameReceiver {
  constructor(options = {}) {
    this._currentState = null;
    this._history = [];
    this._historySize = Number.isFinite(options.historySize)
      ? Math.max(0, Math.floor(options.historySize))
      : 0;
    this._onFrame = [];
    this._onEnd = [];
    this._onError = [];
  }

  receive(packetOrString) {
    let packet;
    try {
      packet =
        typeof packetOrString === "string"
          ? LusidFramePacket.parse(packetOrString)
          : packetOrString;
    } catch (error) {
      this._emitError(error);
      return false;
    }

    const validation = validatePacket(packet);
    if (!validation.valid) {
      const error = new Error(
        `Invalid packet: ${validation.errors.join("; ")}`,
      );
      this._emitError(error, packet, validation.errors);
      return false;
    }

    if (packet.packetType === "frame") {
      const stored = clonePacket(packet);
      this._currentState = stored;
      this._pushHistory(stored);
      this._emitFrame(stored);
      return true;
    }

    if (packet.packetType === "end") {
      this._emitEnd(packet);
      return true;
    }

    if (packet.packetType === "error") {
      this._emitError(new Error(packet.message || "Stream error."), packet);
      return false;
    }

    return true;
  }

  getCurrentState() {
    return clonePacket(this._currentState);
  }

  getCurrentNodes() {
    const state = this._currentState;
    return state && Array.isArray(state.nodes) ? state.nodes.slice() : [];
  }

  setHistorySize(size) {
    const normalized = Number.isFinite(size)
      ? Math.max(0, Math.floor(size))
      : 0;
    this._historySize = normalized;
    if (normalized === 0) {
      this._history = [];
    } else if (this._history.length > normalized) {
      this._history = this._history.slice(-normalized);
    }
  }

  getHistory() {
    return this._history.map(clonePacket);
  }

  clearHistory() {
    this._history = [];
  }

  getInterpolatedState(time, method = "none") {
    if (!Number.isFinite(time)) {
      throw new Error("Interpolation time must be a finite number.");
    }

    if (method === "none") {
      return clonePacket(this._currentState);
    }

    const history =
      this._history.length > 0
        ? this._history
        : this._currentState
          ? [this._currentState]
          : [];

    const { previous, next } = this._getSurroundingPackets(history, time);

    if (method === "hold") {
      const source = previous || next || this._currentState;
      return interpolateHold(source, time);
    }

    if (method === "linear") {
      if (!previous && !next) {
        return clonePacket(this._currentState);
      }
      if (!previous || !next) {
        return interpolateHold(previous || next, time);
      }
      return interpolateLinear(previous, next, time);
    }

    return clonePacket(this._currentState);
  }

  onFrame(callback) {
    if (typeof callback === "function") {
      this._onFrame.push(callback);
    }
  }

  onEnd(callback) {
    if (typeof callback === "function") {
      this._onEnd.push(callback);
    }
  }

  onError(callback) {
    if (typeof callback === "function") {
      this._onError.push(callback);
    }
  }

  _pushHistory(packet) {
    if (this._historySize <= 0) {
      return;
    }
    this._history.push(packet);
    if (this._history.length > this._historySize) {
      this._history.shift();
    }
  }

  _getSurroundingPackets(history, time) {
    let previous = null;
    let next = null;
    for (const packet of history) {
      if (!Number.isFinite(packet.time)) {
        continue;
      }
      if (packet.time <= time) {
        previous = packet;
      }
      if (next === null && packet.time >= time) {
        next = packet;
      }
    }
    return { previous, next };
  }

  _emitFrame(packet) {
    for (const callback of this._onFrame) {
      callback(packet);
    }
  }

  _emitEnd(packet) {
    for (const callback of this._onEnd) {
      callback(packet);
    }
  }

  _emitError(error, packet, errors) {
    for (const callback of this._onError) {
      callback({ error, packet, errors });
    }
  }
}
