const ALLOWED_TIME_UNITS = new Set([
  "seconds",
  "s",
  "samples",
  "samp",
  "milliseconds",
  "ms",
]);

const ALLOWED_NODE_TYPES = new Set([
  "audio_object",
  "direct_speaker",
  "LFE",
  "spectral_features",
  "agent_state",
]);

const ID_PATTERN = /^[0-9]+\.[0-9]+$/;

const AUDIO_OBJECT_FIELDS = new Set(["id", "type", "cart", "gain"]);
const DIRECT_SPEAKER_FIELDS = new Set([
  "id",
  "type",
  "cart",
  "speakerLabel",
  "channelID",
]);
const LFE_FIELDS = new Set(["id", "type"]);
const FRAME_FIELDS = new Set(["time", "nodes"]);
const SCENE_FIELDS = new Set([
  "version",
  "duration",
  "sampleRate",
  "timeUnit",
  "metadata",
  "frames",
]);

function isObject(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

function isFiniteNumber(value) {
  return Number.isFinite(value);
}

function hasOnlyFields(target, allowed, errors, context) {
  for (const key of Object.keys(target)) {
    if (!allowed.has(key)) {
      errors.push(`${context} has unsupported field: ${key}.`);
    }
  }
}

function validateCart(cart, errors, context) {
  if (!Array.isArray(cart) || cart.length !== 3) {
    errors.push(`${context} cart must be an array of 3 numbers.`);
    return;
  }
  if (cart.some((value) => !isFiniteNumber(value))) {
    errors.push(`${context} cart must be an array of 3 numbers.`);
  }
}

export function validateScene(scene, options = {}) {
  const errors = [];
  const strict = options.strict === true;

  if (!isObject(scene)) {
    return { valid: false, errors: ["Scene must be an object."] };
  }

  if (scene.version !== "1.0") {
    errors.push("version must be 1.0.");
  }

  if ("duration" in scene) {
    if (!isFiniteNumber(scene.duration) || scene.duration < 0) {
      errors.push("duration must be a number >= 0.");
    }
  }

  if ("sampleRate" in scene) {
    if (!Number.isInteger(scene.sampleRate) || scene.sampleRate < 1) {
      errors.push("sampleRate must be an integer >= 1.");
    }
  }

  if ("timeUnit" in scene) {
    if (!ALLOWED_TIME_UNITS.has(scene.timeUnit)) {
      errors.push("timeUnit must be a supported LUSID unit.");
    }
  }

  if (scene.timeUnit === "samples" || scene.timeUnit === "samp") {
    if (!Number.isInteger(scene.sampleRate) || scene.sampleRate < 1) {
      errors.push("sampleRate is required when timeUnit is samples.");
    }
  }

  if ("metadata" in scene && !isObject(scene.metadata)) {
    errors.push("metadata must be an object if provided.");
  }

  if (!Array.isArray(scene.frames)) {
    errors.push("frames must be an array.");
  } else {
    scene.frames.forEach((frame, frameIndex) => {
      if (!isObject(frame)) {
        errors.push(`frames[${frameIndex}] must be an object.`);
        return;
      }
      if (strict) {
        hasOnlyFields(frame, FRAME_FIELDS, errors, `frames[${frameIndex}]`);
      }
      if (!isFiniteNumber(frame.time)) {
        errors.push(`frames[${frameIndex}].time must be a number.`);
      }
      if (!Array.isArray(frame.nodes)) {
        errors.push(`frames[${frameIndex}].nodes must be an array.`);
        return;
      }

      frame.nodes.forEach((node, nodeIndex) => {
        const context = `frames[${frameIndex}].nodes[${nodeIndex}]`;
        if (!isObject(node)) {
          errors.push(`${context} must be an object.`);
          return;
        }
        if (typeof node.id !== "string" || node.id.length === 0) {
          errors.push(`${context}.id must be a string.`);
        } else if (strict && !ID_PATTERN.test(node.id)) {
          errors.push(`${context}.id must match X.Y format.`);
        }
        if (typeof node.type !== "string" || node.type.length === 0) {
          errors.push(`${context}.type must be a string.`);
        } else if (strict && !ALLOWED_NODE_TYPES.has(node.type)) {
          errors.push(`${context}.type is not a supported LUSID node type.`);
        }

        if (node.type === "audio_object" || node.type === "direct_speaker") {
          validateCart(node.cart, errors, `${context}`);
        }

        if (node.type === "audio_object" && "gain" in node) {
          if (!isFiniteNumber(node.gain)) {
            errors.push(`${context}.gain must be a number.`);
          }
        }

        if (node.type === "direct_speaker") {
          if ("speakerLabel" in node && typeof node.speakerLabel !== "string") {
            errors.push(`${context}.speakerLabel must be a string.`);
          }
          if ("channelID" in node && typeof node.channelID !== "string") {
            errors.push(`${context}.channelID must be a string.`);
          }
        }

        if (strict && node.type === "LFE" && "cart" in node) {
          errors.push(`${context}.cart is not allowed for LFE nodes.`);
        }

        if (strict) {
          if (node.type === "audio_object") {
            hasOnlyFields(node, AUDIO_OBJECT_FIELDS, errors, context);
          } else if (node.type === "direct_speaker") {
            hasOnlyFields(node, DIRECT_SPEAKER_FIELDS, errors, context);
          } else if (node.type === "LFE") {
            hasOnlyFields(node, LFE_FIELDS, errors, context);
          }
        }
      });
    });
  }

  if (strict) {
    hasOnlyFields(scene, SCENE_FIELDS, errors, "scene");
  }

  return { valid: errors.length === 0, errors };
}
