// Dependencias versionadas: MediaPipe Tasks Vision 0.10.14.
export const MEDIAPIPE_VERSION = "0.10.14";
export const WASM_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`;
export const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
export const MAX_HANDS = 2;
export const DETECTION_CONFIDENCE = 0.55;
export const PRESENCE_CONFIDENCE = 0.55;
export const TRACKING_CONFIDENCE = 0.5;
