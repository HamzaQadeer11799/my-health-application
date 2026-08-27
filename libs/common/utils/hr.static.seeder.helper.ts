import {
  RestingHeartRateBaseline,
  WalkingHeartRateRange,
} from '@common/constants/static.heart.rate.constant';
import { Gender, HeartRateContext } from '@common/database/entities/enums';
import { HeartRateBaseline } from '@common/database/entities/heart-rate-baseline.entity';
import { Repository } from 'typeorm';

/**
 * 🌡️ Seed static heart rate baseline and walking range data
 * - RESTING → uses static baseline (single value)
 * - WALKING → uses dynamic range (min / max)
 */
export async function seedStaticHeartRate(repository: Repository<HeartRateBaseline>) {
  const baselines: Partial<HeartRateBaseline>[] = [];

  // --- RESTING BASELINE ---
  Object.entries(RestingHeartRateBaseline).forEach(([genderKey, ageGroups]) => {
    const gender = genderKey.toLowerCase() as Gender;

    Object.entries(ageGroups).forEach(([ageGroup, bmiGroups]) => {
      Object.entries(bmiGroups).forEach(([bmiCategory, baselineValue]) => {
        baselines.push({
          context: HeartRateContext.RESTING,
          gender,
          ageGroup,
          bmiCategory,
          minHR: baselineValue, // same min & max for static baseline
          maxHR: baselineValue,
          staticBaseline: baselineValue,
        });
      });
    });
  });

  // --- WALKING RANGE ---
  Object.entries(WalkingHeartRateRange).forEach(([genderKey, ageGroups]) => {
    const gender = genderKey.toLowerCase() as Gender;

    Object.entries(ageGroups).forEach(([ageGroup, bmiGroups]) => {
      Object.entries(bmiGroups).forEach(([bmiCategory, range]) => {
        baselines.push({
          context: HeartRateContext.WALKING,
          gender,
          ageGroup,
          bmiCategory,
          minHR: range.min,
          maxHR: range.max,
          staticBaseline: (range.min + range.max) / 2, // avg baseline
        });
      });
    });
  });

  // --- Optional: Clear old data ---
  await repository.clear();

  // --- Save new baselines ---
  await repository.save(baselines);

  console.log(`✅ Seeded ${baselines.length} static heart rate baselines`);
  return baselines.length;
}
