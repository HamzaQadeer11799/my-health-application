export enum Platform {
  IOS = 'ios',
  ANDROID = 'android',
  OTHER = 'other',
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

export enum AnomalyRisk {
  LOW = 'low',
  RISKY = 'risky',
  CRITICAL = 'critical',
}

export enum ThresholdSensitivity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export enum ParameterEnum {
  HEART_RATE = 'heartRate',
  RESTING_HEART_RATE = 'restingHeartRate',
  SPO2 = 'spo2',
  RESPIRATORY_RATE = 'respiratoryRate',
  HEART_RATE_VARIABILITY = 'heartRateVariability',
  TEMPERATURE = 'wristTemperature',
}
export enum HRDomainType {
  HIGH = 'HighHRRest',
  LOW = 'LowHRRest',
}
export enum HeartRateContext {
  RESTING = 'resting',
  WALKING = 'walking',
}
