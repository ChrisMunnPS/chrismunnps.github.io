/* AZ-305 architecture diagram library - inline SVG, works from file:// */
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
    'hub-spoke': {
      label: 'Hub and spoke network with shared services and an Azure Firewall in the hub',
      svg: frame(760, 400,
        label(380, 24, 'One hub owns shared connectivity; spokes own their workloads')
        + box(250, 44, 260, 96, ['Hub VNet', 'Azure Firewall · VPN/ER gateway', 'DNS · shared services'], 'warn')
        + box(20, 196, 210, 82, ['Production spoke', 'app and data subnets', 'NSG + UDR to firewall'], 'alt')
        + box(275, 196, 210, 82, ['Development spoke', 'isolated workload', 'NSG + UDR to firewall'], 'alt')
        + box(530, 196, 210, 82, ['Test spoke', 'short-lived workloads', 'NSG + UDR to firewall'], 'alt')
        + arrow(380, 140, 380, 166)
        + arrow(380, 166, 125, 196)
        + arrow(380, 166, 380, 196)
        + arrow(380, 166, 635, 196)
        + label(380, 180, 'VNet peering', 'dg-lbl')
        + box(250, 312, 260, 62, ['On-premises or internet', 'ExpressRoute / VPN / public edge'], '')
        + arrow(380, 312, 380, 140, { back: true })
        + label(380, 392, 'Spokes never route to each other directly; the hub controls inspection and shared name resolution.')
      )
    },
    'global-web': {
      label: 'Global web architecture with Front Door, regional Application Gateways, and regional services',
      svg: frame(760, 410,
        label(380, 24, 'Global entry point, regional application stacks')
        + box(300, 44, 160, 58, ['Users', 'worldwide'], 'alt')
        + box(245, 130, 270, 70, ['Azure Front Door', 'global anycast · WAF · cache'], 'warn')
        + arrow(380, 102, 380, 130)
        + box(30, 238, 300, 70, ['Region A', 'Application Gateway + WAF'], 'alt')
        + box(430, 238, 300, 70, ['Region B', 'Application Gateway + WAF'], 'alt')
        + arrow(315, 200, 180, 238)
        + arrow(445, 200, 580, 238)
        + box(60, 336, 240, 54, ['App Service / AKS', 'zone-redundant'], '')
        + box(460, 336, 240, 54, ['App Service / AKS', 'zone-redundant'], '')
        + arrow(180, 308, 180, 336)
        + arrow(580, 308, 580, 336)
        + label(380, 404, 'Front Door fails over between regions; Application Gateway provides regional path routing and WAF policy.')
      )
    },
    'hybrid-connectivity': {
      label: 'Hybrid connectivity from on-premises through ExpressRoute into an Azure hub and spokes',
      svg: frame(760, 400,
        label(380, 24, 'Private, predictable connectivity to Azure')
        + box(24, 60, 180, 90, ['On-premises', 'ERP · factories', 'domain controllers'], 'alt')
        + box(250, 60, 220, 90, ['ExpressRoute circuit', 'private peering', 'or site-to-site VPN'], 'warn')
        + box(520, 60, 216, 90, ['Azure hub VNet', 'GatewaySubnet', 'firewall and DNS'], '')
        + arrow(204, 105, 250, 105)
        + arrow(470, 105, 520, 105)
        + box(40, 230, 200, 80, ['Production spoke', 'private workload'], 'alt')
        + box(280, 230, 200, 80, ['Shared services', 'identity and management'], 'alt')
        + box(520, 230, 200, 80, ['Development spoke', 'isolated workload'], 'alt')
        + arrow(628, 150, 628, 230)
        + arrow(628, 230, 380, 270, { dashed: true })
        + arrow(628, 230, 140, 270, { dashed: true })
        + label(380, 372, 'ExpressRoute is private and does not traverse the public internet; VPN is the encrypted internet fallback.')
      )
    },
    'multi-region': {
      label: 'Multi-region active-passive design with replication and a global traffic manager',
      svg: frame(760, 410,
        label(380, 24, 'Survive a complete regional failure')
        + box(285, 44, 190, 54, ['Front Door / Traffic Manager', 'health probes'], 'warn')
        + box(30, 140, 300, 220, ['Primary region', 'App Service / AKS', 'Azure SQL primary', 'GRS or GZRS storage'], 'alt')
        + box(430, 140, 300, 220, ['Secondary region', 'App Service / AKS', 'Azure SQL secondary', 'replicated storage'], 'alt')
        + arrow(330, 250, 430, 250, { back: true })
        + label(380, 240, 'async replication')
        + arrow(330, 288, 430, 288, { dashed: true })
        + label(380, 278, 'backup copy')
        + arrow(380, 98, 180, 140)
        + arrow(380, 98, 580, 140)
        + label(180, 124, 'priority', 'dg-lbl')
        + label(580, 124, 'standby', 'dg-lbl')
        + label(380, 392, 'RPO is set by replication; RTO is set by detection, failover automation, and the recovery plan.')
      )
    },
    'private-connectivity': {
      label: 'Private endpoint connectivity from an application subnet to a platform data service',
      svg: frame(760, 380,
        label(380, 24, 'No public data-plane endpoint')
        + box(22, 60, 210, 84, ['Application', 'App Service VNet integration', 'or VM in a subnet'], 'alt')
        + box(270, 60, 210, 84, ['Private endpoint', 'private IP in the subnet'], 'warn')
        + box(518, 60, 220, 84, ['Azure SQL / Storage', 'public network access disabled'], '')
        + arrow(232, 102, 270, 102)
        + arrow(480, 102, 518, 102)
        + box(270, 222, 210, 70, ['Private DNS zone', 'privatelink.*'], 'alt')
        + arrow(375, 144, 375, 222, { dashed: true })
        + label(375, 214, 'name resolution')
        + label(380, 344, 'Service endpoints extend the VNet identity to a public endpoint; private endpoints give the service a private IP.')
      )
    },
    'secure-app': {
      label: 'Secure application path with WAF, App Gateway, App Service, private endpoint, and Key Vault',
      svg: frame(760, 430,
        label(380, 24, 'Defence in depth from the edge to the data layer')
        + box(28, 54, 150, 64, ['Users'], 'alt')
        + box(206, 54, 150, 64, ['Front Door WAF', 'DDoS + bot rules'], 'warn')
        + box(384, 54, 160, 64, ['Application Gateway', 'TLS termination'], 'warn')
        + box(572, 54, 160, 64, ['App Service', 'managed identity'], '')
        + arrow(178, 86, 206, 86)
        + arrow(356, 86, 384, 86)
        + arrow(544, 86, 572, 86)
        + box(572, 184, 160, 70, ['Private endpoint', 'Azure SQL / Storage'], 'alt')
        + arrow(652, 118, 652, 184)
        + box(330, 184, 190, 70, ['Key Vault', 'secrets and certificates'], 'alt')
        + arrow(572, 219, 520, 219)
        + box(28, 300, 220, 80, ['Microsoft Defender for Cloud', 'secure score + recommendations'], '')
        + box(290, 300, 210, 80, ['Azure Monitor', 'logs, metrics, alerts'], '')
        + box(540, 300, 190, 80, ['Microsoft Entra ID', 'Conditional Access'], '')
        + arrow(138, 300, 138, 118, { dashed: true })
        + label(380, 410, 'Each layer enforces a different control; no single service protects the whole path.')
      )
    },
    'identity-architecture': {
      label: 'Identity architecture from AD DS through Entra Connect to Microsoft Entra ID',
      svg: frame(760, 390,
        label(380, 24, 'One identity, two control planes')
        + box(24, 64, 190, 88, ['On-premises AD DS', 'users and groups', 'domain controllers'], 'alt')
        + box(270, 64, 220, 88, ['Entra Connect Sync', 'or Cloud Sync', 'PHS · PTA · federation'], 'warn')
        + box(546, 64, 190, 88, ['Microsoft Entra ID', 'tenant identity plane'], '')
        + arrow(214, 108, 270, 108)
        + arrow(490, 108, 546, 108)
        + box(24, 226, 190, 80, ['B2B collaboration', 'guest users'], 'alt')
        + box(270, 226, 220, 80, ['Conditional Access', 'PIM · Identity Protection'], 'alt')
        + box(546, 226, 190, 80, ['Azure subscriptions', 'RBAC and Azure Policy'], '')
        + arrow(546, 152, 640, 226)
        + arrow(490, 266, 546, 266, { back: true })
        + arrow(214, 266, 270, 266)
        + label(380, 366, 'Authentication method choice decides whether cloud sign-in survives an on-premises outage.')
      )
    },
    'storage-redundancy': {
      label: 'Storage redundancy from LRS through ZRS, GRS, and GZRS',
      svg: frame(760, 420,
        label(380, 24, 'Copies, zones, and regions')
        + box(20, 52, 170, 92, ['LRS', '3 copies in one', 'datacentre'], 'alt')
        + box(206, 52, 170, 92, ['ZRS', '3 copies across', 'availability zones'], 'alt')
        + box(392, 52, 170, 92, ['GRS', 'LRS in primary +', 'secondary region'], 'warn')
        + box(578, 52, 162, 92, ['GZRS', 'ZRS in primary +', 'secondary region'], 'warn')
        + box(20, 206, 170, 92, ['RA-GRS', 'read access to the', 'secondary region'], '')
        + box(206, 206, 170, 92, ['RA-GZRS', 'read access +', 'zone redundancy'], '')
        + box(392, 206, 348, 92, ['Choose by failure domain', 'disk or file share: LRS/ZRS', 'regional disaster: GRS/GZRS'], '')
        + label(380, 350, 'Synchronous copies protect against a zone or disk failure; asynchronous copies protect against a region failure.')
        + label(380, 374, 'RA options allow read-only access at the secondary endpoint, but not automatic failover.')
        + label(380, 404, 'Azure Files, Blob Storage, and managed disks support different subsets of these options.')
      )
    },
    'governance-hierarchy': {
      label: 'Governance hierarchy from tenant root through management groups, subscriptions and resource groups',
      svg: frame(760, 410,
        label(380, 24, 'Policy and role assignments inherit downward')
        + box(280, 48, 200, 54, ['Tenant root group', 'one baseline'], 'warn')
        + box(40, 142, 200, 72, ['Platform group', 'identity · connectivity'], 'alt')
        + box(280, 142, 200, 72, ['Landing zone group', 'production workloads'], 'alt')
        + box(520, 142, 200, 72, ['Sandbox group', 'experiments'], 'alt')
        + arrow(380, 102, 140, 142)
        + arrow(380, 102, 380, 142)
        + arrow(380, 102, 620, 142)
        + box(40, 254, 200, 62, ['Subscription', 'per environment'], '')
        + box(280, 254, 200, 62, ['Subscription', 'per business unit'], '')
        + box(520, 254, 200, 62, ['Subscription', 'per project'], '')
        + arrow(140, 214, 140, 254)
        + arrow(380, 214, 380, 254)
        + arrow(620, 214, 620, 254)
        + box(280, 346, 200, 46, ['Resource groups', 'locks at this scope'], 'alt')
        + arrow(380, 316, 380, 346)
        + label(380, 404, 'Assign once at the highest scope that is true for every child; use exemptions sparingly.')
      )
    },
    'traffic-distribution': {
      label: 'Choosing between Front Door, Traffic Manager, Application Gateway and Load Balancer',
      svg: frame(760, 410,
        label(380, 24, 'Match the service to the layer and the failure scope')
        + box(20, 52, 160, 86, ['Azure Front Door', 'global HTTP(S)', 'WAF · CDN · failover'], 'warn')
        + box(200, 52, 160, 86, ['Traffic Manager', 'global DNS', 'any protocol or endpoint'], 'warn')
        + box(380, 52, 160, 86, ['Application Gateway', 'regional HTTP(S)', 'path routing · WAF'], 'alt')
        + box(560, 52, 180, 86, ['Load Balancer', 'regional L4', 'TCP/UDP · HA ports'], 'alt')
        + arrow(100, 138, 100, 190)
        + arrow(280, 138, 280, 190)
        + arrow(460, 138, 460, 190)
        + arrow(650, 138, 650, 190)
        + box(20, 190, 160, 72, ['Multi-region apps', 'cache and accelerate'], '')
        + box(200, 190, 160, 72, ['Global non-HTTP', 'or non-Azure endpoints'], '')
        + box(380, 190, 160, 72, ['Regional web tier', 'TLS and URL rules'], '')
        + box(560, 190, 180, 72, ['Private or public L4', 'VM and container ports'], '')
        + box(160, 310, 440, 56, ['They compose', 'Front Door → App Gateway → Load Balancer'], 'alt')
        + label(380, 398, 'Layer 7 global, layer 7 regional, layer 4 regional: pick the outermost tier that must fail over.')
      )
    },
    'data-platform': {
      label: 'Choosing an Azure data platform for operational, analytical and globally distributed workloads',
      svg: frame(760, 420,
        label(380, 24, 'Start with the access pattern, then the consistency model')
        + box(20, 54, 220, 100, ['Operational relational', 'Azure SQL Database', 'SQL Managed Instance'], 'alt')
        + box(270, 54, 220, 100, ['Operational NoSQL', 'Cosmos DB', 'multi-region writes'], 'warn')
        + box(520, 54, 220, 100, ['Analytical', 'Synapse Analytics', 'Data Lake · Fabric'], 'alt')
        + box(20, 210, 220, 80, ['Single database', 'serverless or provisioned'], '')
        + box(270, 210, 220, 80, ['Five consistency levels', 'strong to eventual'], '')
        + box(520, 210, 220, 80, ['Batch and streaming', 'dedicated or serverless SQL'], '')
        + box(160, 330, 440, 58, ['Data Factory or Synapse pipelines', 'orchestrate movement and transformation'], 'alt')
        + label(380, 408, 'OLTP and OLAP are different designs; do not force one engine to serve both without a reason.')
      )
    },
    'zero-trust': {
      label: 'Zero Trust controls across identity, devices, applications, data, infrastructure and network',
      svg: frame(760, 420,
        label(380, 24, 'Verify explicitly, use least privilege, assume breach')
        + box(270, 48, 220, 54, ['Policy engine', 'Conditional Access'], 'warn')
        + box(24, 146, 168, 78, ['Identity', 'MFA · PIM · risk'], 'alt')
        + box(204, 146, 168, 78, ['Devices', 'compliance · Intune'], 'alt')
        + box(384, 146, 168, 78, ['Applications', 'SSO · app proxy'], 'alt')
        + box(564, 146, 172, 78, ['Data', 'labels · encryption'], 'alt')
        + arrow(380, 102, 108, 146)
        + arrow(380, 102, 288, 146)
        + arrow(380, 102, 468, 146)
        + arrow(380, 102, 650, 146)
        + box(24, 272, 168, 78, ['Infrastructure', 'JIT · patching'], '')
        + box(204, 272, 168, 78, ['Network', 'segmentation · firewall'], '')
        + box(384, 272, 352, 78, ['Telemetry and response', 'Defender · Sentinel · Monitor'], '')
        + label(380, 390, 'No single control is trusted; every request is evaluated with the signals available at that moment.')
      )
    }
  };

  window.DIAGRAMS = DIAGRAMS;
  window.EXAM_DIAGRAMS = DIAGRAMS;
})();
