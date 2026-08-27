import { Injectable, Inject, Logger } from '@nestjs/common';
import { Repository, MoreThan } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { OPENAI_PROVIDER } from './providers/openai.provider';
import OpenAI from 'openai';
import { VitalSample } from '@common/database/entities/vital-sample.entity';
import { BaselineSnapshot } from '@common/database/entities/baseline-snapshot.entity';
import { PredictionReport } from '@common/database/entities/prediction.entity';
import { median as computeMedian } from '@common/utils'; // you already had this
// NOTE: adjust paths for your project structure if necessary

type OpenAICompletion = any; // keep generic (OpenAI client types may differ)

@Injectable()
export class PredictionService {
  private readonly logger = new Logger(PredictionService.name);

  constructor(
    @InjectRepository(PredictionReport)
    private readonly reportRepo: Repository<PredictionReport>,

    @InjectRepository(VitalSample)
    private readonly vitalRepo: Repository<VitalSample>,

    @InjectRepository(BaselineSnapshot)
    private readonly baselineRepo: Repository<BaselineSnapshot>,

    @Inject(OPENAI_PROVIDER)
    private readonly openai: OpenAI,
  ) {}

  /**
   * Generate insight report for userId over windowDays.
   * - Fetch vitals
   * - Summarize per-parameter
   * - Attach baseline median if present
   * - Call OpenAI with careful token budget & response_format
   * - Parse, repair (if needed), validate, save and return
   */
  async generateInsightReport(
    userId: string,
    windowDays = Number(process.env.PREDICTION_WINDOW_DAYS ?? 30),
    user?: any,
  ) {
    const now = new Date();
    this.logger.log(`Generating insight for user=${userId} windowDays=${windowDays}`);

    try {
      if (!userId) throw new Error('userId required');

      const since = new Date(Date.now() - windowDays * 24 * 60 * 60 * 1000);

      // 1) Fetch vitals
      const vitals = await this.vitalRepo.find({
        where: { userId, recordedAt: MoreThan(since) },
        order: { recordedAt: 'ASC' },
      });

      if (!vitals || vitals.length === 0) {
        this.logger.warn(`No vitals for user=${userId} in last ${windowDays} days`);
        throw new Error('No vitals available for requested window');
      }

      // 2) Group values and compute summary
      const grouped: Record<string, number[]> = vitals.reduce((acc, v) => {
        acc[v.parameter] = acc[v.parameter] || [];
        acc[v.parameter].push(Number(v.value));
        return acc;
      }, {});

      // 3) Grab active baseline snapshot (if any)
      const baselineSnapshot = await this.baselineRepo.findOne({
        where: { userId, validTo: MoreThan(now) },
        relations: ['percentiles'],
        order: { validTo: 'DESC' },
      });

      const vitalsSummary: Record<string, any> = {};
      for (const [parameter, values] of Object.entries(grouped)) {
        values.sort((a, b) => a - b);
        const n = values.length;
        const getPercentile = (p: number) => values[Math.floor((p / 100) * Math.max(n - 1, 0))];

        const med = computeMedian(values);
        const mean = values.reduce((s, x) => s + x, 0) / n;

        vitalsSummary[parameter] = {
          sampleCount: n,
          min: values[0],
          p10: getPercentile(10),
          p25: getPercentile(25),
          median: med,
          p75: getPercentile(75),
          p90: getPercentile(90),
          max: values[n - 1],
          mean: Number(mean.toFixed(2)),
        };

        const paramPercentile =
          baselineSnapshot?.percentiles?.find((p) => p.parameter === parameter) ?? null;
        vitalsSummary[parameter].baselineMedian = paramPercentile?.median ?? null;
        const bm = vitalsSummary[parameter].baselineMedian;
        vitalsSummary[parameter].pctVsBaselineMedian =
          bm && bm !== 0 ? Number((((med - bm) / bm) * 100).toFixed(2)) : null;
      }

      // 4) Build user profile (best-effort)
      const userProfile = {
        ageYears: baselineSnapshot?.metadata?.ageYears ?? user?.ageYears ?? null,
        bmi: baselineSnapshot?.metadata?.bmi ?? user?.bmi ?? null,
        gender: baselineSnapshot?.metadata?.gender ?? user?.gender ?? null,
      };

      // 5) Build prompt (compact) - keep it short to reduce tokens
      const prompt = this.buildPrompt({ userProfile, vitalsSummary });

      this.logger.log(`Calling OpenAI (prompt len=${prompt.length})`);

      // 6) Call model (robust)
      const {
        parsed: modelParsed,
        raw: rawModelOutput,
        repaired,
      } = await this.callModelWithRepair(prompt, {
        // tune these carefully
        model: 'gpt-5-chat-latest',
        temperature: 0.0,
        // allow generous tokens to avoid truncation - depends on workload
        maxTokens: 2000,
      });

      if (!modelParsed) {
        this.logger.error(
          'Model returned invalid JSON after repair attempts. Saving raw output for forensics.',
        );
        // still save raw output
        const fallbackEntity = this.reportRepo.create({
          userId,
          windowDays,
          modelUsed: 'gpt-5-chat-latest',
          vitalsSummary,
          positiveSigns: [],
          predictedRisks: [],
          recommendations: [],
          meta: { rawModelOutput },
        });
        await this.reportRepo.save(fallbackEntity);
        throw new Error('Invalid JSON returned by model');
      }

      // 7) Lightweight schema sanity checks
      if (!this.isValidPredictionPayload(modelParsed)) {
        this.logger.warn(
          'Parsed payload failed quick validation — will persist raw and parsed but mark as suspect.',
        );
      }

      // 8) Persist
      const entity = this.reportRepo.create({
        userId,
        windowDays,
        modelUsed: 'gpt-5-chat-latest',
        vitalsSummary,
        positiveSigns: modelParsed.positive_signs ?? [],
        predictedRisks: modelParsed.predicted_risks ?? [],
        recommendations: modelParsed.recommendations ?? [],
        meta: {
          rawModelOutput,
          repaired,
          savedAt: new Date().toISOString(),
        },
      });

      const saved = await this.reportRepo.save(entity);
      this.logger.log(`Saved prediction report id=${saved.id} for user=${userId}`);

      return { success: true, reportId: saved.id, payload: modelParsed };
    } catch (err) {
      this.logger.error(
        `Error while generating prediction for user=${userId}: ${err?.message ?? err}`,
        err?.stack,
      );
      return { success: false, message: err?.message ?? 'Error generating prediction' };
    }
  }

