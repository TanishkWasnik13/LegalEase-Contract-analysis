// Mock data for development — will be replaced with real API calls

export const mockUser = {
  id: '1',
  name: 'Tanishk Wasnik',
  email: 'tanishk@example.com',
  avatar: null,
  initials: 'TW',
};

export const mockContracts = [
  {
    id: '1',
    fileName: 'SaaS_Service_Agreement_2024.pdf',
    uploadedAt: '2024-03-15T10:30:00Z',
    status: 'analyzed',
    riskScore: 72,
    riskLevel: 'high',
    clauseCount: 24,
    fileSize: '2.4 MB',
    type: 'Service Agreement',
  },
  {
    id: '2',
    fileName: 'NDA_Mutual_Agreement.pdf',
    uploadedAt: '2024-03-14T14:15:00Z',
    status: 'analyzed',
    riskScore: 35,
    riskLevel: 'low',
    clauseCount: 12,
    fileSize: '1.1 MB',
    type: 'NDA',
  },
  {
    id: '3',
    fileName: 'Employment_Contract_Template.docx',
    uploadedAt: '2024-03-12T09:00:00Z',
    status: 'analyzed',
    riskScore: 58,
    riskLevel: 'medium',
    clauseCount: 18,
    fileSize: '856 KB',
    type: 'Employment',
  },
  {
    id: '4',
    fileName: 'Vendor_Partnership_Agreement.pdf',
    uploadedAt: '2024-03-10T16:45:00Z',
    status: 'analyzed',
    riskScore: 81,
    riskLevel: 'high',
    clauseCount: 32,
    fileSize: '3.2 MB',
    type: 'Partnership',
  },
  {
    id: '5',
    fileName: 'Freelance_Consulting_Contract.pdf',
    uploadedAt: '2024-03-08T11:20:00Z',
    status: 'analyzed',
    riskScore: 44,
    riskLevel: 'medium',
    clauseCount: 15,
    fileSize: '1.5 MB',
    type: 'Consulting',
  },
];

