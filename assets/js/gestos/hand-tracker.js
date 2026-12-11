import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";
import { WASM_BASE, MODEL_URL, MAX_HANDS, DETECTION_CONFIDENCE, PRESENCE_CONFIDENCE, TRACKING_CONFIDENCE } from "./config.js";

export class HandTracker {
  landmarker = null;
  async initialize() {
    const vision = await FilesetResolver.forVisionTasks(WASM_BASE);
    this.landmarker = await HandLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
      runningMode: "VIDEO",
      numHands: MAX_HANDS,
      minHandDetectionConfidence: DETECTION_CONFIDENCE,
      minHandPresenceConfidence: PRESENCE_CONFIDENCE,
      minTrackingConfidence: TRACKING_CONFIDENCE
    });
    return this.landmarker;
  }
  detect(video, timestampMs) {
    if (!this.landmarker) throw new Error("HandLandmarker no inicializado");
    return this.landmarker.detectForVideo(video, timestampMs);
  }
  close() {
    this.landmarker?.close();
    this.landmarker = null;
  }
}
