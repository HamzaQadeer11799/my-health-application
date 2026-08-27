export const getAge = (dob: Date): number => {
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
};

export const getBMICategory = (bmi: number) => {
  if (bmi == null) return 'Unknown';
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
};

export const getAgeAdjustment = (age: number): number => {
  if (age >= 90) return 0.5;
  if (age >= 80) return 0.6;
  if (age >= 70) return 0.8;
  if (age >= 60) return 0.9;
  return 1.0;
};
export const getAgeTier = (age: number): string => {
  if (age < 30) return '20s';
  if (age < 40) return '30s';
  if (age < 50) return '40s';
  if (age < 60) return '50s';
  if (age < 70) return '60s';
  if (age < 80) return '70s';
  if (age < 90) return '80s';
  return '90s';
};
export const HRR = {
  RISKY: 15,
  CRITICAL: 25,
};
export const COOLDOWN_MAP = {
  regular: 5 * 60,
  CRITICAL: 5 * 60,
};
