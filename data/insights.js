/* ═══════════════════════════════════════════════════════════════
   INSIGHTS DATA — single source of truth
   ───────────────────────────────────────────────────────────────
   HOW TO PUBLISH A NEW INSIGHT
   ────────────────────────────
   1. Create the article HTML file in /insights/  (e.g. insights/my-new-post.html)
      → Add  data-insight-id="my-new-post"  to the <body> tag
   2. Add a new object to the INSIGHTS array below (newest first)
      (needs a <meta name="description"> in its <head>)
   3. Run  node scripts/build-seo.mjs  — regenerates SEO tags, structured
      data, social image, sitemap.xml, llms.txt and llms-full.txt
   4. The homepage, listing page, and paywall all update automatically

   FREE vs LOCKED
   ──────────────
   The FREE_INSIGHTS_COUNT most-recent insights are always free.
   All older ones require a subscription. No manual tagging needed.
═══════════════════════════════════════════════════════════════ */

const FREE_INSIGHTS_COUNT = 50;

const INSIGHTS = [
  {
    id:          'openai-mckinsey-moment',
    title:       'Those McKinsey Job Posts From Business School? I\'d Read Them Differently Now.',
    tag:         'strategy',
    tagLabel:    'Strategy',
    excerpt:     'Every week, Imperial Business School circulates McKinsey consulting roles to MBA candidates. OpenAI just launched a $4B company that threatens to make most of them obsolete. Here\'s what the rise of the Forward Deployed Engineer means for the future of consulting.',
    date:        '2026-07-18',
    dateDisplay: 'Jul 2026',
    readTime:    '8 min read',
    url:         'insights/openai-mckinsey-moment.html',
    thumb:       'insights/images/openai-mckinsey-moment-thumb.svg',
    hasDemo:     true,
    miniDemo:    false,
  },

  {
    id:          'autonomous-enterprise-shift',
    title:       'The Autonomous Enterprise Is Here. Most Executives Are Misreading It.',
    tag:         'strategy',
    tagLabel:    'Strategy',
    excerpt:     'In one week in May 2026, SAP, ServiceNow, and IBM all unveiled AI systems designed to run entire business processes without human intervention. The shift from AI assistant to AI operator is real — and the strategic implications go far beyond operational efficiency.',
    date:        '2026-05-14',
    dateDisplay: 'May 2026',
    readTime:    '8 min read',
    url:         'insights/autonomous-enterprise-shift.html',
    thumb:       null,
    hasDemo:     true,
    miniDemo:    false,
  },

  {
    id:          'healthcare-ai-roi',
    title:       'Tomorrow I\'m Having ACL Surgery. The Clinical Notes Could Write Themselves.',
    tag:         'strategy',
    tagLabel:    'Strategy',
    excerpt:     'Three pre-assessment appointments before my ACL reconstruction left me with five clinical letters — and a question I couldn\'t stop thinking about. What did any of these documents actually require a human to produce? Almost none of them did. Here\'s what the data at Kaiser Permanente confirms.',
    date:        '2026-05-08',
    dateDisplay: 'May 2026',
    readTime:    '8 min read',
    url:         'insights/healthcare-ai-roi.html',
    thumb:       'insights/images/healthcare-ai-roi-thumb.svg',
    hasDemo:     true,
    miniDemo:    false,
  },

  {
    id:          'ai-hormuz-routing',
    title:       'The Strait Shuts. The Algorithms Adapt.',
    tag:         'technology',
    tagLabel:    'Technology',
    excerpt:     'When Hormuz closed in March 2026, maritime AI processed 1.2 billion AIS signals daily to reroute global trade in real time. The technical architecture — and the business logic — behind the fastest supply chain pivot in history.',
    date:        '2026-05-07',
    dateDisplay: 'May 2026',
    readTime:    '9 min read',
    url:         'insights/ai-hormuz-routing.html',
    thumb:       null,
    hasDemo:     false,
    miniDemo:    false,
  },
  {
    id:          'ai-football-injury',
    title:       'Your Hamstring Was Warning You Three Weeks Ago. AI Knows.',
    tag:         'football',
    tagLabel:    'Football × AI',
    excerpt:     'GPS vests. Muscle oxygen sensors. 500+ data points per session. Machine learning models are predicting football injuries before players feel a thing — and the business case is unambiguous.',
    date:        '2026-05-05',
    dateDisplay: 'May 2026',
    readTime:    '9 min read',
    url:         'insights/ai-football-injury.html',
    hasDemo:     true,
    miniDemo:    false,
  },
  {
    id:          'build-vs-buy',
    title:       'OpenAI Is Buying What It Can\'t Build Fast Enough. Here\'s What That Means for You.',
    tag:         'strategy',
    tagLabel:    'Strategy',
    excerpt:     'Six acquisitions in four months. Anthropic betting on compute instead. What their diverging strategies reveal about the most important AI decision your company faces.',
    date:        '2026-04-03',
    dateDisplay: 'Apr 2026',
    readTime:    '7 min read',
    url:         'insights/build-vs-buy.html',
    hasDemo:     false,
    miniDemo:    false,
  },
  {
    id:          'ai-agents-moat',
    title:       'AI Agents Are Everywhere. But 94% of Companies Are Worried — Here\'s Why.',
    tag:         'architecture',
    tagLabel:    'Architecture',
    excerpt:     'Gartner says 40% of enterprise apps will have AI agents by 2026. Yet most deployments are creating sprawl, not advantage. The reason is almost always architectural.',
    date:        '2026-03-02',
    dateDisplay: 'Mar 2026',
    readTime:    '8 min read',
    url:         'insights/ai-agents-moat.html',
    hasDemo:     false,
    miniDemo:    false,
  },
];
