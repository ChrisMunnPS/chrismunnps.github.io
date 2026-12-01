/* AZ-305 exam configuration - loaded before app.js */
window.EXAM_CONFIG = {
  code: 'AZ-305',
  title: 'AZ-305 exam simulator',
  certName: 'Microsoft Certified: Azure Solutions Architect Expert',
  lede: 'A full-length design exam built from the Microsoft Learn AZ-305 learning paths: identity, governance and monitoring; data storage; business continuity; infrastructure; and security. Run the whole exam, drill one design area, or work a case study, with architecture diagrams, a timed attempt, and a score report that mirrors the real one.',
  passMark: 700,
  defaultCount: 55,
  secondsPerQuestion: 131,
  storagePrefix: 'az305-sim',

  domains: {
    identity: {
      label: 'Identity & governance',
      full: 'Design identity, governance, and monitoring solutions',
      weight: '25-30%',
      color: '#4f46e5'
    },
    storage: {
      label: 'Data storage',
      full: 'Design data storage solutions',
      weight: '15-20%',
      color: '#0891b2'
    },
    continuity: {
      label: 'Business continuity',
      full: 'Design business continuity solutions',
      weight: '10-15%',
      color: '#c2410c'
    },
    infrastructure: {
      label: 'Infrastructure',
      full: 'Design infrastructure solutions',
      weight: '30-35%',
      color: '#0f766e'
    },
    security: {
      label: 'Security',
      full: 'Design security solutions',
      weight: '15-20%',
      color: '#b91c1c'
    }
  },

  domainOrder: ['identity', 'storage', 'continuity', 'infrastructure', 'security'],

  // Bank totals: identity 75, storage 50, continuity 40, infrastructure 90,
  // security 55. Case items are included in their primary domain. A 55-question
  // draw therefore lands on about 13 / 9 / 7 / 16 / 10.
  domainWeight: {
    identity: 75,
    storage: 50,
    continuity: 40,
    infrastructure: 90,
    security: 55
  },

  presets: [
    { key: 'full', label: 'Full 55', count: 55, domains: ['identity', 'storage', 'continuity', 'infrastructure', 'security'] },
    { key: 'identity', label: 'Identity 14', count: 14, domains: ['identity'] },
    { key: 'storage', label: 'Storage 9', count: 9, domains: ['storage'] },
    { key: 'continuity', label: 'Continuity 7', count: 7, domains: ['continuity'] },
    { key: 'infrastructure', label: 'Infrastructure 16', count: 16, domains: ['infrastructure'] },
    { key: 'security', label: 'Security 10', count: 10, domains: ['security'] },
    { key: 'quick', label: 'Quick 10', count: 10, domains: ['identity', 'storage', 'continuity', 'infrastructure', 'security'] }
  ],

  // Design drills draw across all domains by tag.
  focusDrills: [
    { key: 'architecture', label: 'Architecture drills', tag: 'architecture', count: 12, note: 'Reference architectures, requirement mapping, and design trade-offs.' },
    { key: 'security', label: 'Security design drills', tag: 'security', count: 12, note: 'Zero Trust, identity protection, network security, keys, and Defender.' },
    { key: 'networking', label: 'Networking design drills', tag: 'networking', count: 12, note: 'Hub and spoke, peering, hybrid connectivity, and traffic distribution.' },
    { key: 'cost', label: 'Cost optimisation drills', tag: 'cost', count: 12, note: 'Reservations, savings plans, tiering, autoscale, and least-cost design.' },
    { key: 'governance', label: 'Governance drills', tag: 'governance', count: 12, note: 'Management groups, policy, RBAC, locks, tags, and subscription design.' },
    { key: 'continuity', label: 'Continuity drills', tag: 'continuity', count: 12, note: 'SLA, RPO, RTO, zones, backup, Site Recovery, and multi-region design.' }
  ]
};
