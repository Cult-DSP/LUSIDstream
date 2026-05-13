const REQUIRED_PROTOCOL = "lusid-stream";
const REQUIRED_PROTOCOL_VERSION = "0.1";
const ALLOWED_PACKET_TYPES = new Set(["frame", "end", "error", "status"]);
const ALLOWED_TIME_BASIS = new Set(["scene", "live", "external"]);
const ALLOWED_MODES = new Set(["resolved", "raw"]);

export function validatePacket(packet) {
  const errors = [];
  if (!packet || typeof packet !== "object" || Array.isArray(packet)) {
    return { valid: false, errors: ["Packet must be an object."] };
  }

  if (packet.protocol !== REQUIRED_PROTOCOL) {
    errors.push("protocol must be lusid-stream.");
  }
  if (packet.protocolVersion !== REQUIRED_PROTOCOL_VERSION) {
    errors.push("protocolVersion must be 0.1.");
  }
  if (!ALLOWED_PACKET_TYPES.has(packet.packetType)) {
    errors.push("packetType must be frame, end, error, or status.");
  }

  if (packet.packetType === "frame") {
    if (!ALLOWED_MODES.has(packet.mode)) {
      errors.push("mode must be resolved or raw.");
    }
    if (!Number.isFinite(packet.time)) {
      errors.push("time must be a number.");
    }
    if (!ALLOWED_TIME_BASIS.has(packet.timeBasis)) {
      errors.push("timeBasis must be scene, live, or external.");
    }
    if (!Number.isFinite(packet.senderTime)) {
      errors.push("senderTime must be a number.");
    }
    if (!Array.isArray(packet.nodes)) {
      errors.push("nodes must be an array.");
    } else {
      for (const node of packet.nodes) {
        if (!node || typeof node !== "object") {
          errors.push("node entries must be objects.");
          continue;
        }
        if (!node.id) {
          errors.push("node.id is required.");
        }
        if (!node.type) {
          errors.push("node.type is required.");
        }
        if ("cart" in node) {
          if (
            !Array.isArray(node.cart) ||
            node.cart.length !== 3 ||
            node.cart.some((value) => !Number.isFinite(value))
          ) {
            errors.push("node.cart must be an array of 3 numbers.");
          }
        }
      }
    }
  }

  if (packet.packetType === "end") {
    if (!packet.reason) {
      errors.push("end packet requires reason.");
    }
    if (!Number.isFinite(packet.time)) {
      errors.push("end packet time must be a number.");
    }
    if (!ALLOWED_TIME_BASIS.has(packet.timeBasis)) {
      errors.push("end packet timeBasis must be scene, live, or external.");
    }
    if (!Number.isFinite(packet.senderTime)) {
      errors.push("end packet senderTime must be a number.");
    }
  }

  return { valid: errors.length === 0, errors };
}
