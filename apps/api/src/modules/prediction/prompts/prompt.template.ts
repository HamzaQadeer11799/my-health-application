export function buildPredictionPrompt({
  userProfile,
  vitalsSummary,
  modelHints = '',
}: {
  userProfile: { ageYears?: number; gender?: string; bmi?: number };
  vitalsSummary: any;
  modelHints?: string;
}) {
  // Keep this short and instruct model to return only JSON in known schema.
  return `
You are a clinical-adjacent assistant that MUST return a concise JSON report (no Markdown or extra text).
Schema:
{
  "disclaimer": string,
  "generated_at_utc": string (ISO),
  "positive_signs": [{ "headline": string, "basis": string, "evidence": [string] }],
  "predicted_risks": [{ "condition": string, "likelihood": "low|medium|high", "basis": string, "evidence": [string] }],
  "recommendations": [string],
  "vitals_summary": { ... },
  "user_profile_brief": { "age_years": number, "bmi": number, "gender": string }
}

User profile: ${JSON.stringify(userProfile)}
Vitals summary: ${JSON.stringify(vitalsSummary)}

${modelHints}

Return strictly valid JSON following the schema.
`;
}
