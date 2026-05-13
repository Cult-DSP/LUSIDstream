import { LusidFramePacket } from "./LusidFramePacket.mjs";

export class LusidTimeline {
  constructor(scene) {
    if (!scene) {
      throw new Error("LusidTimeline requires a LusidScene.");
    }
    this._scene = scene;
    const frames = Array.isArray(scene.getFrames()) ? scene.getFrames() : [];
    this._frames = frames.slice().sort((a, b) => a.time - b.time);
  }

  getFrameCount() {
    return this._frames.length;
  }

  getDuration() {
    return this._scene.getDuration();
  }

  getFrameAtOrBefore(time) {
    this._validateTime(time);
    const index = this._findIndexAtOrBefore(time);
    return index === -1 ? null : this._frames[index];
  }

  getFrameAtOrAfter(time) {
    this._validateTime(time);
    const index = this._findIndexAtOrAfter(time);
    return index === -1 ? null : this._frames[index];
  }

  getNearestFrame(time) {
    this._validateTime(time);
    const before = this.getFrameAtOrBefore(time);
    const after = this.getFrameAtOrAfter(time);
    if (!before) {
      return after;
    }
    if (!after) {
      return before;
    }
    const beforeDistance = Math.abs(time - before.time);
    const afterDistance = Math.abs(after.time - time);
    return beforeDistance <= afterDistance ? before : after;
  }

  resolveAt(time) {
    return this.getFrameAtOrBefore(time);
  }

  createFramePacket(time, options = {}) {
    this._validateTime(time);
    const frame = this.resolveAt(time);
    if (!frame) {
      return null;
    }

    const frameIndex = options.frameIndex ?? this._findIndexAtOrBefore(time);

    return LusidFramePacket.frame({
      mode: options.mode ?? "resolved",
      time,
      timeBasis: options.timeBasis ?? "scene",
      senderTime: options.senderTime ?? Date.now() / 1000,
      nodes: Array.isArray(frame.nodes) ? frame.nodes : [],
      lusidVersion: options.lusidVersion ?? this._scene.getVersion(),
      frameIndex,
      duration: options.duration ?? this._scene.getDuration(),
      timeUnit: options.timeUnit ?? this._scene.getTimeUnit(),
      sampleRate: options.sampleRate ?? this._scene.getSampleRate(),
    });
  }

  _validateTime(time) {
    if (!Number.isFinite(time)) {
      throw new Error("Time must be a finite number.");
    }
  }

  _findIndexAtOrBefore(time) {
    if (this._frames.length === 0) {
      return -1;
    }
    if (time <= this._frames[0].time) {
      return 0;
    }
    const lastIndex = this._frames.length - 1;
    if (time >= this._frames[lastIndex].time) {
      return lastIndex;
    }

    let low = 0;
    let high = lastIndex;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const midTime = this._frames[mid].time;
      if (midTime === time) {
        return mid;
      }
      if (midTime < time) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return high;
  }

  _findIndexAtOrAfter(time) {
    if (this._frames.length === 0) {
      return -1;
    }
    if (time <= this._frames[0].time) {
      return 0;
    }
    const lastIndex = this._frames.length - 1;
    if (time >= this._frames[lastIndex].time) {
      return lastIndex;
    }

    let low = 0;
    let high = lastIndex;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const midTime = this._frames[mid].time;
      if (midTime === time) {
        return mid;
      }
      if (midTime < time) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return low;
  }
}
