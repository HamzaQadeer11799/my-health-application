export const median = (values: number[]): number => {
  if (!values.length) return NaN;

  // Sort the array ascending
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);

  // If odd, return the middle element
  if (sorted.length % 2 !== 0) {
    return sorted[mid];
  }

  // If even, return the average of the two middle elements
  return (sorted[mid - 1] + sorted[mid]) / 2;
};

/**
 * 1. Extract JSON substring between first { and last }
 */
export const extractJson = (raw: string): string => {
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('No JSON object found in OpenAI output');
  }
  return raw.substring(start, end + 1);
};

/**
 * 2. Clean common JSON errors (trailing commas, unescaped quotes, etc.)
 */
export const sanitizeJson = (json: string): string => {
  return (
    json
      // Remove trailing commas before object/array close
      .replace(/,\s*([}\]])/g, '$1')

      // Replace smart quotes with normal quotes
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")

      // Remove non-printable characters
      .replace(/[^\x20-\x7E\n\r\t]/g, '')

      // Fix double commas
      .replace(/,,+/g, ',')

      // Fix accidental "},}" → "}}"
      .replace(/},\s*}/g, '}}')

      // Fix accidental "],}" → "]}"
      .replace(/],\s*}/g, ']}')
  );
};
