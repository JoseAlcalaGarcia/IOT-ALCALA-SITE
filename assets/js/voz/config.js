export const RENDER_URL='https://voz-iot-api.onrender.com';
export const config=Object.freeze({voice:new URL('/voice/interpret',RENDER_URL).href,voiceOrigin:new URL(RENDER_URL).origin});
