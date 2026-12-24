import { Type } from '@google/genai';
import { z } from 'zod';

export const RISK_VERDICTS = [
  'Safe to Sign',
  'Review Carefully',
  'High Risk — Negotiate First',
];

export const SEVERITY_LEVELS = ['High', 'Medium', 'Low'];

export const keyFactSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  source_quote: z.string(),
  quote_verified: z.boolean().optional(),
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
});

export const citationItemSchema = z.object({
  index: z.number().int().positive(),
  quote: z.string().min(1),
  referenced_by: z.array(z.string()).min(1),
  verified: z.boolean(),
});

export const analysisResponseSchema = z.object({
  document_type: z.string().min(1),
  overall_risk_score: z.number().int().min(0).max(100),
  risk_verdict: z.enum(['Safe to Sign', 'Review Carefully', 'High Risk — Negotiate First']),
  executive_summary: z.array(z.string().min(1)).length(4),
  key_facts: z.array(keyFactSchema).min(1),
  red_flags: z.array(redFlagSchema),
  missing_protections: z.array(z.string().min(1)),
  citations: z.array(z.union([citationItemSchema, z.string()])),
});

export const GEMINI_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    document_type: {
      type: Type.STRING,
      description: 'Detected type of contract (e.g., Employment Offer Letter, Freelance Agreement, Residential Rental Agreement).',
    },
    overall_risk_score: {
      type: Type.INTEGER,
      description: 'Integer from 0 (very safe) to 100 (very high risk for the signer).',
    },
    risk_verdict: {
      type: Type.STRING,
      enum: RISK_VERDICTS,
      description: 'Overall verdict: "Safe to Sign", "Review Carefully", or "High Risk — Negotiate First".',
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
            description: 'Fact category such as Parties, Role or Scope, Duration, Compensation or Rent, Notice Period, Termination Rules, Bond or Penalty, IP or Confidentiality.',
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
      description: 'Structured facts covering parties, role or scope, duration, compensation or rent, notice period, termination rules, bond or penalty, and IP or confidentiality.',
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
            description: 'Risk category such as Service Bond, Non-Compete, IP Assignment, Termination, Deposit, Overtime, Liability.',
          },
          verbatim_quote: {
            type: Type.STRING,
            description: 'Exact verbatim excerpt copied directly from the contract text without paraphrasing.',
          },
          plain_english_risk: {
            type: Type.STRING,
            description: 'Clear plain-English explanation of what this clause means for the signer in practice.',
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
      description: 'Potentially relevant protections that appear to be absent from the contract, phrased cautiously without claiming they are legally mandatory.',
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
    'citations',
  ],
};
