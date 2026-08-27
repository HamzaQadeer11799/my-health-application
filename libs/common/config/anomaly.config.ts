import { AnomalyRisk } from '@common/database/entities/enums';
import { AnomalyDetectionMode } from '@common/enums/anomaly-detection-mode.enum';

// --- Generic engine configuration
export interface AnomalyRule {
  parameter: string;
  mode: AnomalyDetectionMode;
  deviationPct: number; // baseline tolerance
  durationSec?: number;
  riskLevels: {
    [key in AnomalyRisk]?: {
      deviation: number; // % deviation threshold
      durationSec?: number; // sustained duration
    };
  };
}

// --- Engine level rules
export const anomalyRules = [
  { parameter: 'heartRate', mode: AnomalyDetectionMode.MEDIAN },
  { parameter: 'respiratoryRate', mode: AnomalyDetectionMode.P25_P75 },
  { parameter: 'spo2', mode: AnomalyDetectionMode.MEDIAN },
];

// --- Physiological Heart Rate Rules (BMI + Gender aware)
export const HighHRRest = {
  Female: {
    '20s': {
      Underweight: { risky: { hr: +30, duration: 5 }, critical: { hr: +45, duration: 3 } },
      Normal: { risky: { hr: +30, duration: 5 }, critical: { hr: +45, duration: 3 } },
      Overweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Obese: { risky: { hr: +20, duration: 5 }, critical: { hr: +35, duration: 3 } },
    },
    '30s': {
      Underweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Normal: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Overweight: { risky: { hr: +20, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Obese: { risky: { hr: +20, duration: 5 }, critical: { hr: +35, duration: 3 } },
    },
    '40s': {
      Underweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Normal: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Overweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Obese: { risky: { hr: +20, duration: 5 }, critical: { hr: +35, duration: 3 } },
    },
    '50s': {
      Underweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Normal: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Overweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Obese: { risky: { hr: +20, duration: 5 }, critical: { hr: +35, duration: 3 } },
    },
    '60s': {
      Underweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Normal: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Overweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Obese: { risky: { hr: +20, duration: 5 }, critical: { hr: +35, duration: 3 } },
    },
    '70s': {
      Underweight: { risky: { hr: +20, duration: 5 }, critical: { hr: +30, duration: 3 } },
      Normal: { risky: { hr: +20, duration: 5 }, critical: { hr: +30, duration: 3 } },
      Overweight: { risky: { hr: +20, duration: 5 }, critical: { hr: +30, duration: 3 } },
      Obese: { risky: { hr: +20, duration: 5 }, critical: { hr: +30, duration: 3 } },
    },
    '80s': {
      Underweight: { risky: { hr: +15, duration: 5 }, critical: { hr: +25, duration: 3 } },
      Normal: { risky: { hr: +15, duration: 5 }, critical: { hr: +25, duration: 3 } },
      Overweight: { risky: { hr: +15, duration: 5 }, critical: { hr: +25, duration: 3 } },
      Obese: { risky: { hr: +15, duration: 5 }, critical: { hr: +25, duration: 3 } },
    },
    '90s': {
      Underweight: { risky: { hr: +10, duration: 5 }, critical: { hr: +20, duration: 3 } },
      Normal: { risky: { hr: +10, duration: 5 }, critical: { hr: +20, duration: 3 } },
      Overweight: { risky: { hr: +10, duration: 5 }, critical: { hr: +20, duration: 3 } },
      Obese: { risky: { hr: +10, duration: 5 }, critical: { hr: +20, duration: 3 } },
    },
  },

  Male: {
    '20s': {
      Underweight: { risky: { hr: +30, duration: 5 }, critical: { hr: +45, duration: 3 } },
      Normal: { risky: { hr: +30, duration: 5 }, critical: { hr: +45, duration: 3 } },
      Overweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Obese: { risky: { hr: +20, duration: 5 }, critical: { hr: +35, duration: 3 } },
    },
    '30s': {
      Underweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Normal: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Overweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Obese: { risky: { hr: +20, duration: 5 }, critical: { hr: +35, duration: 3 } },
    },
    '40s': {
      Underweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Normal: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Overweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Obese: { risky: { hr: +20, duration: 5 }, critical: { hr: +35, duration: 3 } },
    },
    '50s': {
      Underweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Normal: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Overweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Obese: { risky: { hr: +20, duration: 5 }, critical: { hr: +35, duration: 3 } },
    },
    '60s': {
      Underweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Normal: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Overweight: { risky: { hr: +25, duration: 5 }, critical: { hr: +40, duration: 3 } },
      Obese: { risky: { hr: +20, duration: 5 }, critical: { hr: +35, duration: 3 } },
    },
    '70s': {
      Underweight: { risky: { hr: +20, duration: 5 }, critical: { hr: +30, duration: 3 } },
      Normal: { risky: { hr: +20, duration: 5 }, critical: { hr: +30, duration: 3 } },
      Overweight: { risky: { hr: +20, duration: 5 }, critical: { hr: +30, duration: 3 } },
      Obese: { risky: { hr: +20, duration: 5 }, critical: { hr: +30, duration: 3 } },
    },
    '80s': {
      Underweight: { risky: { hr: +15, duration: 5 }, critical: { hr: +25, duration: 3 } },
      Normal: { risky: { hr: +15, duration: 5 }, critical: { hr: +25, duration: 3 } },
      Overweight: { risky: { hr: +15, duration: 5 }, critical: { hr: +25, duration: 3 } },
      Obese: { risky: { hr: +15, duration: 5 }, critical: { hr: +25, duration: 3 } },
    },
    '90s': {
      Underweight: { risky: { hr: +10, duration: 5 }, critical: { hr: +20, duration: 3 } },
      Normal: { risky: { hr: +10, duration: 5 }, critical: { hr: +20, duration: 3 } },
      Overweight: { risky: { hr: +10, duration: 5 }, critical: { hr: +20, duration: 3 } },
      Obese: { risky: { hr: +10, duration: 5 }, critical: { hr: +20, duration: 3 } },
    },
  },
};
export const LowHRRest = {
  Female: {
    '20s': {
      Underweight: { risky: { hr: -25, duration: 5 }, critical: { hr: -35, duration: 3 } },
      Normal: { risky: { hr: -25, duration: 5 }, critical: { hr: -35, duration: 3 } },
      Overweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Obese: { risky: { hr: -15, duration: 5 }, critical: { hr: -25, duration: 3 } },
    },
    '30s': {
      Underweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Normal: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Overweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Obese: { risky: { hr: -15, duration: 5 }, critical: { hr: -25, duration: 3 } },
    },
    '40s': {
      Underweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Normal: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Overweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Obese: { risky: { hr: -15, duration: 5 }, critical: { hr: -25, duration: 3 } },
    },
    '50s': {
      Underweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Normal: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Overweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Obese: { risky: { hr: -15, duration: 5 }, critical: { hr: -25, duration: 3 } },
    },
    '60s': {
      Underweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Normal: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Overweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Obese: { risky: { hr: -15, duration: 5 }, critical: { hr: -25, duration: 3 } },
    },
    '70s': {
      Underweight: { risky: { hr: -15, duration: 5 }, critical: { hr: -20, duration: 3 } },
      Normal: { risky: { hr: -15, duration: 5 }, critical: { hr: -20, duration: 3 } },
      Overweight: { risky: { hr: -15, duration: 5 }, critical: { hr: -20, duration: 3 } },
      Obese: { risky: { hr: -15, duration: 5 }, critical: { hr: -20, duration: 3 } },
    },
    '80s': {
      Underweight: { risky: { hr: -12, duration: 5 }, critical: { hr: -18, duration: 3 } },
      Normal: { risky: { hr: -12, duration: 5 }, critical: { hr: -18, duration: 3 } },
      Overweight: { risky: { hr: -12, duration: 5 }, critical: { hr: -18, duration: 3 } },
      Obese: { risky: { hr: -12, duration: 5 }, critical: { hr: -18, duration: 3 } },
    },
    '90s': {
      Underweight: { risky: { hr: -10, duration: 5 }, critical: { hr: -15, duration: 3 } },
      Normal: { risky: { hr: -10, duration: 5 }, critical: { hr: -15, duration: 3 } },
      Overweight: { risky: { hr: -10, duration: 5 }, critical: { hr: -15, duration: 3 } },
      Obese: { risky: { hr: -10, duration: 5 }, critical: { hr: -15, duration: 3 } },
    },
  },

  Male: {
    '20s': {
      Underweight: { risky: { hr: -25, duration: 5 }, critical: { hr: -35, duration: 3 } },
      Normal: { risky: { hr: -25, duration: 5 }, critical: { hr: -35, duration: 3 } },
      Overweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Obese: { risky: { hr: -15, duration: 5 }, critical: { hr: -25, duration: 3 } },
    },
    '30s': {
      Underweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Normal: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Overweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Obese: { risky: { hr: -15, duration: 5 }, critical: { hr: -25, duration: 3 } },
    },
    '40s': {
      Underweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Normal: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Overweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Obese: { risky: { hr: -15, duration: 5 }, critical: { hr: -25, duration: 3 } },
    },
    '50s': {
      Underweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Normal: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Overweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Obese: { risky: { hr: -15, duration: 5 }, critical: { hr: -25, duration: 3 } },
    },
    '60s': {
      Underweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Normal: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Overweight: { risky: { hr: -20, duration: 5 }, critical: { hr: -30, duration: 3 } },
      Obese: { risky: { hr: -15, duration: 5 }, critical: { hr: -25, duration: 3 } },
    },
    '70s': {
      Underweight: { risky: { hr: -15, duration: 5 }, critical: { hr: -20, duration: 3 } },
      Normal: { risky: { hr: -15, duration: 5 }, critical: { hr: -20, duration: 3 } },
      Overweight: { risky: { hr: -15, duration: 5 }, critical: { hr: -20, duration: 3 } },
      Obese: { risky: { hr: -15, duration: 5 }, critical: { hr: -20, duration: 3 } },
    },
    '80s': {
      Underweight: { risky: { hr: -12, duration: 5 }, critical: { hr: -18, duration: 3 } },
      Normal: { risky: { hr: -12, duration: 5 }, critical: { hr: -18, duration: 3 } },
      Overweight: { risky: { hr: -12, duration: 5 }, critical: { hr: -18, duration: 3 } },
      Obese: { risky: { hr: -12, duration: 5 }, critical: { hr: -18, duration: 3 } },
    },
    '90s': {
      Underweight: { risky: { hr: -10, duration: 5 }, critical: { hr: -15, duration: 3 } },
      Normal: { risky: { hr: -10, duration: 5 }, critical: { hr: -15, duration: 3 } },
      Overweight: { risky: { hr: -10, duration: 5 }, critical: { hr: -15, duration: 3 } },
      Obese: { risky: { hr: -10, duration: 5 }, critical: { hr: -15, duration: 3 } },
    },
  },
};
