import type {
  BriefAnalysisResult,
  ClientQuestion,
  ConfirmedItem,
  DeliverableItem,
  ExampleRequest,
  MissingItem,
  ProjectBrief,
  UnclearItem,
  VagueTerm,
} from '../types/brief';

export const EXAMPLE_REQUESTS: ExampleRequest[] = [
  {
    id: 'saas-marketing',
    label: 'SaaS Marketing Website',
    context: 'Email from startup founder',
    text: `Hi! We need a modern, clean website for our B2B accounting software called LedgerPulse. It should look super user-friendly and trustworthy, with a homepage, pricing page, and a contact form that sends leads to our sales email. Maybe a blog section too if it's easy. We want to launch quickly—ideally ASAP because our product demo day is coming up. Let us know what you need from us!`,
  },
  {
    id: 'booking-app',
    label: 'Salon Booking Web App',
    context: 'Slack/WhatsApp message from small business owner',
    text: `Hey, looking for someone to build a simple booking system for our hair salon (3 stylists). Customers should be able to pick a service, choose a stylist, and book an appointment online with email confirmation. Needs to work nicely on phones and look stylish. We already have our logo and service prices in a PDF. Budget is around $2,500 and we'd love it ready by the end of next month.`,
  },
  {
    id: 'ecommerce-redesign',
    label: 'Storefront Redesign',
    context: 'Upwork / Freelance inquiry',
    text: `We have an existing Shopify store selling handmade ceramic mugs and bowls, and we want a fresh redesign so it converts better. Currently the navigation feels clunky and checkout is confusing. We need better product filtering, faster load speed, and a newsletter signup popup. We'll provide all product photos. Looking for someone reliable who can start soon.`,
  },
];

interface VaguePattern {
  pattern: RegExp;
  label: string;
  reason: string;
}

