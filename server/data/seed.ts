import type {
  ExperienceItem,
  ProfileData,
  ProjectItem,
  SkillItem,
} from '../models/types.ts';

export const SEED_PROFILE: Omit<ProfileData, 'id' | 'updatedAt'> = {
  fullName: 'Arjun Mehta',
  headline: 'Engineering resilient web platforms & distributed Node.js systems.',
  roleTitle: 'Principal Full-Stack & Systems Engineer',
  location: 'Bengaluru & San Francisco',
  availability: 'Available for staff engineering & technical advisory',
  bio: 'I design and ship high-throughput APIs, real-time web applications, and MongoDB-backed data architectures built to stay legible under load.',
  extendedBio:
    'Over the past nine years I have led backend and full-stack platform teams across financial infrastructure, developer tooling, and cloud telemetry. My focus pairs clean domain modeling with measurable operational reliability—sub-30ms tail latency, zero-downtime migrations, and interfaces engineers genuinely enjoy operating.',
  email: 'arjun@arjunmehta.dev',
  githubUrl: 'https://github.com/arjunmehta-eng',
  linkedinUrl: 'https://linkedin.com/in/arjunmehta-eng',
  websiteUrl: 'https://arjunmehta.dev',
  heroImageUrl: '/src/assets/images/hero_engineer_portrait_1796235920653.jpg',
  metrics: [
    {
      label: 'Production Uptime',
      value: '99.98%',
      context: 'Across multi-region Node.js clusters over 36 months',
    },
    {
      label: 'Throughput Scaled',
      value: '48,000 req/s',
      context: 'Peak sustained API ingestion via Express & Redis',
    },
    {
      label: 'Median API Latency',
      value: '18 ms',
      context: 'p50 read path with indexed MongoDB aggregations',
    },
    {
      label: 'Systems Shipped',
      value: '24+',
      context: 'Production services, SDKs, and web platforms',
    },
  ],
};

