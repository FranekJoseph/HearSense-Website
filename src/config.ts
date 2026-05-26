// Site-wide configurable constants. URLs that point at the locally-hosted
// HearSense backend / demo console live here as single sources of truth.

/** Embedded live dashboard URL (judges/devs panel + /dashboard/ page). */
export const DASHBOARD_URL = 'http://localhost:8000/';

/** Cinematic experience — bundled verbatim into public/experience/. */
export const EXPERIENCE_URL = '/experience/index.html';

/** Demo loop video shown on the homepage. */
export const DEMO_VIDEO_URL = '/videos/demo.mp4';

/** 3D model paths in public/models/. */
export const MODEL_DEVICE = '/models/device.glb';
export const MODEL_WRISTBAND = '/models/wristband.glb';