const VAGUE_PATTERNS: VaguePattern[] = [
  {
    pattern: /\b(modern|fresh|stylish|sleek|clean|nice|pretty|professional)\b/gi,
    label: 'Subjective visual aesthetic',
    reason: 'Visual taste varies widely. Needs reference sites, brand guidelines, or moodboards.',
  },
  {
    pattern: /\b(user[- ]friendly|intuitive|easy to use|simple|clunky|confusing)\b/gi,
    label: 'Subjective usability phrasing',
    reason: 'Lacks concrete UX benchmarks, user flows, or accessibility requirements.',
  },
  {
    pattern: /\b(quickly|asap|soon|fast|coming up|right away|urgent)\b/gi,
    label: 'Unbounded timeline phrasing',
    reason: 'No specific calendar date, milestone schedule, or launch deadline is provided.',
  },
  {
    pattern: /\b(maybe|if it'?s easy|something like|probably|etc\.?|and more)\b/gi,
    label: 'Conditional or open-ended scope',
    reason: 'Unclear whether this item is required in v1 or optional out-of-scope.',
  },
  {
    pattern: /\b(converts better|better|improve|faster load speed|nicely)\b/gi,
    label: 'Unmeasured performance goal',
    reason: 'Needs measurable target metrics (e.g., Core Web Vitals, conversion baseline).',
  },
];

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function analyzeLocally(requestText: string): BriefAnalysisResult {
  const text = requestText.trim();
  const sentences = splitSentences(text);

  const confirmed: ConfirmedItem[] = [];
  const unclear: UnclearItem[] = [];
  const vagueTerms: VagueTerm[] = [];
  const deliverablesChecklist: DeliverableItem[] = [];
  const seenConfirmedEvidence = new Set<string>();
  const seenUnclearEvidence = new Set<string>();

  // 1. Detect vague statements and vague terms with exact verbatim phrases
  for (const vp of VAGUE_PATTERNS) {
    const matches = text.match(vp.pattern);
    if (matches) {
      for (const rawMatch of matches) {
        const sentence =
          sentences.find((s) => new RegExp(`\\b${escapeRegExp(rawMatch)}\\b`, 'i').test(s)) ||
          rawMatch;
        const evidence = rawMatch;
        const key = `${vp.label}:${evidence.toLowerCase()}`;
        if (!seenUnclearEvidence.has(key)) {
          seenUnclearEvidence.add(key);
          unclear.push({
            id: `unclear-${unclear.length + 1}`,
            statement: `${vp.label}: "${evidence}" (in "${sentence.slice(0, 90)}${sentence.length > 90 ? '...' : ''}")`,
            evidence,
            reason: vp.reason,
          });
          vagueTerms.push({
            id: `vague-${vagueTerms.length + 1}`,
            term: evidence,
            evidence,
            clarificationNeeded: vp.reason,
          });
        }
      }
    }
  }

  // 2. Detect explicit concrete details from the text
  const concreteMatchers: Array<{
    regex: RegExp;
    buildStatement: (match: string, sentence: string) => string;
    isDeliverable?: boolean;
    deliverableTitle?: (match: string) => string;
  }> = [
    {
      regex: /\b(homepage|home page|landing page|pricing page|about page|contact page|blog section|dashboard|admin panel)\b/gi,
      buildStatement: (m) => `Requested page or section: ${m}`,
      isDeliverable: true,
      deliverableTitle: (m) => `${m.charAt(0).toUpperCase()}${m.slice(1)}`,
    },
    {
      regex: /\b(contact form|booking system|newsletter signup popup|newsletter signup|product filtering|email confirmation|checkout|payment)\b/gi,
      buildStatement: (m) => `Explicit functional requirement: ${m}`,
      isDeliverable: true,
      deliverableTitle: (m) => `${m.charAt(0).toUpperCase()}${m.slice(1)}`,
    },
    {
      regex: /\b(Shopify|WordPress|Webflow|React|Next\.js|Stripe)\b/gi,
      buildStatement: (m) => `Explicit platform or technology mentioned: ${m}`,
    },
    {
      regex: /(\$[\d,]+(?:\.\d{2})?|\d+\s*(?:USD|EUR|GBP))/gi,
      buildStatement: (m) => `Stated budget reference: ${m}`,
    },
    {
      regex: /\b(\d+\s*(?:stylists|pages|users|screens|products|weeks|days|months)|end of next month|by [A-Z][a-z]+ \d{1,2})\b/gi,
      buildStatement: (m) => `Explicit quantity or timeframe stated: ${m}`,
    },
    {
      regex: /\b(we already have [^.,;!]+|we'll provide [^.,;!]+|we will provide [^.,;!]+)\b/gi,
      buildStatement: (m) => `Client-supplied asset commitment: ${m}`,
    },
  ];

  for (const matcher of concreteMatchers) {
    const matches = text.match(matcher.regex);
    if (matches) {
      for (const m of matches) {
        const cleanMatch = m.trim();
        const key = cleanMatch.toLowerCase();
        if (!seenConfirmedEvidence.has(key)) {
          seenConfirmedEvidence.add(key);
          const sentence =
            sentences.find((s) => s.toLowerCase().includes(key)) || cleanMatch;
          confirmed.push({
            id: `confirmed-${confirmed.length + 1}`,
            statement: matcher.buildStatement(cleanMatch, sentence),
            evidence: cleanMatch,
          });
          if (matcher.isDeliverable && matcher.deliverableTitle) {
            deliverablesChecklist.push({
              id: `deliv-${deliverablesChecklist.length + 1}`,
              title: matcher.deliverableTitle(cleanMatch),
              evidence: cleanMatch,
              completed: false,
            });
          }
        }
      }
    }
  }

  // Also capture explicit product/brand or business purpose if stated cleanly
  const forMatch = text.match(/\b(?:for|selling)\s+(?:our|a|an)\s+([^.,;!\n]{4,55})/i);
  if (forMatch && forMatch[0]) {
    const ev = forMatch[0].trim();
    if (!seenConfirmedEvidence.has(ev.toLowerCase())) {
      seenConfirmedEvidence.add(ev.toLowerCase());
      confirmed.unshift({
        id: 'confirmed-subject',
        statement: `Project subject / business context: ${ev}`,
        evidence: ev,
      });
    }
  }

  // 3. Audit essential missing categories
  const missing: MissingItem[] = [];
  const lower = text.toLowerCase();

  const checks: Array<{
    category: string;
    present: boolean;
    description: string;
    impact: string;
    priority: 'High' | 'Medium' | 'Low';
    question: string;
  }> = [
    {
      category: 'Number of pages',
      present: /\b(\d+\s*pages?|homepage|pricing page|about page|single[- ]page)\b/i.test(text),
      description: 'Exact page or screen count is not specified.',
      impact: 'Page count directly drives design, development, and QA effort.',
      priority: 'High',
      question: 'Which exact pages or screens need to be included in the initial launch?',
    },
    {
      category: 'Required features',
      present: /\b(form|booking|checkout|filtering|auth|login|search|payment|integration|cms)\b/i.test(text),
      description: 'Detailed functional behaviors and edge cases are missing.',
      impact: 'Unscoped features lead to mid-project surprises and rework.',
      priority: 'High',
      question: 'Can you list the must-have functional workflows (e.g., integrations, notifications, admin controls) for v1?',
    },
    {
      category: 'Target audience',
      present: /\b(b2b|b2c|customers|enterprise|freelancers|students|parents|audience|target)\b/i.test(text),
      description: 'Primary user persona or audience segment is not clearly defined.',
      impact: 'Messaging hierarchy, UX flows, and accessibility choices depend on who uses the product.',
      priority: 'Medium',
      question: 'Who is the primary target audience, and what key action should they take on arrival?',
    },
    {
      category: 'Content responsibility',
      present: /\b(provide|already have|copywriting|copy|photos|images|logo|assets)\b/i.test(text),
      description: 'It is unclear who will supply final copy, imagery, and brand assets.',
      impact: 'Waiting on client content is the most common cause of project delays.',
      priority: 'High',
      question: 'Will you supply all final written copy, photography, and branding files, or should content creation be included?',
    },
    {
      category: 'Budget',
      present: /(\$[\d,]+|\d+\s*(?:usd|eur|gbp)|budget)/i.test(text),
      description: 'No target budget or investment range is mentioned.',
      impact: 'Budget determines whether to propose a lean MVP or custom architecture.',
      priority: 'High',
      question: 'Do you have a target budget range allocated for this project so I can tailor the scope accordingly?',
    },
    {
      category: 'Deadline',
      present: /\b(by [a-z]+ \d+|end of next month|deadline|q[1-4]|\d{4}-\d{2}-\d{2}|\d+\s*weeks?)\b/i.test(text),
      description: 'No concrete target launch date or milestone schedule is specified.',
      impact: 'Vague urgency ("ASAP", "soon") makes scheduling and resource allocation unreliable.',
      priority: 'High',
      question: 'What is your target launch date, and are there any fixed external events tied to that deadline?',
    },
    {
      category: 'Technology preferences',
      present: /\b(shopify|wordpress|webflow|react|next\.js|vue|stripe|squarespace|wix|hosting|domain)\b/i.test(text),
      description: 'No CMS, tech stack, hosting, or third-party integration preferences stated.',
      impact: 'Stack choice impacts licensing costs, maintainability, and handoff.',
      priority: 'Medium',
      question: 'Do you have preferred platforms, CMS tools, or hosting accounts we need to build on or integrate with?',
    },
    {
      category: 'Definition of done',
      present: /\b(acceptance|sign[- ]off|definition of done|launch criteria|testing|qa)\b/i.test(text),
      description: 'No explicit acceptance criteria, browser support, or sign-off process is defined.',
      impact: 'Clear sign-off criteria prevent endless revision cycles at handoff.',
      priority: 'Medium',
      question: 'What acceptance criteria, browser/device requirements, and review rounds define final sign-off for launch?',
    },
  ];

  const clientQuestions: ClientQuestion[] = [];

  for (const check of checks) {
    if (!check.present) {
      missing.push({
        id: `missing-${missing.length + 1}`,
        category: check.category,
        description: check.description,
        impact: check.impact,
      });
      clientQuestions.push({
        id: `q-${clientQuestions.length + 1}`,
        priority: check.priority,
        topic: check.category,
        question: check.question,
      });
    }
  }

  // Add targeted questions for unclear items
  if (unclear.some((u) => u.statement.includes('Subjective visual aesthetic'))) {
    clientQuestions.push({
      id: `q-${clientQuestions.length + 1}`,
      priority: 'Medium',
      topic: 'Design direction',
      question: 'Could you share 2–3 reference websites whose visual style and layout match what you have in mind?',
    });
  }
  if (unclear.some((u) => u.statement.includes('Conditional or open-ended scope'))) {
    clientQuestions.push({
      id: `q-${clientQuestions.length + 1}`,
      priority: 'High',
      topic: 'Optional scope',
      question: 'Should optional items mentioned (like "maybe" features) be scoped for Phase 1 or deferred to a later phase?',
    });
  }

  // 4. Construct brief strictly from confirmed info
  const hasDeliverables = deliverablesChecklist.length > 0;
  const budgetItem = confirmed.find((c) => c.statement.startsWith('Stated budget'));
  const timelineItem = confirmed.find((c) => c.statement.startsWith('Explicit quantity or timeframe'));
  const assetItem = confirmed.find((c) => c.statement.startsWith('Client-supplied asset'));
  const techItem = confirmed.find((c) => c.statement.startsWith('Explicit platform'));
  const pageItems = confirmed.filter((c) => c.statement.startsWith('Requested page'));
  const featureItems = confirmed.filter((c) => c.statement.startsWith('Explicit functional'));
  const subjectItem = confirmed.find((c) => c.statement.startsWith('Project subject'));

  const brief: ProjectBrief = {
    projectOverview: subjectItem
      ? `Build or update a solution ${subjectItem.evidence}. Additional business goals and success metrics remain to be confirmed.`
      : confirmed.length > 0
      ? `Client requested work covering: ${confirmed.map((c) => c.evidence).join(', ')}. Full project context to be confirmed.`
      : 'To be confirmed',
    confirmedScope:
      pageItems.length > 0
        ? `Confirmed pages/sections: ${pageItems.map((p) => p.evidence).join(', ')}. Remaining scope boundaries to be confirmed.`
        : 'To be confirmed',
    deliverables: hasDeliverables
      ? deliverablesChecklist.map((d) => `• ${d.title}`).join('\n')
      : 'To be confirmed',
    features:
      featureItems.length > 0
        ? featureItems.map((f) => `• ${f.evidence}`).join('\n')
        : 'To be confirmed',
    constraints:
      [budgetItem ? `Budget: ${budgetItem.evidence}` : null, techItem ? `Platform: ${techItem.evidence}` : null]
        .filter(Boolean)
        .join(' | ') || 'To be confirmed',
    clientResponsibilities: assetItem ? assetItem.evidence : 'To be confirmed',
    timeline: timelineItem ? timelineItem.evidence : 'To be confirmed',
    definitionOfDone: lower.includes('acceptance') ? 'Mentioned in request; exact criteria to be confirmed' : 'To be confirmed',
  };

  return {
    confirmed,
    unclear,
    vagueTerms,
    missing,
    brief,
    deliverablesChecklist,
    clientQuestions: clientQuestions.slice(0, 8),
    sourceMode: 'demo',
  };
}
