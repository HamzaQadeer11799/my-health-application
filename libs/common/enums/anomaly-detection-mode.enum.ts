// libs/common/enums/anomaly-detection-mode.enum.ts
export enum AnomalyDetectionMode {
  STATISTICAL = 'statistical', // uses minThreshold/maxThreshold
  P10_P90 = 'p10_p90',
  P25_P75 = 'p25_p75',
  MEDIAN = 'median',
}
