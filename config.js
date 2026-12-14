export const NCC_CONFIG = Object.freeze({
  stage: '107.7',
  relayBase: 'https://ntfy.sh',
  relay: {
    // Public ntfy request bucket: coalesce high-rate PDR steps and publish safely.
    minSendIntervalMs: 5000,
    idleHeartbeatMs: 30000,
    networkRetryMs: 10000,
    publishTimeoutMs: 30000,
    rateLimitBackoffMs: 60000,
    maxRateLimitBackoffMs: 240000,
  },
  map: {
    center: [53, 32],
    zoom: 5,
    minZoom: 4,
    maxZoom: 22,
    rasterTiles: [
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    ],
  },
  qrPoints: [
  ],
  pdr: {
    stepLengthM: 0.70,
    peakThresholdMps2: 0.90,
    resetThresholdMps2: 0.18,
    maxPeakMps2: 4.50,
    minStepIntervalMs: 350,
    cadenceResetMs: 1800,
    baselineAlpha: 0.025,
    signalAlpha: 0.35,
    headingAlpha: 1.0,
    pdrHeartbeatMs: 30000,
    absoluteSmoothingAlpha: 0.18,
    absoluteCorrectionGain: 0.35,
    movingCorrectionGain: 0.22,
    disturbedCorrectionGain: 0.08,
    deadbandDeg: 0.35,
    maxCorrectionDegPerReading: 4.0,
    gyroDeadbandDps: 0.7,
    maxGyroRateDps: 180,
    gyroPredictionGainFresh: 0.18,
    absoluteFreshMs: 750,
    accelTrustDeviationMps2: 2.2,
    magneticMinUt: 18,
    magneticMaxUt: 90,
    initialAbsoluteSamples: 6,
    initialMaxSamples: 16,
    initialSpreadDeg: 28,
    sendMinIntervalMs: 5000,
    chartSamples: 180,
  },
  // These are the SAME Stage-33 normalized runtime X/Z <-> UTM constants
  // used by the NCC backend. Keeping them identical ensures that PDR positions
  // sent by the phone resolve to the same model X/Z used by Desktop/XR avatars.
  modelRuntimeTransform: {
    A:1,B:0,TE:0,TN:0,
  },
  model: {
    defaultUrl: '',
    verticalOffsetM: 0,
    avatarHeightM: 1.72,
    gridSizeM: 80,
    gridDivisions: 40,
  },
});