export const SEED_PROJECTS: Array<Omit<ProjectItem, 'id' | 'createdAt'>> = [
  {
    slug: 'kestrel-ledger-mesh',
    title: 'Kestrel Settlement & Event Mesh',
    category: 'Distributed Systems',
    year: '2026',
    summary:
      'Idempotent double-entry ledger engine processing cross-border webhook events with deterministic replay and MongoDB change-stream projections.',
    problemStatement:
      'Legacy batch reconciliation introduced 4-hour settlement blind spots and duplicate debit retries during payment gateway failovers.',
    architectureNotes:
      'Built an Express ingestion gateway paired with MongoDB multi-document ACID transactions, optimistic concurrency tokens, and a dead-letter replay worker.',
    impactMetric: 'Reduced reconciliation lag from 4 hours to 1.2 seconds across 1.8M daily ledger entries',
    technologies: ['Node.js', 'Express', 'MongoDB', 'TypeScript', 'Redis Streams'],
    imageUrl: '/src/assets/images/project_distributed_ledger_1796235920990.jpg',
    liveUrl: 'https://kestrel-mesh.arjunmehta.dev',
    repoUrl: 'https://github.com/arjunmehta-eng/kestrel-ledger',
    featured: true,
    displayOrder: 1,
  },
  {
    slug: 'meridian-edge-telemetry',
    title: 'Meridian Edge Telemetry Collector',
    category: 'Cloud Infrastructure',
    year: '2025',
    summary:
      'Lightweight time-series ingestion pipeline capturing industrial gateway diagnostics over TLS with automated anomaly digest emails.',
    problemStatement:
      'Remote edge appliances suffered packet drops on intermittent cellular links and lacked structured alerting for thermal drift.',
    architectureNotes:
      'Designed ring-buffered client batching, Express schema validation middleware, MongoDB time-series collections, and Nodemailer digest alerts.',
    impactMetric: 'Cut bandwidth overhead by 62% and eliminated silent sensor dropouts across 420 nodes',
    technologies: ['Node.js', 'MongoDB Time Series', 'Nodemailer', 'Docker', 'TLS'],
    imageUrl: '/src/assets/images/project_edge_telemetry_1796235921934.jpg',
    liveUrl: 'https://meridian.arjunmehta.dev',
    repoUrl: 'https://github.com/arjunmehta-eng/meridian-telemetry',
    featured: true,
    displayOrder: 2,
  },
  {
    slug: 'lattice-api-workbench',
    title: 'Lattice Schema & Contract Portal',
    category: 'Developer Tooling',
    year: '2025',
    summary:
      'Full-stack API governance workspace enabling product teams to inspect OpenAPI diffs, simulate latency budgets, and publish versioned docs.',
    problemStatement:
      'Breaking payload changes routinely slipped into staging because frontend and Express teams maintained separate specification files.',
    architectureNotes:
      'Unified Zod/JSON-Schema validation contracts shared between Express controllers and React client views with automated changelog persistence.',
    impactMetric: 'Prevented 100% of schema-drift regressions across 14 microservices in 12 months',
    technologies: ['TypeScript', 'Express', 'React', 'Zod', 'MongoDB'],
    imageUrl: '/src/assets/images/project_developer_platform_1796235922575.jpg',
    liveUrl: 'https://lattice.arjunmehta.dev',
    repoUrl: 'https://github.com/arjunmehta-eng/lattice-workbench',
    featured: true,
    displayOrder: 3,
  },
  {
    slug: 'cobalt-cluster-orchestrator',
    title: 'Cobalt Multi-Region Rollout Engine',
    category: 'Cloud Infrastructure',
    year: '2024',
    summary:
      'Progressive canary deployment controller coordinating health probes, MongoDB index migrations, and instant traffic draining.',
    problemStatement:
      'Manual blue-green cutovers required overnight maintenance windows and risky index builds on live collections.',
    architectureNotes:
      'Implemented state-machine rollout stages in Node.js with rolling index creation checks, readiness gates, and audit trails.',
    impactMetric: 'Enabled 35+ zero-downtime production releases per week with automated 8-second rollback',
    technologies: ['Node.js', 'Kubernetes', 'MongoDB', 'Prometheus', 'Terraform'],
    imageUrl: '/src/assets/images/project_cloud_orchestrator_1796235921903.jpg',
    liveUrl: 'https://cobalt.arjunmehta.dev',
    repoUrl: 'https://github.com/arjunmehta-eng/cobalt-rollout',
    featured: false,
    displayOrder: 4,
  },
  {
    slug: 'forma-commerce-core',
    title: 'Forma Headless Order Engine',
    category: 'Full-Stack Web',
    year: '2024',
    summary:
      'Mobile-first editorial storefront and inventory reservation API built on Express, MongoDB atomic stock locks, and transactional email receipts.',
    problemStatement:
      'Flash product drops oversold limited inventory during concurrent checkout bursts and timed out slow mobile connections.',
    architectureNotes:
      'Crafted optimistic findOneAndUpdate stock reservations, lean CSS-first storefront bundles, and async SMTP confirmation queues.',
    impactMetric: 'Sustained 9,400 concurrent checkouts with zero oversold SKUs and 0.9s mobile LCP',
    technologies: ['HTML5', 'Tailwind CSS', 'Express', 'MongoDB', 'SMTP'],
    imageUrl: '',
    liveUrl: 'https://forma.arjunmehta.dev',
    repoUrl: 'https://github.com/arjunmehta-eng/forma-order-core',
    featured: false,
    displayOrder: 5,
  },
  {
    slug: 'strata-document-vault',
    title: 'Strata Signed Audit & Intake Hub',
    category: 'Full-Stack Web',
    year: '2023',
    summary:
      'MVC client intake portal with strict payload validation, rate-limited Express endpoints, and encrypted metadata indexing in MongoDB.',
    problemStatement:
      'Advisory partners relied on fragmented email threads and unvalidated web forms that lost critical project briefs.',
    architectureNotes:
      'Structured layered MVC controllers, Zod schema enforcement, scoped Bearer admin sessions, and real-time SMTP dispatch tracking.',
    impactMetric: 'Eliminated lost client inquiries and cut intake triage time by 70% over 18 months',
    technologies: ['Express', 'MongoDB', 'Zod', 'Helmet', 'React'],
    imageUrl: '',
    liveUrl: 'https://strata.arjunmehta.dev',
    repoUrl: 'https://github.com/arjunmehta-eng/strata-intake',
    featured: false,
    displayOrder: 6,
  },
];

