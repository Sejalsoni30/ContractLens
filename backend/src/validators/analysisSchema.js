import { Type } from '@google/genai';
import { z } from 'zod';

export const RISK_VERDICTS = [
  'Safe to Sign',
  'Review Carefully',
  'High Risk — Negotiate First',
];

export const SEVERITY_LEVELS = ['High', 'Medium', 'Low'];

export const quotePositionSchema = z
  .object({
    start: z.number().int().nonnegative(),
    end: z.number().int().positive(),
  })
  .nullable()
  .optional();

export const keyFactSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  source_quote: z.string(),
  quote_verified: z.boolean().optional(),
  verification_status: z.enum(['Verified', 'Unverified']).optional(),
  quote_position: quotePositionSchema,
});

export const redFlagSchema = z.object({
  id: z.string().min(1),
  clause_title: z.string().min(1),
  severity: z.enum(['High', 'Medium', 'Low']),
  category: z.string().min(1),
  verbatim_quote: z.string(),
  plain_english_risk: z.string().min(1),
  negotiation_question: z.string().min(1),
  safer_rewrite: z.string().min(1),
  quote_verified: z.boolean().optional(),
  verification_status: z.enum(['Verified', 'Unverified']).optional(),
  quote_position: quotePositionSchema,
});

export const citationItemSchema = z.object({
  index: z.number().int().positive(),
  quote: z.string().min(1),
  referenced_by: z.array(z.string()).min(1),
  verified: z.boolean(),
  start_index: z.number().int().nonnegative().optional(),
  end_index: z.number().int().positive().optional(),
});

export const exitTermsSchema = z
  .object({
    commencement_or_term: z.object({
      stated: z.boolean(),
      start_date_iso: z.string().nullable().optional(),
      duration_months: z.number().nullable().optional(),
      lock_in_months: z.number().nullable().optional(),
      summary: z.string(),
      source_quote: z.string(),
      quote_verified: z.boolean().optional(),
      verification_status: z.enum(['Verified', 'Unverified']).optional(),
      quote_position: quotePositionSchema,
    }),
    notice_period: z.object({
      stated: z.boolean(),
      employee_notice_days: z.number().nullable().optional(),
      employer_notice_days: z.number().nullable().optional(),
      buyout_note: z.string(),
      summary: z.string(),
      source_quote: z.string(),
      quote_verified: z.boolean().optional(),
      verification_status: z.enum(['Verified', 'Unverified']).optional(),
      quote_position: quotePositionSchema,
    }),
    service_bond: z.object({
      stated: z.boolean(),
      duration_months: z.number().nullable().optional(),
      amount_display: z.string(),
      numeric_amount: z.number().nullable().optional(),
      currency: z.string().nullable().optional(),
      summary: z.string(),
      source_quote: z.string(),
      quote_verified: z.boolean().optional(),
      verification_status: z.enum(['Verified', 'Unverified']).optional(),
      quote_position: quotePositionSchema,
    }),
    security_deposit: z.object({
      stated: z.boolean(),
      amount_display: z.string(),
      numeric_amount: z.number().nullable().optional(),
      currency: z.string().nullable().optional(),
      forfeiture_or_deduction_rule: z.string(),
      source_quote: z.string(),
      quote_verified: z.boolean().optional(),
      verification_status: z.enum(['Verified', 'Unverified']).optional(),
      quote_position: quotePositionSchema,
    }),
  })
  .optional();

export const hindiExplanationsSchema = z
  .object({
    executive_summary: z.array(z.string().min(1)).length(4),
    red_flags: z.array(
      z.object({
        id: z.string().min(1),
        plain_hindi_risk: z.string().min(1),
        hindi_negotiation_question: z.string().min(1),
      })
    ),
  })
  .optional();

