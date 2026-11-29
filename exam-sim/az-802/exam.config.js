/* AZ-802 exam configuration - loaded before app.js */
window.EXAM_CONFIG = {
  code: 'AZ-802',
  title: 'AZ-802 exam simulator',
  certName: 'Microsoft Certified: Windows Server Hybrid Administrator Associate',
  lede: 'A full-length practice exam built from the Microsoft Learn AZ-802 learning paths: Active Directory Domain Services, hybrid identity, Windows Server security, storage and file services, Hyper-V and Azure IaaS workloads, high availability, disaster recovery, monitoring, and troubleshooting. Run the whole exam or drill one area, with architecture diagrams, a timed attempt, and a score report that mirrors the real one.',
  passMark: 700,
  defaultCount: 55,
  secondsPerQuestion: 131,
  storagePrefix: 'az802-sim',

  domains: {
    security: {
      label: 'Security & infrastructure',
      full: 'Secure Windows Server and hybrid infrastructure',
      weight: '25-30%',
      color: '#b91c1c'
    },
    identity: {
      label: 'Hybrid identity',
      full: 'Implement and manage hybrid identity',
      weight: '20-25%',
      color: '#6d28d9'
    },
    workloads: {
      label: 'Server workloads',
      full: 'Manage Windows Server instances and workloads',
      weight: '20-25%',
      color: '#0e7490'
    },
    storage: {
      label: 'Storage & files',
      full: 'Implement and manage storage and file services',
      weight: '15-20%',
      color: '#047857'
    },
    ha: {
      label: 'High availability & DR',
      full: 'Implement high availability and disaster recovery',
      weight: '15-20%',
      color: '#b45309'
    }
  },

  domainOrder: ['security', 'identity', 'workloads', 'storage', 'ha'],

  // Standalone bank targets are 65 / 55 / 55 / 45 / 45 (265 items).
  // The 24 case items sit on top and are counted in their primary domain.
  // A 55-question draw therefore lands on about 14 / 12 / 11 / 9 / 9.
  domainWeight: {
    security: 65,
    identity: 55,
    workloads: 55,
    storage: 45,
    ha: 45
  },

  presets: [
    { key: 'full', label: 'Full 55', count: 55, domains: ['security', 'identity', 'workloads', 'storage', 'ha'] },
    { key: 'security', label: 'Security 14', count: 14, domains: ['security'] },
    { key: 'identity', label: 'Identity 12', count: 12, domains: ['identity'] },
    { key: 'workloads', label: 'Workloads 11', count: 11, domains: ['workloads'] },
    { key: 'storage', label: 'Storage 9', count: 9, domains: ['storage'] },
    { key: 'ha', label: 'HA & DR 9', count: 9, domains: ['ha'] },
    { key: 'quick', label: 'Quick 10', count: 10, domains: ['security', 'identity', 'workloads', 'storage', 'ha'] }
  ],

  // Tag-based drills. Every question carries at least one of these tags in
  // its source header, so each drill draws across domains.
  focusDrills: [
    { key: 'ad-ds', label: 'AD DS drills', tag: 'ad-ds', count: 12, note: 'Domain controllers, FSMO roles, sites, replication, GPO, and directory recovery.' },
    { key: 'hybrid', label: 'Hybrid drills', tag: 'hybrid', count: 12, note: 'Entra Connect, Cloud Sync, Azure Arc, Azure Files, and hybrid operations.' },
    { key: 'storage', label: 'Storage drills', tag: 'storage', count: 12, note: 'Storage Spaces, SMB, deduplication, iSCSI, Storage Replica, and Azure File Sync.' },
    { key: 'security', label: 'Security drills', tag: 'security', count: 12, note: 'Hardening, LAPS, PAWs, Protected Users, Credential Guard, Defender, and baselines.' },
    { key: 'troubleshooting', label: 'Troubleshooting drills', tag: 'troubleshooting', count: 12, note: 'Failed replication, DNS and DHCP faults, cluster and replica errors, and recovery.' }
  ]
};
