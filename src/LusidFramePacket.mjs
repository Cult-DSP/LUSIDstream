const DEFAULT_PROTOCOL = "lusid-stream";
const DEFAULT_PROTOCOL_VERSION = "0.1";

export class LusidFramePacket {
  static frame(options = {}) {
    if (!Number.isFinite(options.time)) {
      throw new Error("Frame packet requires a numeric time.");
    }
    if (!Number.isFinite(options.senderTime)) {
      throw new Error("Frame packet requires a numeric senderTime.");
    }
    if (!options.timeBasis) {
      throw new Error("Frame packet requires timeBasis.");
    }
    if (!options.mode) {
      throw new Error("Frame packet requires mode.");
    }
    if (!Array.isArray(options.nodes)) {
      throw new Error("Frame packet requires nodes array.");
    }

    return {
      protocol: options.protocol ?? DEFAULT_PROTOCOL,
      protocolVersion: options.protocolVersion ?? DEFAULT_PROTOCOL_VERSION,
      packetType: "frame",
      lusidVersion: options.lusidVersion,
      mode: options.mode,
      time: options.time,
      timeBasis: options.timeBasis,
      senderTime: options.senderTime,
      frameIndex: options.frameIndex,
      duration: options.duration,
      timeUnit: options.timeUnit,
      sampleRate: options.sampleRate,
      nodes: options.nodes,
    };
  }

  static end(options = {}) {
    if (!Number.isFinite(options.time)) {
      throw new Error("End packet requires a numeric time.");
    }
    if (!Number.isFinite(options.senderTime)) {
      throw new Error("End packet requires a numeric senderTime.");
    }
    if (!options.timeBasis) {
      throw new Error("End packet requires timeBasis.");
    }

    return {
      protocol: options.protocol ?? DEFAULT_PROTOCOL,
      protocolVersion: options.protocolVersion ?? DEFAULT_PROTOCOL_VERSION,
      packetType: "end",
      reason: options.reason ?? "scene-complete",
      time: options.time,
      timeBasis: options.timeBasis,
      senderTime: options.senderTime,
    };
  }

  static parse(jsonOrString) {
    if (typeof jsonOrString === "string") {
      return JSON.parse(jsonOrString);
    }
    if (jsonOrString && typeof jsonOrString === "object") {
      return jsonOrString;
    }
    throw new Error("Packet must be a JSON string or object.");
  }

  static stringify(packet) {
    return JSON.stringify(packet);
  }
}