export const scoreBreakdownSchema = z
  .object({
    methodology: z.string(),
    severity_weights: z.record(z.number()),
    category_weights: z.array(z.object({ label: z.string(), weight: z.number() })),
    flags_subtotal: z.number(),
    missing_protections_count: z.number().int().nonnegative(),
    missing_protections_points: z.number().nonnegative(),
    raw_total: z.number().nonnegative(),
    final_score: z.number().int().min(0).max(100),
    capped_at: z.number().int(),
    items: z.array(
      z.object({
        flag_id: z.string(),
        clause_title: z.string(),
        severity: z.enum(['High', 'Medium', 'Low']),
        raw_category: z.string(),
        matched_category: z.string(),
        base_points: z.number(),
        category_weight: z.number(),
        points: z.number(),
        verification_status: z.string().optional(),
      })
    ),
  })
  .optional();

export const analysisResponseSchema = z.object({
  document_type: z.string().min(1),
  overall_risk_score: z.number().int().min(0).max(100),
  risk_verdict: z.enum(['Safe to Sign', 'Review Carefully', 'High Risk — Negotiate First']),
  executive_summary: z.array(z.string().min(1)).length(4),
  key_facts: z.array(keyFactSchema).min(1),
  red_flags: z.array(redFlagSchema),
  missing_protections: z.array(z.string().min(1)),
  citations: z.array(z.union([citationItemSchema, z.string()])),
  exit_terms: exitTermsSchema,
  hindi_explanations: hindiExplanationsSchema,
  score_breakdown: scoreBreakdownSchema,
});