export const mockAnalysis = {
  id: '1',
  contractId: '1',
  riskScore: 72,
  riskCategories: {
    financial: 78,
    legal: 68,
    flexibility: 70,
  },
  clauses: [
    {
      id: 'c1',
      type: 'Payment',
      riskLevel: 'high',
      originalText: 'Payment is due within 15 days of invoice date. Late payments shall incur a penalty of 18% per annum compounded monthly, with all collection costs, including attorney fees, borne by the defaulting party.',
      explanations: {
        beginner: 'You must pay within 15 days. If you\'re late, you\'ll be charged 18% interest per year, and you\'ll also have to pay for any lawyers they hire to collect the money.',
        intermediate: 'This clause imposes a strict 15-day payment window with an 18% annual compounding penalty for late payments. The defaulting party bears all collection costs, creating significant financial exposure for delayed payments.',
        expert: 'Net-15 payment terms with 18% p.a. compounding penalty and full indemnification of collection costs including legal fees. The compounding structure and broad indemnity create asymmetric risk exposure typical of aggressive creditor-favorable terms.',
      },
      riskReason: 'The 18% compound interest rate is significantly above market standard (typically 1-1.5% per month simple interest). Combined with full attorney fee indemnification, this creates excessive financial exposure.',
    },
    {
      id: 'c2',
      type: 'Termination',
      riskLevel: 'high',
      originalText: 'This agreement may be terminated by the Provider with 30 days written notice for any reason. The Client may terminate only for material breach, after providing 90 days written notice and a 60-day cure period.',
      explanations: {
        beginner: 'They can cancel the contract anytime with just 30 days notice. But if you want to cancel, you can only do it if they seriously break the agreement, and you have to wait 90 days plus give them 60 more days to fix it.',
        intermediate: 'Highly asymmetric termination rights: Provider has unrestricted 30-day termination, while Client requires material breach, 90-day notice, and 60-day cure period. This creates a significant power imbalance.',
        expert: 'Unilateral termination convenience clause for Provider (30-day notice) versus restricted Client termination requiring material breach threshold with extended 90+60 day remediation timeline. Classic adhesion contract pattern with severe lock-in implications.',
      },
      riskReason: 'Extreme asymmetry in termination rights. The provider can exit freely while the client is locked in with a 150-day total exit timeline, creating significant operational risk.',
    },
    {
      id: 'c3',
      type: 'Liability',
      riskLevel: 'medium',
      originalText: 'The Provider\'s total liability under this agreement shall not exceed the fees paid in the three (3) months preceding the claim. Consequential, incidental, and indirect damages are expressly excluded.',
      explanations: {
        beginner: 'If something goes wrong, the most they\'ll pay you is what you paid them in the last 3 months. They won\'t pay for any side effects or extra problems caused by the issue.',
        intermediate: 'Liability is capped at 3 months of fees with broad consequential damage exclusions. While liability caps are standard, the 3-month window is relatively short and may not adequately cover significant losses.',
        expert: 'Liability limitation to 3-month trailing fee aggregate with blanket consequential/incidental/indirect damage carve-outs. Sub-standard cap period (industry norm: 12 months) with potentially underinclusive damage recovery framework.',
      },
      riskReason: 'The 3-month liability cap is below industry standard (typically 12 months). If a significant issue occurs after a period of low usage, recovery could be minimal.',
    },
    {
      id: 'c4',
      type: 'Renewal',
      riskLevel: 'high',
      originalText: 'This agreement shall automatically renew for successive one-year terms unless either party provides written notice of non-renewal at least 90 days prior to the end of the then-current term. Pricing may increase up to 15% upon renewal without prior notice.',
      explanations: {
        beginner: 'The contract automatically renews for another year unless you tell them 90 days before it ends. Also, they can raise prices by up to 15% each year without telling you ahead of time.',
        intermediate: 'Auto-renewal with 90-day opt-out window and up to 15% price escalation without notice. The combination of a long notification period and unilateral price increases creates a renewal trap.',
        expert: 'Evergreen renewal clause with 90-day advance non-renewal notice requirement and unilateral 15% price escalation authority. The asymmetric pricing power combined with the extended notification window creates a compounding cost trap.',
      },
      riskReason: 'Auto-renewal with 15% price escalation without notice is a hidden trap. Over time, costs compound significantly and the 90-day notice window makes it easy to miss the opt-out deadline.',
    },
    {
      id: 'c5',
      type: 'Confidentiality',
      riskLevel: 'low',
      originalText: 'Both parties agree to maintain the confidentiality of all proprietary information shared during the term of this agreement. Confidentiality obligations shall survive for a period of three (3) years after termination.',
      explanations: {
        beginner: 'Both sides agree to keep each other\'s private information secret during the contract and for 3 years after it ends.',
        intermediate: 'Mutual confidentiality with a standard 3-year post-termination survival period. This is a balanced and industry-standard provision.',
        expert: 'Bilateral confidentiality undertaking with 3-year post-termination survival. Standard market provision with symmetric obligations. Survival period is within acceptable range for most commercial agreements.',
      },
      riskReason: null,
    },
    {
      id: 'c6',
      type: 'Liability',
      riskLevel: 'low',
      originalText: 'Each party shall indemnify, defend, and hold harmless the other party from any claims arising from breach of this agreement, negligence, or violation of applicable law.',
      explanations: {
        beginner: 'If either side breaks the agreement, is careless, or breaks the law, they have to protect the other side from any legal claims and cover the costs.',
        intermediate: 'Mutual indemnification for breach, negligence, and legal violations. A balanced provision providing symmetric protection to both parties.',
        expert: 'Reciprocal indemnification with trilateral trigger scope (breach, negligence, statutory violation). Well-balanced risk allocation with appropriate symmetric protections.',
      },
      riskReason: null,
    },
  ],
  traps: [
    {
      id: 't1',
      type: 'Auto-Renewal Trap',
      severity: 'high',
      description: 'The contract automatically renews every year with a 90-day opt-out window. Combined with up to 15% price increases without notice, this creates a compounding cost trap that can be difficult to escape.',
      clauseRef: 'Clause 4 - Renewal',
      recommendation: 'Negotiate for 30-day opt-out window and cap price increases at CPI or 5%, whichever is lower, with 60-day advance notice of any price changes.',
    },
    {
      id: 't2',
      type: 'Cancellation Penalty',
      severity: 'high',
      description: 'The client can only terminate for material breach with a 150-day total exit timeline (90-day notice + 60-day cure), while the provider can terminate at will with only 30 days notice.',
      clauseRef: 'Clause 2 - Termination',
      recommendation: 'Request mutual termination for convenience with equal notice periods (30 or 60 days).',
    },
    {
      id: 't3',
      type: 'Excessive Late Fees',
      severity: 'medium',
      description: 'Late payment penalties of 18% per annum compounded monthly, plus full collection costs. This is well above market rates and can escalate quickly.',
      clauseRef: 'Clause 1 - Payment',
      recommendation: 'Negotiate to 1% per month simple interest with a cap on total penalties.',
    },
  ],
  gaps: [
    {
      id: 'g1',
      title: 'No Data Protection Clause',
      description: 'The contract lacks provisions for data protection, privacy, and GDPR/CCPA compliance. This is a significant omission for any agreement involving data handling.',
      recommendation: 'Add a comprehensive data processing agreement (DPA) covering data handling, security measures, breach notification, and regulatory compliance.',
    },
    {
      id: 'g2',
      title: 'No Force Majeure Clause',
      description: 'There is no force majeure provision addressing unforeseeable circumstances that may prevent performance. Both parties are at risk if external events disrupt the agreement.',
      recommendation: 'Include a mutual force majeure clause with specific qualifying events and a mechanism for suspension or termination after a defined period.',
    },
    {
      id: 'g3',
      title: 'No Dispute Resolution Mechanism',
      description: 'The contract does not specify a process for resolving disputes. Without this, disagreements may directly escalate to costly litigation.',
      recommendation: 'Add a tiered dispute resolution clause: negotiation → mediation → binding arbitration, with specified jurisdiction and governing law.',
    },
    {
      id: 'g4',
      title: 'No SLA / Performance Standards',
      description: 'No service level agreements or performance metrics are defined. This makes it difficult to establish material breach for service quality issues.',
      recommendation: 'Define specific performance metrics, uptime commitments, response times, and remedies for SLA violations.',
    },
  ],
};