  // ----------------------
  // Helper: Build compact prompt
  // ----------------------
  private buildPrompt({ userProfile, vitalsSummary }: { userProfile: any; vitalsSummary: any }) {
    // Keep prompt compact and include the vitalsSummary object directly.
    // Instruct model to return strictly valid JSON matching schema.
    const schemaHint = `
Return a single valid JSON object (no markdown, no commentary) with keys:
- disclaimer (string)
- generated_at_utc (ISO string)
- positive_signs (array of {headline, basis, evidence[]})
- predicted_risks (array of {condition, likelihood: "low|medium|high", basis, evidence[]})
- recommendations (array of strings)
- vitals_summary (object: we provided it)
- user_profile_brief (object)
`;
    return `${schemaHint}

USER_PROFILE: ${JSON.stringify(userProfile)}

VITALS_SUMMARY: ${JSON.stringify(vitalsSummary)}

IMPORTANT:
1) Return only JSON (no backticks).
2) Validate JSON: do not leave trailing commas or partial strings.
3) Keep arrays short (1-3 items) and concise.
4) If unsure, return minimal JSON with empty arrays rather than invalid JSON.
`;
  }

  // ----------------------
  // Helper: call model with robust parsing + repair
  // ----------------------
  private async callModelWithRepair(
    prompt: string,
    opts: { model: string; temperature: number; maxTokens: number },
  ) {
    // Primary attempt
    let rawText = '';
    let parsed: any = null;
    let repaired = false;

    try {
      const completion: OpenAICompletion = await this.openai.chat.completions.create({
        model: opts.model,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: 'You MUST return a single valid JSON object and not include extra text.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: opts.temperature,
        max_tokens: opts.maxTokens,
      });

      rawText = completion?.choices?.[0]?.message?.content?.trim();
      this.logger.log(`OpenAI returned ${rawText ? rawText.length : 0} characters`);

      parsed = this.permissiveParse(rawText);
      if (parsed) {
        return { parsed, raw: rawText, repaired: false };
      }

      // If parsing fails, attempt repair with the model (ask the model to fix its output).
      this.logger.warn('Primary parse failed - attempting auto-repair via model');
      const repairPrompt = `The previous response is invalid JSON. Fix it and return only valid JSON. Here is the invalid JSON:\n\n${rawText}`;
      const repairCompletion: OpenAICompletion = await this.openai.chat.completions.create({
        model: opts.model,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: 'Return only a corrected valid JSON object. Do not add commentary.',
          },
          { role: 'user', content: repairPrompt },
        ],
        temperature: 0.0,
        max_tokens: opts.maxTokens,
      });

      const repairRaw = repairCompletion?.choices?.[0]?.message?.content?.trim();
      this.logger.log(`Repair attempt returned ${repairRaw ? repairRaw.length : 0} characters`);
      const repairedParsed = this.permissiveParse(repairRaw);

      if (repairedParsed) {
        repaired = true;
        return { parsed: repairedParsed, raw: repairRaw, repaired: true };
      }

