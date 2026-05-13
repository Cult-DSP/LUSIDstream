export function clonePacket(packet) {
  if (!packet) {
    return null;
  }
  return JSON.parse(JSON.stringify(packet));
}

export function interpolateHold(packet, time) {
  const clone = clonePacket(packet);
  if (!clone) {
    return null;
  }
  clone.time = time;
  return clone;
}

export function interpolateLinear(previous, next, time) {
  if (!previous || !next) {
    return interpolateHold(previous || next, time);
  }
  const duration = next.time - previous.time;
  if (!Number.isFinite(duration) || duration <= 0) {
    return interpolateHold(previous, time);
  }

  const t = (time - previous.time) / duration;
  const output = clonePacket(previous);
  if (!output || !Array.isArray(output.nodes)) {
    return output;
  }

  const nextNodes = new Map((next.nodes || []).map((node) => [node.id, node]));
  const interpolatedNodes = [];

  for (const node of output.nodes) {
    const match = nextNodes.get(node.id);
    if (!match) {
      continue;
    }
    if (
      Array.isArray(node.cart) &&
      Array.isArray(match.cart) &&
      node.cart.length === 3 &&
      match.cart.length === 3
    ) {
      node.cart = [
        lerp(node.cart[0], match.cart[0], t),
        lerp(node.cart[1], match.cart[1], t),
        lerp(node.cart[2], match.cart[2], t),
      ];
    }
    interpolatedNodes.push(node);
  }

  output.nodes = interpolatedNodes;
  output.time = time;
  return output;
}

function lerp(start, end, t) {
  return start + (end - start) * t;
}