export const mockComparisonResult = {
  contractA: {
    name: 'Vendor_Agreement_A.pdf',
    riskScore: 72,
    categories: { financial: 78, legal: 68, flexibility: 70 },
  },
  contractB: {
    name: 'Vendor_Agreement_B.pdf',
    riskScore: 45,
    categories: { financial: 42, legal: 50, flexibility: 44 },
  },
  saferContract: 'B',
  clauseComparisons: [
    {
      type: 'Payment',
      clauseA: 'Net-15 payment with 18% compound interest penalty and full collection cost indemnification.',
      clauseB: 'Net-30 payment with 1.5% monthly simple interest. Collection costs shared equally.',
      saferSide: 'B',
    },
    {
      type: 'Termination',
      clauseA: 'Provider: 30-day convenience termination. Client: material breach only with 150-day exit timeline.',
      clauseB: 'Either party may terminate with 60-day written notice for any reason.',
      saferSide: 'B',
    },
    {
      type: 'Liability',
      clauseA: 'Liability capped at 3 months of fees. Consequential damages excluded.',
      clauseB: 'Liability capped at 12 months of fees. Direct damages and proven consequential damages included.',
      saferSide: 'B',
    },
    {
      type: 'Renewal',
      clauseA: 'Auto-renewal with 90-day opt-out and up to 15% unnotified price increase.',
      clauseB: 'Manual renewal required. Pricing fixed for term with CPI adjustments.',
      saferSide: 'B',
    },
  ],
};

export const mockChatMessages = [
  {
    id: 'm1',
    role: 'ai',
    content: 'Hello! I\'ve analyzed the SaaS Service Agreement. I can answer questions about any clause, risk, or aspect of this contract. What would you like to know?',
    timestamp: '10:30 AM',
    sources: [],
  },
];

export const mockDashboardStats = {
  totalContracts: 12,
  avgRiskScore: 58,
  highRiskClauses: 8,
  contractsThisMonth: 3,
};

export const mockActivities = [
  {
    id: 'a1',
    text: 'Analyzed <strong>SaaS_Service_Agreement_2024.pdf</strong>',
    time: '2 hours ago',
    color: 'hsl(var(--primary-500))',
  },
  {
    id: 'a2',
    text: 'Flagged 4 high-risk clauses in <strong>Vendor_Partnership_Agreement.pdf</strong>',
    time: '5 hours ago',
    color: 'hsl(var(--risk-high))',
  },
  {
    id: 'a3',
    text: 'Compared <strong>2 contracts</strong> in Comparison Engine',
    time: '1 day ago',
    color: 'hsl(var(--accent-500))',
  },
  {
    id: 'a4',
    text: 'Uploaded <strong>Employment_Contract_Template.docx</strong>',
    time: '3 days ago',
    color: 'hsl(var(--success))',
  },
];

export const suggestedQuestions = [
  'What are the payment terms?',
  'Can I terminate this contract early?',
  'What are the biggest risks?',
  'Are there any hidden traps?',
  'What protections am I missing?',
  'Explain the liability clause simply',
];