export const SEED_SKILLS: Array<Omit<SkillItem, 'id'>> = [
  {
    name: 'Node.js & Express.js',
    group: 'Backend & APIs',
    proficiency: 'Core',
    yearsExperience: 9,
    summary: 'Layered MVC services, streaming middleware, graceful shutdowns, and REST contract design.',
  },
  {
    name: 'TypeScript & JavaScript (ES2024)',
    group: 'Backend & APIs',
    proficiency: 'Core',
    yearsExperience: 8,
    summary: 'End-to-end type safety across request validators, domain models, and frontend state.',
  },
  {
    name: 'REST API Architecture & Zod',
    group: 'Backend & APIs',
    proficiency: 'Core',
    yearsExperience: 7,
    summary: 'Strict input schemas, idempotency keys, rate limiting, and consistent error envelopes.',
  },
  {
    name: 'Transactional Email (Nodemailer / SMTP)',
    group: 'Backend & APIs',
    proficiency: 'Production',
    yearsExperience: 6,
    summary: 'Authenticated SMTP pipelines, HTML/text template rendering, and delivery status auditing.',
  },
  {
    name: 'MongoDB & Mongoose ODM',
    group: 'Databases & Storage',
    proficiency: 'Core',
    yearsExperience: 8,
    summary: 'Compound indexing, aggregation pipelines, ACID transactions, and change streams.',
  },
  {
    name: 'PostgreSQL & Redis',
    group: 'Databases & Storage',
    proficiency: 'Production',
    yearsExperience: 7,
    summary: 'Relational financial schemas, connection pooling, distributed locks, and rate-limit stores.',
  },
  {
    name: 'HTML5, CSS3 & Tailwind CSS',
    group: 'Frontend & UI',
    proficiency: 'Core',
    yearsExperience: 9,
    summary: 'Mobile-first responsive layouts, accessible semantics, and crisp typographic systems.',
  },
  {
    name: 'React & Modern SPA Architecture',
    group: 'Frontend & UI',
    proficiency: 'Core',
    yearsExperience: 7,
    summary: 'Composable UI modules, optimistic mutations, keyboard navigation, and bundle hygiene.',
  },
  {
    name: 'Docker, CI/CD & Cloud Run',
    group: 'Cloud & DevOps',
    proficiency: 'Production',
    yearsExperience: 6,
    summary: 'Multi-stage containers, zero-downtime deployments, secret injection, and health probes.',
  },
  {
    name: 'Application Security & Auth',
    group: 'Cloud & DevOps',
    proficiency: 'Core',
    yearsExperience: 7,
    summary: 'Helmet headers, scrypt hashing, HMAC Bearer tokens, and injection-resistant queries.',
  },
];

export const SEED_EXPERIENCE: Array<Omit<ExperienceItem, 'id'> & { displayOrder: number }> = [
  {
    role: 'Principal Platform Engineer',
    company: 'Vektor Financial Systems',
    location: 'Bengaluru / Remote',
    period: '2023 — Present',
    displayOrder: 1,
    highlights: [
      'Architected Node.js and MongoDB settlement APIs sustaining 48,000 req/s during peak market opens.',
      'Standardized MVC service templates, Zod validation contracts, and automated security checks across 9 squads.',
    ],
  },
  {
    role: 'Senior Full-Stack Engineer',
    company: 'Northstar Cloud Telemetry',
    location: 'San Francisco, CA',
    period: '2020 — 2023',
    displayOrder: 2,
    highlights: [
      'Built the customer observability portal in React and Express, cutting dashboard query latency by 58%.',
      'Designed MongoDB time-series ingestion pipelines and high-deliverability SMTP alert digests.',
    ],
  },
  {
    role: 'Full-Stack Software Engineer',
    company: 'Atelier Commerce Lab',
    location: 'Bengaluru, India',
    period: '2017 — 2020',
    displayOrder: 3,
    highlights: [
      'Delivered mobile-first storefronts and inventory reservation APIs serving 1.4M monthly active shoppers.',
      'Migrated legacy monolith endpoints to modular Express routers with comprehensive automated integration tests.',
    ],
  },
];
