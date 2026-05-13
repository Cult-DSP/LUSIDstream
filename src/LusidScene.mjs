import { readFileSync } from "node:fs";

export class LusidScene {
  constructor(sceneObject) {
    this._scene = sceneObject;
  }

  static fromFile(filePath) {
    const raw = readFileSync(filePath, "utf8");
    const data = JSON.parse(raw);
    return LusidScene.fromObject(data);
  }

  static fromObject(sceneObject) {
    if (!sceneObject || typeof sceneObject !== "object") {
      throw new Error("Invalid scene object.");
    }
    return new LusidScene(sceneObject);
  }

  getVersion() {
    return this._scene.version;
  }

  getDuration() {
    return this._scene.duration;
  }

  getSampleRate() {
    return this._scene.sampleRate;
  }

  getTimeUnit() {
    return this._scene.timeUnit;
  }

  getFrames() {
    return Array.isArray(this._scene.frames) ? this._scene.frames : [];
  }

  getFrame(index) {
    return this.getFrames()[index] ?? null;
  }

  getFrameCount() {
    return this.getFrames().length;
  }
}