      // Final fallback: try a very compact minimal JSON ask (shorter)
      this.logger.warn('Repair failed - asking for compact minimal JSON fallback');
      const compactPrompt = `Return a very compact minimal JSON object with keys: positive_signs (array), predicted_risks (array), recommendations (array), vitals_summary (use provided keys), user_profile_brief. Keep arrays short.`;
      const fallbackCompletion: OpenAICompletion = await this.openai.chat.completions.create({
        model: opts.model,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'Return strictly valid compact JSON (no commentary).' },
          { role: 'user', content: compactPrompt },
        ],
        temperature: 0.0,
        max_tokens: 1200,
      });

      const fallbackRaw = fallbackCompletion?.choices?.[0]?.message?.content?.trim();
      const fallbackParsed = this.permissiveParse(fallbackRaw);
      if (fallbackParsed) {
        repaired = true;
        return { parsed: fallbackParsed, raw: fallbackRaw, repaired: true };
      }

      // All attempts failed: return null parsed + last raw
      return { parsed: null, raw: rawText || '', repaired: false };
    } catch (err) {
      this.logger.error('OpenAI call failed', err?.message ?? err);
      // Return whatever we have
      return { parsed: parsed ?? null, raw: rawText ?? '', repaired: repaired };
    }
  }

  // ----------------------
  // Helper: permissive parse with cleaning
  // ----------------------
  private permissiveParse(rawText: string | null) {
    if (!rawText) return null;

    // 1) Try direct JSON.parse first (fast)
    try {
      const direct = JSON.parse(rawText);
      return direct;
    } catch (e) {
      this.logger.log(
        `Direct JSON.parse failed, attempting extraction and sanitization ${JSON.stringify(e)}`,
      );
    }

    // 2) Extract the largest {...} substring
    const extracted = this.extractLargestJsonObject(rawText);
    if (!extracted) return null;

    // 3) Sanitize common mistakes: trailing commas, unquoted keys (very naive), fix smart quotes, remove control chars
    const cleaned = this.sanitizeJsonString(extracted);

    // 4) Final parse
    try {
      return JSON.parse(cleaned);
    } catch (err) {
      this.logger.warn(
        `Sanitized JSON still failed to parse; sample: ${JSON.stringify(err)}`,
        cleaned.substring(0, 300),
      );
      return null;
    }
  }

  // Extract largest {...} substring to increase chance of full object
  private extractLargestJsonObject(text: string) {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) return null;
    // If multiple curly blocks, take the largest balanced block by walking
    // We'll identify a balanced block by scanning and counting braces
    let best: { start: number; end: number; len: number } | null = null;
    for (let i = 0; i < text.length; i++) {
      if (text[i] !== '{') continue;
      let depth = 0;
      for (let j = i; j < text.length; j++) {
        if (text[j] === '{') depth++;
        else if (text[j] === '}') depth--;
        if (depth === 0) {
          const len = j - i + 1;
          if (!best || len > best.len) best = { start: i, end: j, len };
          break;
        }
      }
    }
    if (!best) return null;
    return text.substring(best.start, best.end + 1);
  }

  // Naive sanitizer that addresses most common model output issues
  private sanitizeJsonString(s: string) {
    let out = s;

    // Replace fancy quotes with straight quotes
    out = out.replace(/[\u2018\u2019\u201C\u201D]/g, '"');

    // Remove unicode control characters
    out = out.replace(/[\u0000-\u001f]/g, (c) => (c === '\n' || c === '\t' ? c : ''));

    // Remove trailing commas before } or ]
    out = out.replace(/,\s*([}\]])/g, '$1');

    // Ensure property names are quoted (very naive): replace keys like key: with "key":
    out = out.replace(/([{,]\s*)([A-Za-z0-9_@#\-\s]+)\s*:/g, (_, pre, key) => {
      // if already quoted, skip
      if (/^["']/.test(key.trim())) return `${pre}${key}:`;
      // otherwise quote
      return `${pre}"${key.trim()}":`;
    });

    return out;
  }

  // ----------------------
  // Quick validation (no external validator). Returns true if payload roughly matches expectations
  // ----------------------
  private isValidPredictionPayload(payload: any): boolean {
    if (!payload || typeof payload !== 'object') return false;
    if (!payload.vitals_summary || typeof payload.vitals_summary !== 'object') return false;
    if (!Array.isArray(payload.positive_signs)) return false;
    if (!Array.isArray(payload.predicted_risks)) return false;
    if (!Array.isArray(payload.recommendations)) return false;
    return true;
  }

  // ----------------------
  // Utility: expose simple listing
  // ----------------------
  async getReportsForUser(userId: string, limit = 20) {
    return this.reportRepo.find({ where: { userId }, order: { createdAt: 'DESC' }, take: limit });
  }
}
