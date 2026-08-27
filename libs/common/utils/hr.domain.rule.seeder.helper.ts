import { HighHRRest, LowHRRest } from '@common/config/anomaly.config';
import { Gender, HRDomainType } from '@common/database/entities/enums';
import { HeartRateDomainRule } from '@common/database/entities/hr-domain-rules.entity';
import { Repository } from 'typeorm';

export async function seedHeartRateDomainRules(repository: Repository<HeartRateDomainRule>) {
  const rules: Partial<HeartRateDomainRule>[] = [];

  // Helper function to process a domain rule set
  const processDomainRules = (domainData: typeof HighHRRest, domainType: HRDomainType) => {
    Object.entries(domainData).forEach(([genderKey, ageTiers]) => {
      const gender = genderKey.toLowerCase() as Gender;
      Object.entries(ageTiers).forEach(([ageTier, bmiCategories]) => {
        Object.entries(bmiCategories).forEach(([bmiCategory, thresholds]) => {
          rules.push({
            domainType,
            gender,
            ageTier,
            bmiCategory,
            risky: thresholds.risky,
            critical: thresholds.critical,
          });
        });
      });
    });
  };

  // Process HighHRRest

  processDomainRules(HighHRRest, HRDomainType.HIGH);
  processDomainRules(LowHRRest, HRDomainType.LOW);
  // Process LowHRRest (if you have it)
  // processDomainRules(LowHRRest, HRDomainType.LowHRRest);

  // Clear existing data (optional - remove if you want to keep existing data)
  await repository.clear();

  // Insert all rules
  await repository.save(rules);

  console.log(`✅ Seeded ${rules.length} heart rate domain rules`);
  return rules.length;
}
