export const LABELLED_BENCHMARK = [
  {
    sampleId: 'fresher-swe-offer',
    title: 'Fresher Software Engineer Offer Letter',
    expectedRiskyClauses: [
      {
        id: 'SWE-RELOCATION',
        label: 'Unilateral Transfer & Role Revision',
        keywords: ['transfer', 'relocate', '48 hours', 'revis'],
        anchorSubstring: 'transfer or relocate the Employee to any office',
      },
      {
        id: 'SWE-COMP-OVERTIME',
        label: 'Compensation Reduction & Unpaid Overtime',
        keywords: ['overtime', 'clawback', 'variable', 'weekend', 'without any overtime'],
        anchorSubstring: 'without any overtime pay, compensatory leave, or extra remuneration',
      },
      {
        id: 'SWE-BOND',
        label: '24-Month Service Bond & INR 2,50,000 Penalty',
        keywords: ['bond', '2,50,000', 'lock-in', 'liquidated damages'],
        anchorSubstring: 'minimum lock-in period of twenty-four (24) months',
      },
      {
        id: 'SWE-NOTICE-ASYMMETRY',
        label: 'Asymmetric 90-Day vs 15-Day Notice & Termination',
        keywords: ['ninety (90)', '90', 'fifteen (15)', '15', 'buyout', 'notice'],
        anchorSubstring: 'provide ninety (90) calendar days of prior written notice to resign',
      },
      {
        id: 'SWE-IP',
        label: 'All-Hours & Personal-Device IP Assignment',
        keywords: ['personal time', 'personal devices', 'intellectual property', 'moral rights'],
        anchorSubstring: 'personal time, using Company equipment or the Employee\'s personal devices',
      },
      {
        id: 'SWE-NON-COMPETE',
        label: '18-Month Pan-India Non-Compete & 24-Month Non-Solicitation',
        keywords: ['non-compete', 'eighteen (18)', '18', 'anywhere in india', 'solicit'],
        anchorSubstring: 'for a period of eighteen (18) months following termination',
      },
      {
        id: 'SWE-ARBITRATION',
        label: 'Employer-Appointed Arbitrator & Employee Cost Shifting',
        keywords: ['arbitrator', 'managing director', 'arbitration fees', 'confidentiality'],
        anchorSubstring: 'sole arbitrator appointed exclusively by the Managing Director',
      },
    ],
  },
  {
    sampleId: 'freelance-web-dev',
    title: 'Freelance Web Development Agreement',
    expectedRiskyClauses: [
      {
        id: 'FL-REVISIONS',
        label: 'Unlimited Revisions Until Subjective Satisfaction',
        keywords: ['unlimited revision', 'subjective satisfaction', 'no additional charge'],
        anchorSubstring: 'perform unlimited revisions, redesigns, and feature adjustments',
      },
      {
        id: 'FL-PAYMENT',
        label: 'Net-60 Conditional Payment & Indefinite Withholding',
        keywords: ['net-60', 'sixty (60)', 'withhold', 'no deposit', 'late-payment'],
        anchorSubstring: 'payable within sixty (60) days ("Net-60") after Client confirms unconditional satisfaction',
      },
      {
        id: 'FL-IP',
        label: 'Broad Work-Made-For-Hire & Background Tools IP Transfer',
        keywords: ['work made for hire', 'pre-existing', 'boilerplate', 'reusable', 'portfolio'],
        anchorSubstring: 'including any pre-existing tools or open-source snippets adapted by Contractor',
      },
      {
        id: 'FL-TERMINATION',
        label: '3-Day Convenience Termination Without Kill Fee or WIP Pay',
        keywords: ['kill fee', 'three (3) days', 'partially completed', 'termination'],
        anchorSubstring: 'without any kill fee, cancellation fee, or obligation to pay for partially completed milestones',
      },
      {
        id: 'FL-INDEMNITY',
        label: 'Uncapped Indemnity vs USD 250 Client Liability Cap',
        keywords: ['indemnify', 'without any financial cap', '250', 'consequential'],
        anchorSubstring: 'without any financial cap on Contractor\'s liability',
      },
      {
        id: 'FL-NON-COMPETE',
        label: '12-Month Global E-Commerce Non-Compete',
        keywords: ['twelve (12)', '12', 'globally', 'non-compete', 'exclusivity'],
        anchorSubstring: 'not to design, build, or consult on any e-commerce, retail, or consumer storefront software',
      },
      {
        id: 'FL-GOVERNING-LAW',
        label: 'Unilateral Governing Law & Fee Recovery Waiver',
        keywords: ['governing law', 'selected exclusively', 'attorneys\' fees'],
        anchorSubstring: 'governed by the laws of the jurisdiction selected exclusively by Client',
      },
    ],
  },
  {
    sampleId: 'residential-rental',
    title: 'Residential Rental Agreement',
    expectedRiskyClauses: [
      {
        id: 'RENT-LOCKIN-RENEWAL',
        label: 'One-Sided 11-Month Lock-In & Auto-Renewal With 60-Day Postal Notice',
        keywords: ['lock-in', 'automatically renews', 'sixty (60) days', '10%'],
        anchorSubstring: 'strict lock-in period binding solely on the Tenant',
      },
      {
        id: 'RENT-PENALTY-UTILITY',
        label: '10% Escalation, INR 1,000/Day Penalty & Utility Disconnection',
        keywords: ['1,000 per day', 'disconnect water', 'door locks', 'escalation'],
        anchorSubstring: 'entitles the Landlord to disconnect water and electricity or change the door locks',
      },
      {
        id: 'RENT-DEPOSIT',
        label: '6-Month Deposit With Discretionary Wear-and-Tear Deductions & No Refund Deadline',
        keywords: ['1,92,000', 'security deposit', 'wear and tear', 'no binding deadline', 'repainting'],
        anchorSubstring: 'at the Landlord\'s sole and unchallengeable discretion',
      },
      {
        id: 'RENT-ENTRY-EVICTION',
        label: '15-Day Landlord Eviction vs Lock-In & Unannounced Entry',
        keywords: ['fifteen (15) days', 'without prior notice', 'enter and inspect'],
        anchorSubstring: 'enter and inspect the Premises at any hour of the day or night without prior notice',
      },
      {
        id: 'RENT-REPAIRS-GUESTS',
        label: 'Tenant Structural Repair Liability & Guest Fee Restriction',
        keywords: ['structural repairs', 'plumbing', 'overnight guests', '1,500 per night'],
        anchorSubstring: 'bear the full cost of all maintenance and repairs, including major structural repairs',
      },
    ],
  },
];
