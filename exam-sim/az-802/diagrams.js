/* AZ-802 architecture diagram library - inline SVG, works from file:// */
(function () {
  'use strict';

  function box(x, y, w, h, lines, cls) {
    if (typeof lines === 'string') lines = [lines];
    var lh = 15;
    var start = y + h / 2 - ((lines.length - 1) * lh) / 2 + 4;
    var text = lines.map(function (line, i) {
      return '<text class="dg-t" x="' + (x + w / 2) + '" y="' + (start + i * lh) + '" text-anchor="middle">' + line + '</text>';
    }).join('');
    return '<rect class="dg-box ' + (cls || '') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="9"/>' + text;
  }

  function label(x, y, text, cls, anchor) {
    return '<text class="dg-lbl ' + (cls || '') + '" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '">' + text + '</text>';
  }

  function arrow(x1, y1, x2, y2, opts) {
    opts = opts || {};
    return '<line class="dg-line' + (opts.cls ? ' ' + opts.cls : '') + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"'
      + (opts.dashed ? ' stroke-dasharray="6 4"' : '')
      + (opts.back ? ' marker-start="url(#dg-arrow)"' : '')
      + (opts.noEnd ? '' : ' marker-end="url(#dg-arrow)"') + '/>';
  }

  function frame(w, h, body) {
    return '<svg class="dg" viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">'
      + '<defs><marker id="dg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
      + '<path d="M0 0 L10 5 L0 10 Z" fill="#64748b"/></marker></defs>'
      + body + '</svg>';
  }

  var DIAGRAMS = {
    'hybrid-identity-architecture': {
      label: 'Hybrid identity architecture connecting on-premises AD DS to Microsoft Entra ID',
      svg: frame(760, 390,
        label(380, 24, 'One directory on-premises, one identity plane in the cloud')
        + box(18, 54, 170, 78, ['On-premises AD DS', 'users, groups,', 'computers, GPO'], 'alt')
        + box(216, 54, 180, 78, ['Entra Connect Sync', 'or Cloud Sync', 'PHS, PTA, federation'], 'warn')
        + box(424, 54, 150, 78, ['Microsoft Entra ID', 'cloud identities', 'and groups'], 'warn')
        + box(602, 54, 140, 78, ['Microsoft 365', 'Azure, Intune', 'and SaaS apps'], 'alt')
        + box(216, 172, 180, 72, ['Seamless SSO', 'Kerberos ticket on', 'domain-joined PCs'], '')
        + box(424, 172, 150, 72, ['Entra Domain', 'Services', 'managed domain'], '')
        + box(602, 172, 140, 72, ['Azure VMs', 'domain join and', 'LDAP'], '')
        + box(18, 172, 170, 72, ['AD FS farm', 'optional federation', 'or PTA agents'], '')
        + box(18, 292, 724, 46, ['PHS validates in the cloud; PTA and federation validate on-premises, so WAN outages change the sign-in path'], '')
        + arrow(188, 93, 216, 93)
        + arrow(396, 93, 424, 93)
        + arrow(574, 93, 602, 93)
        + arrow(306, 132, 306, 172, { dashed: true })
        + arrow(396, 132, 460, 172, { dashed: true })
        + arrow(499, 172, 499, 132, { dashed: true, back: true })
        + arrow(103, 132, 103, 172, { dashed: true })
        + arrow(188, 208, 216, 208)
        + arrow(574, 208, 602, 208)
        + label(380, 372, 'Directory synchronization is not authentication: sync copies objects, then the chosen method signs users in.')
      )
    },

    'arc-hybrid-management': {
      label: 'Azure Arc-enabled servers extending Azure management to on-premises and multicloud machines',
      svg: frame(760, 370,
        label(380, 24, 'Arc projects non-Azure servers into Azure as connected machine resources')
        + box(18, 58, 168, 76, ['On-premises', 'Windows Server', 'or Linux host'], 'alt')
        + box(18, 166, 168, 76, ['Other cloud', 'AWS or GCP', 'VM'], 'alt')
        + box(18, 274, 168, 52, ['Edge location', 'physical server'], 'alt')
        + box(218, 122, 172, 92, ['Azure Connected', 'Machine agent', 'outbound 443 only'], 'warn')
        + box(422, 122, 150, 92, ['Arc-enabled', 'server resource', 'resource group'], 'warn')
        + box(604, 46, 138, 62, ['Azure Policy', 'guest config'], '')
        + box(604, 120, 138, 62, ['Update Manager', 'patching'], '')
        + box(604, 194, 138, 62, ['Azure Monitor', 'insights and logs'], '')
        + box(604, 268, 138, 62, ['Defender', 'and RBAC'], '')
        + box(218, 262, 354, 62, ['Managed identity and RBAC decide who can act on the server; the agent carries no standing secret'], '')
        + arrow(186, 96, 218, 140)
        + arrow(186, 204, 218, 178)
        + arrow(186, 300, 218, 214)
        + arrow(390, 168, 422, 168)
        + arrow(572, 150, 604, 90)
        + arrow(572, 162, 604, 150)
        + arrow(572, 180, 604, 224)
        + arrow(572, 196, 604, 292)
        + label(380, 354, 'Windows Admin Center manages individual servers; Arc brings them under Azure policy, update, and monitoring planes.')
      )
    },

    'storage-migration-flow': {
      label: 'Storage Migration Service inventory, transfer, and cutover flow',
      svg: frame(760, 360,
        label(380, 24, 'Storage Migration Service moves data and identity, not just files')
        + box(18, 58, 150, 72, ['Source server', 'or NAS', 'SMB shares'], 'alt')
        + box(196, 58, 168, 72, ['Orchestrator', 'Windows Server', 'SMS role'], 'warn')
        + box(392, 58, 168, 72, ['Inventory', 'shares, users,', 'settings'], '')
        + box(588, 58, 154, 72, ['Transfer', 'data and ACLs', 'to destination'], '')
        + box(196, 176, 168, 72, ['Proxy service', 'optional for', 'credential access'], '')
        + box(392, 176, 168, 72, ['Destination', 'Windows Server', 'or Azure VM'], 'warn')
        + box(588, 176, 154, 72, ['Cutover', 'swap IP and name', 'retire source'], '')
        + box(196, 286, 546, 44, ['The destination takes over the source identity at cutover, so clients keep the same UNC path'], '')
        + arrow(168, 94, 196, 94)
        + arrow(364, 94, 392, 94)
        + arrow(560, 94, 588, 94)
        + arrow(476, 130, 476, 176)
        + arrow(364, 212, 392, 212)
        + arrow(560, 212, 588, 212)
        + arrow(280, 130, 280, 176, { dashed: true })
        + label(380, 348, 'SMS is for one-off migrations; Azure File Sync is for ongoing hybrid synchronization.')
      )
    },

    'azure-file-sync': {
      label: 'Azure File Sync sync group with cloud endpoint and server endpoints',
      svg: frame(760, 380,
        label(380, 24, 'One Azure file share, many caching servers, one namespace')
        + box(18, 62, 164, 76, ['File server A', 'server endpoint', 'full or tiered'], 'alt')
        + box(18, 176, 164, 76, ['File server B', 'server endpoint', 'branch cache'], 'alt')
        + box(18, 290, 164, 50, ['Branch office', 'local reads and writes'], 'alt')
        + box(224, 118, 172, 86, ['Azure File Sync', 'agent and', 'sync service'], 'warn')
        + box(438, 118, 150, 86, ['Sync group', 'cloud endpoint', 'plus server endpoints'], 'warn')
        + box(630, 118, 112, 86, ['Azure file', 'share', 'SMB or REST'], '')
        + box(224, 252, 364, 62, ['Cloud tiering leaves hot files local and replaces cold files with reparse points'], '')
        + arrow(182, 100, 224, 140)
        + arrow(182, 214, 224, 178)
        + arrow(182, 300, 224, 204)
        + arrow(396, 161, 438, 161)
        + arrow(588, 161, 630, 161)
        + arrow(686, 204, 588, 252, { dashed: true, back: true })
        + label(380, 366, 'Deleting a server endpoint does not delete the cloud share; deleting the sync group changes the topology.')
      )
    },

    'failover-cluster': {
      label: 'Windows Server failover cluster with nodes, shared storage, and clustered roles',
      svg: frame(760, 390,
        label(380, 24, 'A failover cluster is a group of independent servers acting as one')
        + box(18, 54, 160, 66, ['Node 1', 'Windows Server'], 'alt')
        + box(196, 54, 160, 66, ['Node 2', 'Windows Server'], 'alt')
        + box(374, 54, 160, 66, ['Node 3', 'optional witness'], 'alt')
        + box(566, 54, 176, 66, ['Cluster service', 'heartbeat and', 'health checks'], 'warn')
        + box(18, 160, 160, 76, ['Shared storage', 'SAN, S2D,', 'or CSV'], '')
        + box(196, 160, 160, 76, ['Cluster network', 'name and IP', 'client access'], 'warn')
        + box(374, 160, 160, 76, ['Quorum', 'witness vote', 'keeps majority'], '')
        + box(566, 160, 176, 76, ['Clustered roles', 'VMs, file server,', 'SQL, DHCP'], '')
        + box(18, 270, 338, 64, ['Failover moves the role and its network identity to another node'], '')
        + box(374, 270, 368, 64, ['Live migration moves a running VM with no downtime; quick migration saves state'], '')
        + arrow(178, 87, 196, 87)
        + arrow(356, 87, 374, 87)
        + arrow(534, 87, 566, 87)
        + arrow(178, 198, 196, 198)
        + arrow(356, 198, 374, 198)
        + arrow(534, 198, 566, 198)
        + arrow(654, 120, 654, 160, { dashed: true })
        + label(380, 370, 'A cluster is not a load balancer: it provides availability through ownership of a role, not request distribution.')
      )
    },

    'quorum-models': {
      label: 'Failover cluster quorum models and witness choices',
      svg: frame(760, 400,
        label(380, 24, 'Quorum is the vote threshold that keeps the cluster running')
        + box(18, 52, 220, 76, ['Node majority', 'odd number of nodes', 'no witness'], 'warn')
        + box(18, 148, 220, 76, ['Node and disk witness', 'shared disk witness', 'same site'], '')
        + box(18, 244, 220, 76, ['Node and file share', 'witness', 'SMB 3.0 share'], '')
        + box(18, 340, 220, 50, ['Node and cloud witness', 'Azure storage account'], '')
        + box(278, 52, 200, 76, ['Best for', 'even node counts', 'and multi-site'], '')
        + box(278, 148, 200, 76, ['Avoid for', 'stretched clusters', 'and Azure'], '')
        + box(278, 244, 200, 76, ['Requires', 'SMB share and', 'permissions'], '')
        + box(278, 340, 200, 50, ['Needs outbound', 'HTTPS to Azure'], '')
        + box(514, 52, 228, 76, ['Dynamic quorum', 'adjusts votes as', 'nodes go offline'], '')
        + box(514, 148, 228, 76, ['Two-node cluster', 'needs a witness;', 'one vote is not majority'], 'warn')
        + box(514, 244, 228, 76, ['Witness is a tie', 'breaker, not a', 'data copy'], '')
        + box(514, 340, 228, 50, ['Validate with', 'Test-Cluster first'], '')
        + label(380, 392, 'Losing quorum stops the cluster service; it does not corrupt the role data.')
      )
    },

    'storage-replica': {
      label: 'Storage Replica block-level replication between volumes or clusters',
      svg: frame(760, 370,
        label(380, 24, 'Storage Replica copies blocks, not files, and can be synchronous or asynchronous')
        + box(18, 58, 168, 78, ['Source server', 'or site', 'replicated volume'], 'alt')
        + box(216, 58, 150, 78, ['Source log', 'write ordering', 'and staging'], 'warn')
        + box(396, 58, 150, 78, ['Replication', 'SMB 3.1.1', 'TCP 445'], 'warn')
        + box(576, 58, 166, 78, ['Destination log', 'and volume', 'crash consistent'], '')
        + box(18, 176, 168, 72, ['Synchronous', 'zero data loss', 'same site latency'], '')
        + box(216, 176, 150, 72, ['Asynchronous', 'RPO by lag', 'long distance'], '')
        + box(396, 176, 150, 72, ['Stretch cluster', 'automatic failover', 'shared namespace'], '')
        + box(576, 176, 166, 72, ['Server to server', 'manual or scripted', 'failover'], '')
        + box(18, 284, 724, 48, ['Replication is not backup: a deleted or encrypted block replicates too, so keep independent recovery points'], '')
        + arrow(186, 97, 216, 97)
        + arrow(366, 97, 396, 97)
        + arrow(546, 97, 576, 97)
        + arrow(102, 136, 102, 176, { dashed: true })
        + arrow(291, 136, 291, 176, { dashed: true })
        + arrow(471, 136, 471, 176, { dashed: true })
        + arrow(659, 136, 659, 176, { dashed: true })
        + label(380, 360, 'Storage Replica protects volumes; Hyper-V Replica protects a VM and its configuration.')
      )
    },

    'asr-dr': {
      label: 'Azure Site Recovery replication, recovery plan, and failover path',
      svg: frame(760, 390,
        label(380, 24, 'Site Recovery orchestrates replication and an ordered recovery plan')
        + box(18, 54, 160, 74, ['Protected source', 'Hyper-V, VMware,', 'or physical'], 'alt')
        + box(202, 54, 160, 74, ['Mobility service', 'or provider', 'continuous copy'], 'warn')
        + box(386, 54, 154, 74, ['Cache storage', 'account', 'per source'], '')
        + box(564, 54, 178, 74, ['Recovery Services', 'vault', 'policy and RPO'], 'warn')
        + box(202, 168, 160, 74, ['Recovery site', 'Azure or', 'secondary DC'], '')
        + box(386, 168, 154, 74, ['Recovery plan', 'groups and', 'scripts'], '')
        + box(564, 168, 178, 74, ['Test failover', 'isolated network', 'no production impact'], '')
        + box(202, 282, 540, 56, ['Failback reverses replication after the primary site is healthy; reprotect first, then fail back'], '')
        + arrow(178, 91, 202, 91)
        + arrow(362, 91, 386, 91)
        + arrow(540, 91, 564, 91)
        + arrow(282, 128, 282, 168, { dashed: true })
        + arrow(362, 205, 386, 205)
        + arrow(540, 205, 564, 205)
        + arrow(653, 128, 653, 168, { dashed: true })
        + label(380, 370, 'Backup restores a point in time; Site Recovery brings up a running workload at the recovery site.')
      )
    }
  };

  window.DIAGRAMS = DIAGRAMS;
  window.EXAM_DIAGRAMS = DIAGRAMS;
})();