export const GEMINI_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    document_type: {
      type: Type.STRING,
      description:
        'Detected type of contract (e.g., Employment Offer Letter, Freelance Agreement, Residential Rental Agreement).',
    },
    overall_risk_score: {
      type: Type.INTEGER,
      description: 'Preliminary integer estimate from 0 to 100 (final weighted score is calculated in backend code).',
    },
    risk_verdict: {
      type: Type.STRING,
      enum: RISK_VERDICTS,
      description: 'Preliminary verdict: "Safe to Sign", "Review Carefully", or "High Risk — Negotiate First".',
    },
    executive_summary: {
      type: Type.ARRAY,
      minItems: 4,
      maxItems: 4,
      items: { type: Type.STRING },
      description: 'Exactly four concise plain-English bullet points summarizing the contract and biggest risks.',
    },
    key_facts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: {
            type: Type.STRING,
            description:
              'Fact category such as Parties, Role or Scope, Duration, Compensation or Rent, Notice Period, Termination Rules, Bond or Penalty, IP or Confidentiality.',
          },
          value: {
            type: Type.STRING,
            description: 'Plain-English value stated in the contract, or "Not stated in contract" if absent.',
          },
          source_quote: {
            type: Type.STRING,
            description: 'Exact verbatim substring copied from the contract supporting this fact, or empty string "" if absent.',
          },
        },
        required: ['label', 'value', 'source_quote'],
      },
    },
    red_flags: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: 'Short unique ID such as RF-1, RF-2.' },
          clause_title: { type: Type.STRING, description: 'Short descriptive title of the risky clause.' },
          severity: {
            type: Type.STRING,
            enum: SEVERITY_LEVELS,
            description: 'Severity level: High, Medium, or Low.',
          },
          category: {
            type: Type.STRING,
            description:
              'Risk category such as Service Bond, Non-Compete, IP Assignment, Termination, Deposit, Overtime, Liability.',
          },
          verbatim_quote: {
            type: Type.STRING,
            description: 'Exact verbatim excerpt copied directly from the contract text without paraphrasing.',
          },
          plain_english_risk: {
            type: Type.STRING,
            description:
              'Clear plain-English explanation of what this clause means for the signer. Never claim a clause is definitely legal or illegal; recommend consulting a lawyer.',
          },
          negotiation_question: {
            type: Type.STRING,
            description: 'Polite, practical question the signer can ask the counterparty.',
          },
          safer_rewrite: {
            type: Type.STRING,
            description: 'Balanced counter-clause draft that protects both parties fairly.',
          },
        },
        required: [
          'id',
          'clause_title',
          'severity',
          'category',
          'verbatim_quote',
          'plain_english_risk',
          'negotiation_question',
          'safer_rewrite',
        ],
      },
    },
    missing_protections: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Potentially relevant protections that appear to be absent from the contract, phrased cautiously without claiming they are legally mandatory.',
    },
    exit_terms: {
      type: Type.OBJECT,
      description: 'Strictly stated terms related to leaving/terminating early; set stated=false and source_quote="" if absent.',
      properties: {
        commencement_or_term: {
          type: Type.OBJECT,
          properties: {
            stated: { type: Type.BOOLEAN },
            start_date_iso: { type: Type.STRING, nullable: true },
            duration_months: { type: Type.NUMBER, nullable: true },
            lock_in_months: { type: Type.NUMBER, nullable: true },
            summary: { type: Type.STRING },
            source_quote: { type: Type.STRING },
          },
          required: ['stated', 'summary', 'source_quote'],
        },
        notice_period: {
          type: Type.OBJECT,
          properties: {
            stated: { type: Type.BOOLEAN },
            employee_notice_days: { type: Type.NUMBER, nullable: true },
            employer_notice_days: { type: Type.NUMBER, nullable: true },
            buyout_note: { type: Type.STRING },
            summary: { type: Type.STRING },
            source_quote: { type: Type.STRING },
          },
          required: ['stated', 'buyout_note', 'summary', 'source_quote'],
        },
        service_bond: {
          type: Type.OBJECT,
          properties: {
            stated: { type: Type.BOOLEAN },
            duration_months: { type: Type.NUMBER, nullable: true },
            amount_display: { type: Type.STRING },
            numeric_amount: { type: Type.NUMBER, nullable: true },
            currency: { type: Type.STRING, nullable: true },
            summary: { type: Type.STRING },
            source_quote: { type: Type.STRING },
          },
          required: ['stated', 'amount_display', 'summary', 'source_quote'],
        },
        security_deposit: {
          type: Type.OBJECT,
          properties: {
            stated: { type: Type.BOOLEAN },
            amount_display: { type: Type.STRING },
            numeric_amount: { type: Type.NUMBER, nullable: true },
            currency: { type: Type.STRING, nullable: true },
            forfeiture_or_deduction_rule: { type: Type.STRING },
            source_quote: { type: Type.STRING },
          },
          required: ['stated', 'amount_display', 'forfeiture_or_deduction_rule', 'source_quote'],
        },
      },
      required: ['commencement_or_term', 'notice_period', 'service_bond', 'security_deposit'],
    },
    citations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'List of exact verbatim excerpts referenced anywhere in the analysis.',
    },
  },
  required: [
    'document_type',
    'overall_risk_score',
    'risk_verdict',
    'executive_summary',
    'key_facts',
    'red_flags',
    'missing_protections',
    'exit_terms',
    'citations',
  ],
};

export const HINDI_TRANSLATION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    executive_summary: {
      type: Type.ARRAY,
      minItems: 4,
      maxItems: 4,
      items: { type: Type.STRING },
      description: 'Exact 4-bullet executive summary translated into clear plain Hindi (Devanagari script).',
    },
    red_flags: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: 'Exact matching red flag id (e.g., RF-1).' },
          plain_hindi_risk: {
            type: Type.STRING,
            description: 'Plain Hindi (Devanagari) explanation of the risk, never claiming definite legality/illegality.',
          },
          hindi_negotiation_question: {
            type: Type.STRING,
            description: 'Polite, practical negotiation question in plain Hindi (Devanagari).',
          },
        },
        required: ['id', 'plain_hindi_risk', 'hindi_negotiation_question'],
      },
    },
  },
  required: ['executive_summary', 'red_flags'],
};
