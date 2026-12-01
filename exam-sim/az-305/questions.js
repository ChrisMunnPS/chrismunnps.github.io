// AZ-305 Exam Simulator - question bank
// Generated from sources/*.md by tools/build-questions.mjs. Do not edit by hand.
window.CASE_STUDIES = [
  {
    "id": "contoso-retail",
    "title": "Contoso Global Retail Platform",
    "html": "<h4>Background</h4>\n<p>Contoso operates a global e-commerce platform with 25 million customers in 60 countries. The platform runs in Azure across three regions and multiple subscriptions managed by separate product teams. Peak traffic is driven by regional campaigns, and the business cannot predict which region will grow fastest.</p>\n<h4>Current environment</h4>\n<ul><li>A storefront web tier, an order API, and a product catalogue.</li><li>The catalogue is read-heavy but must accept supplier updates in every region.</li><li>Product images are served to customers worldwide and are large.</li><li>Customer accounts are created on the storefront; many customers prefer social sign-in.</li><li>Governance is inconsistent because each product team creates subscriptions independently.</li></ul>\n<h4>Requirements</h4>\n<ul><li>Global low-latency access and automatic regional failover.</li><li>Regional resilience with no manual intervention for a single region loss.</li><li>Secure customer identity without creating a separate password for every shopper.</li><li>Consistent governance and cost reporting across product teams.</li><li>Lowest reasonable cost for image delivery without sacrificing availability.</li></ul>"
  },
  {
    "id": "fabrikam-merger",
    "title": "Fabrikam Enterprise Merger",
    "html": "<h4>Background</h4>\n<p>Fabrikam is merging with a smaller logistics firm. Each organisation has its own Microsoft Entra tenant, subscriptions, and identity system. The combined company must collaborate on shared applications while keeping each organisation's legal and administrative boundary during the transition.</p>\n<h4>Current environment</h4>\n<ul><li>Fabrikam has 12,000 users and 40 subscriptions; the acquired firm has 1,800 users and 8 subscriptions.</li><li>Both use Microsoft 365 and Teams.</li><li>Several applications will be shared during the transition and then consolidated.</li><li>Each organisation has its own help desk and security operations team.</li><li>Leadership wants central visibility without forcing an immediate tenant merge.</li></ul>\n<h4>Requirements</h4>\n<ul><li>Cross-company collaboration with each organisation's own credentials.</li><li>Controlled, time-bound access to shared applications.</li><li>Central governance and security visibility across both estates.</li><li>Minimal disruption to existing identities during the merger.</li><li>A path to consolidate identity later without re-creating every account.</li></ul>"
  },
  {
    "id": "tailwind-financial",
    "title": "Tailwind Financial Services",
    "html": "<h4>Background</h4>\n<p>Tailwind Financial Services processes payment card data and is subject to PCI DSS and regional data residency rules. The company runs a customer portal, a payment API, and a reporting platform in Azure. Regulators require strong key protection, auditable access, and proven recovery.</p>\n<h4>Current environment</h4>\n<ul><li>The portal and API run in two Azure regions.</li><li>Card data is stored in Azure SQL and must be encrypted with customer-controlled keys.</li><li>A security operations team monitors the estate from a central workspace.</li><li>The reporting platform reads production data and is used by external auditors.</li><li>The company has a 15-minute RPO and a one-hour RTO for the payment API.</li></ul>\n<h4>Requirements</h4>\n<ul><li>FIPS 140-2 Level 3 key protection for the card-data encryption keys.</li><li>Private data paths and no public database endpoint.</li><li>Continuous compliance evidence for PCI DSS.</li><li>Automated containment when a compromised account is detected.</li><li>Tested recovery that meets the RPO and RTO.</li></ul>"
  },
  {
    "id": "woodgrove-manufacturing",
    "title": "Woodgrove Global Manufacturing",
    "html": "<h4>Background</h4>\n<p>Woodgrove operates 80 manufacturing sites worldwide. Factory systems run on-premises, the ERP platform is being migrated to Azure, and the company wants central management of both Azure and on-premises servers. Several sites have unreliable internet connectivity and strict latency requirements for shop-floor systems.</p>\n<h4>Current environment</h4>\n<ul><li>80 sites connected through a mix of MPLS and internet links.</li><li>Factory historians and shop-floor applications must remain on-premises.</li><li>ERP will run in Azure across two regions.</li><li>File servers at each site hold large CAD and production files.</li><li>A small central IT team manages the estate.</li></ul>\n<h4>Requirements</h4>\n<ul><li>Private, resilient connectivity between sites and Azure.</li><li>Secure remote administration without exposing management ports.</li><li>Central policy and patching for on-premises and Azure servers.</li><li>Low-latency access to frequently used files at each site.</li><li>Recovery for ERP that meets a four-hour RTO.</li></ul>"
  }
];

window.QUESTIONS = [
  {
    "id": 1,
    "domain": "identity",
    "topic": "Management group hierarchy for delegated administration",
    "stem": "A company has 30 Azure subscriptions across five business units. The platform team must enforce one policy baseline, while each business unit administers its own subscriptions. What should you design?",
    "options": [
      {
        "letter": "A",
        "text": "One subscription per business unit with subscription-level policy only"
      },
      {
        "letter": "B",
        "text": "A management group per business unit beneath the tenant root, with the baseline assigned at the root"
      },
      {
        "letter": "C",
        "text": "A resource group per business unit inside each subscription, with policy assigned per group"
      },
      {
        "letter": "D",
        "text": "A tag per business unit and an alert rule that reports drift"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Management groups sit above subscriptions, so a policy or role assignment made at the tenant root or at a business-unit management group inherits to every subscription and resource beneath it. That gives the platform team one baseline at the root and delegated administration inside each business-unit branch. Resource groups are too low a scope for subscription-wide enforcement, and tags report ownership but do not enforce configuration.\n\nExam tip: Policy and RBAC inherit downward; assign at the highest scope where the rule is true for every child.",
    "source": "Design governance - Management groups",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "governance",
      "identity"
    ]
  },
  {
    "id": 2,
    "domain": "identity",
    "topic": "Azure Policy versus role-based access control",
    "stem": "An architect must prevent developers from creating public IP addresses while still allowing them to deploy virtual machines. Which control should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A resource lock on the production resource group"
      },
      {
        "letter": "B",
        "text": "A custom RBAC role that omits the virtual machine write action"
      },
      {
        "letter": "C",
        "text": "A Conditional Access policy that blocks the Azure portal"
      },
      {
        "letter": "D",
        "text": "An Azure Policy definition with a deny effect on public IP resources"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Azure Policy evaluates resource properties and can deny a create or update request that violates a rule, so a deny effect on public IP addresses blocks that resource type without removing the VM permissions developers need. RBAC controls which operations a principal can perform, not the shape of the resource, and a read-only lock would block all changes in the group. Conditional Access controls sign-in, not resource creation.\n\nExam tip: RBAC answers who can act; Azure Policy answers what they are allowed to create.",
    "source": "Design governance - Azure Policy",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "governance",
      "identity"
    ]
  },
  {
    "id": 3,
    "domain": "identity",
    "topic": "Hybrid authentication that survives a datacentre outage",
    "stem": "A company must let users sign in to Microsoft 365 during a datacentre outage and wants no on-premises authentication dependency in the sign-in path. Which method should it use?",
    "options": [
      {
        "letter": "A",
        "text": "Password hash synchronisation"
      },
      {
        "letter": "B",
        "text": "Active Directory Federation Services with a web application proxy"
      },
      {
        "letter": "C",
        "text": "Certificate-based authentication only"
      },
      {
        "letter": "D",
        "text": "Pass-through authentication with three agents"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Password hash synchronisation stores a hash of the on-premises password hash in Microsoft Entra ID, so Entra ID validates the sign-in in the cloud and an on-premises outage does not stop authentication. Pass-through authentication and federation both call back to on-premises infrastructure during sign-in, so each still depends on the datacentre being reachable. Certificate-based authentication complements password sign-in but does not remove that dependency for every user.\n\nExam tip: If cloud sign-in must work while the WAN is down, choose password hash synchronisation.",
    "source": "Design authentication and authorization solutions - Hybrid identity",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "identity",
      "continuity"
    ]
  },
  {
    "id": 4,
    "domain": "identity",
    "topic": "Central Log Analytics workspace design",
    "stem": "An operations team needs one place to query security and platform logs from 40 subscriptions, with different retention for security data. What should the architect recommend?",
    "options": [
      {
        "letter": "A",
        "text": "A Log Analytics workspace in each subscription with no sharing"
      },
      {
        "letter": "B",
        "text": "Azure Monitor metrics only, exported to a storage account"
      },
      {
        "letter": "C",
        "text": "A single workspace with a table-level retention plan for the security tables"
      },
      {
        "letter": "D",
        "text": "Application Insights for every workload and no workspace"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A central Log Analytics workspace gives one query surface and one RBAC boundary for logs collected from many subscriptions, and table-level retention plans let security tables keep data longer than operational tables. A workspace per subscription fragments queries and duplicates configuration. Application Insights is an application performance tool that stores telemetry in a workspace, not a replacement for platform log centralisation.\n\nExam tip: Centralise workspaces by access and retention needs, not by subscription count.",
    "source": "Design a solution to log and monitor Azure resources - Log Analytics workspaces",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "monitoring",
      "governance"
    ]
  },
  {
    "id": 5,
    "domain": "identity",
    "topic": "Reservation for a steady-state virtual machine workload",
    "stem": "A production workload runs the same 20 virtual machines continuously for three years and will not change size. Which purchasing option usually gives the lowest cost?",
    "options": [
      {
        "letter": "A",
        "text": "A three-year reserved instance for each VM size"
      },
      {
        "letter": "B",
        "text": "Spot virtual machines with eviction policy set to deallocate"
      },
      {
        "letter": "C",
        "text": "A savings plan for compute only"
      },
      {
        "letter": "D",
        "text": "Pay-as-you-go with autoscaling enabled"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A reserved instance for a known, steady VM size and region exchanges a one- or three-year commitment for a significant discount, and a three-year term gives the deepest rate when the workload truly will not change. Spot VMs are cheapest but can be evicted and are unsuitable for steady production. Savings plans are flexible across sizes and regions but usually discount less than a matching reserved instance.\n\nExam tip: Stable size and region favour a reservation; changing families favour a savings plan.",
    "source": "Design governance - Cost management",
    "level": "easy",
    "style": "architecture",
    "tags": [
      "cost",
      "compute"
    ]
  },
  {
    "id": 6,
    "domain": "identity",
    "topic": "Protecting a shared resource group from deletion",
    "stem": "A platform resource group contains shared DNS zones and must never be deleted, but owners still need to change records. Which control meets the requirement?",
    "options": [
      {
        "letter": "A",
        "text": "An Azure Policy audit effect on resource group deletion"
      },
      {
        "letter": "B",
        "text": "A deny policy on the Microsoft.Resources/deployments resource type"
      },
      {
        "letter": "C",
        "text": "A read-only role assignment for all administrators"
      },
      {
        "letter": "D",
        "text": "A CanNotDelete resource lock on the resource group"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A CanNotDelete lock prevents deletion of the resource group and its resources while still allowing authorised users to modify supported resources inside it. A read-only role would block the DNS record changes the owners need. An audit effect only records a violation, and a deny policy on deployments does not reliably protect existing resources from direct deletion.\n\nExam tip: Locks stop deletion or modification; policy shapes configuration; RBAC grants actions.",
    "source": "Design governance - Resource locks",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "governance",
      "identity"
    ]
  },
  {
    "id": 7,
    "domain": "identity",
    "topic": "External collaboration with guest accounts",
    "stem": "A partner company needs to access a shared Teams channel and a small set of Azure resources using its own credentials. The security team wants no duplicate passwords. Which capability should be designed?",
    "options": [
      {
        "letter": "A",
        "text": "A shared service account issued to the partner"
      },
      {
        "letter": "B",
        "text": "Microsoft Entra B2B collaboration with guest invitations and conditional access"
      },
      {
        "letter": "C",
        "text": "A separate tenant for the partner with directory synchronization"
      },
      {
        "letter": "D",
        "text": "Azure AD Domain Services trusts between the two forests"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "B2B collaboration invites partner users into the tenant as guests, and they authenticate with their home tenant credentials, so no second password is created. Conditional Access can then require MFA and compliant devices for guest access to Teams and Azure resources. A separate tenant adds administrative overhead, shared accounts remove accountability, and Entra Domain Services does not provide cross-company collaboration.\n\nExam tip: B2B collaboration for invited guests; B2B direct connect for shared Teams channels without a guest object.",
    "source": "Design authentication and authorization solutions - External identities",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "identity",
      "governance"
    ]
  },
  {
    "id": 8,
    "domain": "identity",
    "topic": "Pass-through authentication agent resilience",
    "stem": "A company chooses pass-through authentication and must avoid a single point of failure during a node outage. What should the architect specify?",
    "options": [
      {
        "letter": "A",
        "text": "At least three PTA agents across separate hosts and networks"
      },
      {
        "letter": "B",
        "text": "One PTA agent on the Entra Connect server with a standby SQL database"
      },
      {
        "letter": "C",
        "text": "Two PTA agents on the same domain controller"
      },
      {
        "letter": "D",
        "text": "A single agent plus password hash synchronisation disabled"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "PTA agents handle sign-in requests, so multiple agents on separate servers and network paths keep authentication available if one host or site fails. Microsoft recommends at least three agents for resilience. Two agents on the same domain controller share a failure domain, and disabling password hash synchronisation removes the cloud fallback that can keep sign-in working during an agent outage.\n\nExam tip: PTA availability is agent count and placement, not database redundancy.",
    "source": "Design authentication and authorization solutions - Pass-through authentication",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "identity",
      "continuity"
    ]
  },
  {
    "id": 9,
    "domain": "identity",
    "topic": "Cloud Sync for a simple multi-forest estate",
    "stem": "A company has three AD DS forests, simple attribute mappings, and no requirement for device or group writeback. It wants minimal sync infrastructure. Which synchronization option should it choose?",
    "options": [
      {
        "letter": "A",
        "text": "Federation with AD FS in each forest"
      },
      {
        "letter": "B",
        "text": "Entra Connect Sync in staging mode"
      },
      {
        "letter": "C",
        "text": "A separate Entra Connect server per forest"
      },
      {
        "letter": "D",
        "text": "Microsoft Entra Cloud Sync with lightweight agents"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Cloud Sync uses lightweight provisioning agents and is designed for simple multi-forest synchronization without the full Connector Space and metaverse administration of Connect Sync. With no advanced transformations or writeback requirements, it meets the need with less infrastructure. Multiple Connect Sync servers per forest add complexity and are not required for a supported multi-forest topology.\n\nExam tip: Cloud Sync for simple multi-forest sync; Connect Sync for complex rules, device writeback, or hybrid Exchange scenarios.",
    "source": "Design authentication and authorization solutions - Cloud Sync",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "identity",
      "governance"
    ]
  },
  {
    "id": 10,
    "domain": "identity",
    "topic": "Subscription vending for new business units",
    "stem": "An enterprise adds a new business unit every quarter. Each needs a subscription, standard networking, logging, and policy, with minimal manual effort. Which design should be implemented?",
    "options": [
      {
        "letter": "A",
        "text": "A subscription vending process driven by infrastructure as code and a landing zone template"
      },
      {
        "letter": "B",
        "text": "One shared subscription for all business units to avoid vending work"
      },
      {
        "letter": "C",
        "text": "A management group per application with no subscription standard"
      },
      {
        "letter": "D",
        "text": "A manual checklist that the new team follows after receiving owner rights"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Subscription vending packages the subscription request, management group placement, policy assignment, network peering, logging, and access model into a repeatable template. Infrastructure as code makes each new business unit consistent and auditable. A shared subscription removes the isolation boundary, and a manual checklist drifts over time.\n\nExam tip: A landing zone is a product, not a project; vend it with code and a standard management group.",
    "source": "Design governance - Subscription design",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "governance",
      "cost"
    ]
  },
  {
    "id": 11,
    "domain": "identity",
    "topic": "Deny effect versus audit effect in Azure Policy",
    "stem": "A policy assigned to a management group must block new storage accounts that allow public blob access, while existing accounts are reported for remediation. Which combination should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Disabled policy with a manual review process"
      },
      {
        "letter": "B",
        "text": "Deny for new resources and audit for existing resources in the same initiative"
      },
      {
        "letter": "C",
        "text": "A resource lock on all storage accounts"
      },
      {
        "letter": "D",
        "text": "Audit only, because deny cannot be used with storage accounts"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Azure Policy evaluates create and update requests, so a deny effect prevents new non-compliant storage accounts. Existing resources are not re-evaluated as create requests, so an audit effect in the same initiative records them for remediation. Using audit alone allows new violations, and a lock does not evaluate the public access property.\n\nExam tip: Deny shapes new resources; audit and remediation handle the existing estate.",
    "source": "Design governance - Azure Policy effects",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "governance",
      "security"
    ]
  },
  {
    "id": 12,
    "domain": "identity",
    "topic": "Tag inheritance for cost allocation",
    "stem": "A company requires every resource to carry the cost centre of its subscription, but application teams often forget to add the tag. Which design enforces the value with the least ongoing effort?",
    "options": [
      {
        "letter": "A",
        "text": "A tag default set in the Azure portal"
      },
      {
        "letter": "B",
        "text": "A monthly spreadsheet reconciliation"
      },
      {
        "letter": "C",
        "text": "A deny policy that blocks every resource without a tag"
      },
      {
        "letter": "D",
        "text": "A modify policy that inherits the subscription tag and remediates untagged resources"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A modify effect can add or inherit a tag from the subscription or resource group and can remediate existing resources through a remediation task. That keeps cost allocation accurate without blocking deployments. A deny policy would stop teams from working whenever they forget the tag, and portal defaults are not enforced for deployments made by code.\n\nExam tip: Use modify plus remediation for tags that must exist; reserve deny for values that must never be wrong.",
    "source": "Design governance - Tagging strategies",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "governance",
      "cost"
    ]
  },
  {
    "id": 13,
    "domain": "identity",
    "topic": "Alert routing with action groups",
    "stem": "An operations team wants critical alerts to page the on-call engineer, while warning alerts go to a shared mailbox. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "A single email alert for all severities"
      },
      {
        "letter": "B",
        "text": "Two Log Analytics workspaces, one per severity"
      },
      {
        "letter": "C",
        "text": "An Azure Policy that tags alerts by severity"
      },
      {
        "letter": "D",
        "text": "Two action groups with different notification receivers, referenced by severity"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Action groups define who is notified and how, such as email, SMS, voice, webhook, or an incident management connector. Referencing a paging action group from critical alerts and a mailbox action group from warning alerts routes each severity correctly without duplicating the alert rule logic. Workspaces do not route notifications, and policy does not manage alert delivery.\n\nExam tip: Alert rule decides when; action group decides who and how.",
    "source": "Design a solution to log and monitor Azure resources - Alerts",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "monitoring",
      "governance"
    ]
  },
  {
    "id": 14,
    "domain": "identity",
    "topic": "Savings plan for a changing compute estate",
    "stem": "A company runs a mix of VM sizes and plans to change families over the next two years. It wants a discount without locking to a specific size or region. Which option fits best?",
    "options": [
      {
        "letter": "A",
        "text": "Pay-as-you-go with no commitment"
      },
      {
        "letter": "B",
        "text": "A three-year reserved instance per current VM size"
      },
      {
        "letter": "C",
        "text": "Spot VMs for all production workloads"
      },
      {
        "letter": "D",
        "text": "A one-year compute savings plan"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A compute savings plan commits to an hourly spend and applies the discount across VM families, sizes, and regions, which suits an estate that will change shape. A reserved instance is tied to a specific size and region and can become stranded after a redesign. Spot VMs are unsuitable for production workloads that must stay running, and pay-as-you-go forgoes the discount entirely.\n\nExam tip: Stable shape favours reservations; evolving shape favours savings plans.",
    "source": "Design governance - Cost optimization",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "cost",
      "compute"
    ]
  },
  {
    "id": 15,
    "domain": "identity",
    "topic": "Cross-tenant access settings for a partner tenant",
    "stem": "A company must allow users from one partner tenant to access its applications, require MFA from that tenant, and block all other external tenants. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A cross-tenant access policy with inbound trust and a tenant-specific B2B setting"
      },
      {
        "letter": "B",
        "text": "A guest invitation for every partner user with no conditions"
      },
      {
        "letter": "C",
        "text": "Disable external collaboration for the whole tenant"
      },
      {
        "letter": "D",
        "text": "A conditional access policy that blocks all guest users"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Cross-tenant access settings let the resource tenant define inbound and outbound collaboration per partner tenant, including whether to trust the partner's MFA claims and which users may be invited. A tenant-specific setting allows the approved partner while the default policy blocks other tenants. Individual invitations without conditions do not enforce MFA trust, and blocking all guests would also block the partner.\n\nExam tip: Cross-tenant access settings are the policy boundary; B2B invitations are the access grant.",
    "source": "Design authentication and authorization solutions - Cross-tenant access",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "identity",
      "security"
    ]
  },
  {
    "id": 16,
    "domain": "identity",
    "topic": "B2B direct connect for shared Teams channels",
    "stem": "Two organisations want their employees to collaborate in a shared Teams channel without creating guest accounts in each other's directories. Which capability should be designed?",
    "options": [
      {
        "letter": "A",
        "text": "Directory synchronization between the two tenants"
      },
      {
        "letter": "B",
        "text": "A shared service account in both tenants"
      },
      {
        "letter": "C",
        "text": "B2B collaboration with guest invitations"
      },
      {
        "letter": "D",
        "text": "B2B direct connect with a mutual trust relationship"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "B2B direct connect supports shared channels where users from both organisations work in Teams without a guest account in the other tenant. It depends on a mutual configuration between the tenants and on cross-tenant access settings. B2B collaboration creates guest objects, shared accounts lose accountability, and tenant-to-tenant directory synchronization is not a supported collaboration model.\n\nExam tip: Shared channels use B2B direct connect; guest access to a team uses B2B collaboration.",
    "source": "Design authentication and authorization solutions - B2B direct connect",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "identity",
      "governance"
    ]
  },
  {
    "id": 17,
    "domain": "identity",
    "topic": "Federation versus password hash synchronisation trade-off",
    "stem": "A regulator requires authentication to occur on-premises, but the business also wants sign-in to continue during a WAN outage. Which statement should guide the design?",
    "options": [
      {
        "letter": "A",
        "text": "Federation meets the on-premises requirement but needs a resilient farm and a fallback plan for outage sign-in"
      },
      {
        "letter": "B",
        "text": "Pass-through authentication keeps passwords on-premises and survives a full WAN outage"
      },
      {
        "letter": "C",
        "text": "Federation meets both requirements without additional design work"
      },
      {
        "letter": "D",
        "text": "Password hash synchronisation meets the on-premises requirement and removes the fallback question"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Federation with AD FS keeps authentication on-premises, which satisfies the regulator, but the farm, web application proxy, and network become the critical path during an outage. A resilient multi-site farm and a documented fallback, such as a staged rollout to password hash synchronisation for emergency access, are needed. Password hash synchronisation moves validation to the cloud, so it does not meet the on-premises requirement.\n\nExam tip: Federation is a compliance decision with an availability cost; design the fallback before the outage.",
    "source": "Design authentication and authorization solutions - Federation",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "identity",
      "security"
    ]
  },
  {
    "id": 18,
    "domain": "identity",
    "topic": "Custom RBAC role for a scoped operator",
    "stem": "A team must restart virtual machines and read their status, but must not create, delete, or resize them. Which RBAC design meets the requirement with least privilege?",
    "options": [
      {
        "letter": "A",
        "text": "The Virtual Machine Contributor role at the subscription"
      },
      {
        "letter": "B",
        "text": "The Owner role at the resource group"
      },
      {
        "letter": "C",
        "text": "A custom role with the restart and read actions assigned at the resource group"
      },
      {
        "letter": "D",
        "text": "The Reader role plus a shared administrator account"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A custom role can include only the actions needed, such as Microsoft.Compute/virtualMachines/restart/action and read permissions, and assigning it at the resource group limits its scope. Virtual Machine Contributor can create and delete VMs, Owner grants full control including access management, and a shared account removes individual accountability.\n\nExam tip: Start from the built-in role closest to the need, then subtract actions in a custom role.",
    "source": "Design governance - Role-based access control",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "governance",
      "security"
    ]
  },
  {
    "id": 19,
    "domain": "identity",
    "topic": "Application performance monitoring for a distributed API",
    "stem": "An API spans an App Service front end, Azure Functions, and Azure SQL. Users report slow responses, and the team cannot tell which tier is responsible. What should the architect deploy?",
    "options": [
      {
        "letter": "A",
        "text": "A metrics alert on App Service CPU only"
      },
      {
        "letter": "B",
        "text": "Network Watcher connection monitor for the App Service outbound IP"
      },
      {
        "letter": "C",
        "text": "A Log Analytics workspace with only platform logs enabled"
      },
      {
        "letter": "D",
        "text": "Application Insights with distributed tracing and dependency tracking"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Application Insights correlates requests across the front end, functions, and SQL dependencies using a shared operation ID, so the slow tier is visible in the end-to-end transaction view. CPU metrics on one tier cannot explain latency in another, and platform logs alone do not instrument application calls. Connection Monitor tests network reachability rather than application dependency timing.\n\nExam tip: Distributed tracing needs application instrumentation, not just platform metrics.",
    "source": "Design a solution to log and monitor Azure resources - Application Insights",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "monitoring",
      "architecture"
    ]
  },
  {
    "id": 20,
    "domain": "identity",
    "topic": "Remediating existing non-compliant resources",
    "stem": "A new policy initiative reports 400 existing resources as non-compliant. The architect must correct them without redeploying each workload. What should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A resource lock on each non-compliant resource"
      },
      {
        "letter": "B",
        "text": "A manual change ticket for each resource"
      },
      {
        "letter": "C",
        "text": "A remediation task using a managed identity with the required permissions"
      },
      {
        "letter": "D",
        "text": "A deny effect added to the initiative"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Policy remediation tasks apply the deployIfNotExists or modify effect to existing resources, using a managed identity that holds the permissions the remediation needs. That corrects drift at scale without redeploying workloads. Adding deny only affects future requests, manual tickets do not scale, and locks prevent changes rather than applying the required configuration.\n\nExam tip: Audit finds drift, remediation fixes it, and the remediation identity needs explicit rights.",
    "source": "Design governance - Azure Policy remediation",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "governance",
      "monitoring"
    ]
  },
  {
    "id": 21,
    "domain": "identity",
    "topic": "Access packages for project-based external users",
    "stem": "Contractors join different projects for three to six months and need access to a defined set of groups, SharePoint sites, and applications. Access must expire automatically. Which capability should be designed?",
    "options": [
      {
        "letter": "A",
        "text": "Conditional Access with a session timeout"
      },
      {
        "letter": "B",
        "text": "A shared account for each contractor agency"
      },
      {
        "letter": "C",
        "text": "Microsoft Entra entitlement management access packages with an expiry policy"
      },
      {
        "letter": "D",
        "text": "Direct guest invitations with permanent group membership"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Entitlement management access packages bundle the resources a project needs, define who may request them, require approval, and expire access automatically at the end of the assignment. That matches time-bound contractor work and keeps the access review auditable. Permanent group membership drifts, shared accounts remove attribution, and a session timeout ends a browser session rather than the entitlement.\n\nExam tip: Access packages manage the lifecycle of access; Conditional Access manages the conditions of a session.",
    "source": "Design authentication and authorization solutions - Entitlement management",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "identity",
      "governance"
    ]
  },
  {
    "id": 22,
    "domain": "identity",
    "topic": "Chargeback reporting across business units",
    "stem": "A company wants each business unit to receive a monthly bill for its own Azure consumption, including shared platform services. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A single invoice sent to the central IT team"
      },
      {
        "letter": "B",
        "text": "A tag-based cost allocation report with shared costs distributed by a documented rule"
      },
      {
        "letter": "C",
        "text": "Azure Policy that denies resources without a department name"
      },
      {
        "letter": "D",
        "text": "One subscription per developer with no tags"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Cost allocation uses tags and subscription boundaries to attribute direct consumption, then applies a documented split for shared services such as networking and monitoring. That gives each business unit a defensible monthly chargeback. A central invoice hides consumption, per-developer subscriptions add sprawl, and a deny policy improves tagging but does not by itself produce the chargeback model.\n\nExam tip: Chargeback needs an attribution rule for shared cost, not just a tag.",
    "source": "Design governance - Cost allocation and chargeback",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "cost",
      "governance"
    ]
  },
  {
    "id": 23,
    "domain": "identity",
    "topic": "Subscription design for platform and workload isolation",
    "stem": "A company is hitting subscription quotas and wants to separate shared networking from production and non-production workloads. What should the architect recommend?",
    "options": [
      {
        "letter": "A",
        "text": "Move every resource into one subscription and request a quota increase"
      },
      {
        "letter": "B",
        "text": "Use resource locks instead of separate subscriptions"
      },
      {
        "letter": "C",
        "text": "Put all workloads in the same resource group to share quotas"
      },
      {
        "letter": "D",
        "text": "Create platform, production, and non-production subscriptions under separate management groups"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Subscriptions are the scale and security boundary for quotas, cost, and access. Separate platform, production, and non-production subscriptions avoid a shared quota ceiling and let each environment carry its own policy and access model under the appropriate management group. A single subscription keeps the quota and blast radius problem, and resource groups cannot exceed subscription limits.\n\nExam tip: When a limit is per subscription, the design answer is usually another subscription, not a bigger quota.",
    "source": "Design governance - Subscription design",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "governance",
      "cost"
    ]
  },
  {
    "id": 24,
    "domain": "identity",
    "topic": "External identities for consumer sign-up",
    "stem": "A retailer wants customers to sign up with an email address or a social account and sign in to a customer portal. The portal must support custom branding and self-service registration. Which capability should be used?",
    "options": [
      {
        "letter": "A",
        "text": "B2B collaboration with guest invitations sent by staff"
      },
      {
        "letter": "B",
        "text": "Microsoft Entra Domain Services"
      },
      {
        "letter": "C",
        "text": "Microsoft Entra External ID with user flows and custom branding"
      },
      {
        "letter": "D",
        "text": "Active Directory Federation Services"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "External ID is the customer identity solution for consumer-facing apps, with self-service sign-up, local email and social identity providers, custom branding, and Conditional Access. B2B collaboration is designed for invited business guests, not open consumer registration. Entra Domain Services provides managed domain services, and AD FS is an on-premises federation server.\n\nExam tip: Workforce guests use B2B; consumer sign-up uses External ID.",
    "source": "Design authentication and authorization solutions - External identities",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "identity",
      "security"
    ]
  },
  {
    "id": 25,
    "domain": "identity",
    "topic": "Seamless single sign-on dependencies",
    "stem": "A company uses password hash synchronisation and wants domain-joined users to sign in to Microsoft 365 without re-entering credentials on the corporate network. Which components must be designed?",
    "options": [
      {
        "letter": "A",
        "text": "The AZUREADSSOACC computer account and a Kerberos decryption key rollover process"
      },
      {
        "letter": "B",
        "text": "Certificate-based authentication for all users"
      },
      {
        "letter": "C",
        "text": "An AD FS farm and a web application proxy"
      },
      {
        "letter": "D",
        "text": "A pass-through authentication agent on every domain controller"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Seamless SSO uses the AZUREADSSOACC computer account in AD DS and a Kerberos ticket to sign users in automatically, and it works alongside password hash synchronisation. The account and its decryption key must be protected and rolled over on a schedule. AD FS is a different federation design, PTA agents are not placed on every domain controller, and certificate authentication is a separate method.\n\nExam tip: Seamless SSO is one computer account and one key; plan the rollover before you need it.",
    "source": "Design authentication and authorization solutions - Seamless SSO",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "identity",
      "security"
    ]
  },
  {
    "id": 26,
    "domain": "identity",
    "topic": "Policy as code across environments",
    "stem": "An enterprise wants policy definitions, initiatives, and assignments reviewed and versioned like application code. What should the architect implement?",
    "options": [
      {
        "letter": "A",
        "text": "A single built-in initiative assigned at the tenant root with no change control"
      },
      {
        "letter": "B",
        "text": "Policy definitions and assignments in source control, deployed through a pipeline with a service principal"
      },
      {
        "letter": "C",
        "text": "Policy definitions stored in a wiki and applied per subscription"
      },
      {
        "letter": "D",
        "text": "Manual policy assignment in the portal with screenshots for audit"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Treating policy as code puts definitions, initiatives, parameters, and assignments in source control, where changes are reviewed and deployed by a pipeline using a least-privilege service principal. That provides version history and repeatability across environments. Portal assignment and wiki storage drift, and a single built-in initiative with no change control cannot express organisation-specific rules or be tested before rollout.\n\nExam tip: Policy as code needs the same review, test, and rollback path as application code.",
    "source": "Design governance - Azure Policy as code",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "governance",
      "architecture"
    ]
  },
  {
    "id": 27,
    "domain": "identity",
    "topic": "Landing zone structure for a regulated enterprise",
    "stem": "A regulated enterprise needs central control of identity, connectivity, and security, while application teams deploy independently. Which landing zone structure should be designed?",
    "options": [
      {
        "letter": "A",
        "text": "A separate tenant for each application team"
      },
      {
        "letter": "B",
        "text": "Management groups for platform, landing zones, and sandbox, with subscriptions delegated to application teams"
      },
      {
        "letter": "C",
        "text": "A resource group per application in the central subscription"
      },
      {
        "letter": "D",
        "text": "One subscription owned by central IT for every application"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A landing zone separates platform subscriptions that host shared identity, connectivity, and management from application landing zone subscriptions, with management groups providing policy and access inheritance. Application teams can deploy within guardrails without owning the shared platform. A central subscription removes team autonomy and scale, resource groups do not provide subscription isolation, and a tenant per team breaks central governance.\n\nExam tip: Platform subscriptions own shared services; landing zone subscriptions own workloads.",
    "source": "Design governance - Landing zone design",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "governance",
      "architecture"
    ]
  },
  {
    "id": 28,
    "domain": "identity",
    "topic": "Workspace access model for a multi-team platform",
    "stem": "A platform team centralises logs, but application teams must query only their own resources and must not read another team's data. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "Resource-context access on a central workspace, with table-level RBAC where needed"
      },
      {
        "letter": "B",
        "text": "A workspace per team with no central access"
      },
      {
        "letter": "C",
        "text": "Export all logs to a storage account and give each team the account key"
      },
      {
        "letter": "D",
        "text": "One workspace with Contributor for every team"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Resource-context access lets a user query telemetry for resources they can already read without granting workspace-wide read access. Table-level RBAC can further restrict sensitive tables, so the platform team retains central operations while teams see only their own data. Contributor on the workspace grants access to all data, a workspace per team loses central correlation, and sharing a storage key removes all access control.\n\nExam tip: Separate the workspace boundary from the data-access boundary with resource-context and table RBAC.",
    "source": "Design a solution to log and monitor Azure resources - Workspace access",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "monitoring",
      "governance"
    ]
  },
  {
    "id": 29,
    "domain": "identity",
    "topic": "Staged rollout from federation to password hash synchronisation",
    "stem": "A company wants to move users from AD FS to password hash synchronisation without changing the tenant-wide authentication method. What should the architect use?",
    "options": [
      {
        "letter": "A",
        "text": "Add a second AD FS farm and split users by DNS"
      },
      {
        "letter": "B",
        "text": "Staged rollout with a pilot group and a documented rollback"
      },
      {
        "letter": "C",
        "text": "Convert the tenant to cloud-only authentication immediately"
      },
      {
        "letter": "D",
        "text": "Disable AD FS during a maintenance window"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Staged rollout lets selected security groups use cloud authentication while the tenant default remains federation, so the team can validate sign-in, MFA, and legacy authentication behaviour with a pilot. Expanding group membership gradually controls risk and gives a clear rollback by removing the group. Disabling AD FS or converting the tenant at once exposes every user to an untested change.\n\nExam tip: Change authentication for a group, prove it, then widen the group; never flip the tenant first.",
    "source": "Design authentication and authorization solutions - Staged rollout",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "identity",
      "continuity"
    ]
  },
  {
    "id": 30,
    "domain": "identity",
    "topic": "Pass-through authentication outage behaviour",
    "stem": "A company uses pass-through authentication with three agents and has password hash synchronisation enabled but not used for sign-in. The WAN fails and all agents go offline. What happens?",
    "options": [
      {
        "letter": "A",
        "text": "All sign-ins fail until an agent returns"
      },
      {
        "letter": "B",
        "text": "Entra ID automatically falls back to password hash synchronisation for existing and new sign-ins"
      },
      {
        "letter": "C",
        "text": "Only new sign-ins fail; existing sessions continue"
      },
      {
        "letter": "D",
        "text": "Users are prompted to reset their passwords"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "With PTA as the tenant authentication method, Entra ID forwards password validation to an agent; if no agent is reachable, password sign-in fails. Password hash synchronisation being enabled does not automatically switch the tenant to cloud validation. Existing sessions may continue until their tokens expire, but new authentication is unavailable. A deliberate staged rollout or a documented change to the authentication method is required to use the hash during an outage.\n\nExam tip: Enabled is not the same as in use; the tenant authentication method decides the outage behaviour.",
    "source": "Design authentication and authorization solutions - Pass-through authentication",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "identity",
      "continuity"
    ]
  },
  {
    "id": 31,
    "domain": "identity",
    "topic": "Deny assignments in a managed application",
    "stem": "A service provider deploys a managed application into a customer subscription. The customer's subscription owner must not be able to change the managed resource group. What enforces that restriction?",
    "options": [
      {
        "letter": "A",
        "text": "An Azure Policy audit effect on the resource group"
      },
      {
        "letter": "B",
        "text": "A CanNotDelete lock created by the customer"
      },
      {
        "letter": "C",
        "text": "A custom RBAC role assigned to the customer owner"
      },
      {
        "letter": "D",
        "text": "A deny assignment created by the managed application"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Managed applications can create a deny assignment that blocks specified operations for everyone, including subscription owners, in the managed resource group. That protects the provider's resources while the customer retains ownership of the subscription. A customer-created lock can be removed by the customer, an audit effect does not block changes, and a custom role cannot override an owner's ability to reassign roles.\n\nExam tip: Deny assignments outrank RBAC; managed applications use them to protect provider-owned resources.",
    "source": "Design governance - Deny assignments",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "governance",
      "security"
    ]
  },
  {
    "id": 32,
    "domain": "identity",
    "topic": "Governance scope for policy versus cost",
    "stem": "A company wants one security baseline for all subscriptions, but each business unit must receive its own cost report. Where should each control be applied?",
    "options": [
      {
        "letter": "A",
        "text": "Policy at the management group and cost allocation at the subscription or tag level"
      },
      {
        "letter": "B",
        "text": "Policy at each subscription and cost tags at the tenant root"
      },
      {
        "letter": "C",
        "text": "Policy at the tenant root and cost allocation at the tenant root"
      },
      {
        "letter": "D",
        "text": "Both policy and cost allocation at the resource group only"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A management group is the right scope for a baseline that must apply to every subscription in a branch, while cost reporting is attributed by subscription or tags because billing and consumption are measured at those levels. Applying policy per subscription drifts, and resource-group scope is too narrow for a subscription-wide baseline.\n\nExam tip: Enforce at the highest common scope; attribute cost at the level where consumption is measured.",
    "source": "Design governance - Management groups and cost",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "governance",
      "cost"
    ]
  },
  {
    "id": 33,
    "domain": "identity",
    "topic": "Hybrid Entra join prerequisites",
    "stem": "Domain-joined Windows devices must register with Microsoft Entra ID so Conditional Access can require a hybrid-joined device. Which design element is required?",
    "options": [
      {
        "letter": "A",
        "text": "A service connection point in AD DS and device writeback or cloud device registration"
      },
      {
        "letter": "B",
        "text": "An AD FS farm in every site"
      },
      {
        "letter": "C",
        "text": "Certificate-based authentication for all device accounts"
      },
      {
        "letter": "D",
        "text": "A separate Entra tenant for devices"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Hybrid join requires the device to discover the tenant through a service connection point published in AD DS, and the device registration must reach Microsoft Entra ID. Configuration Manager or another mechanism can orchestrate the join, and device writeback is needed only for certain AD FS scenarios. AD FS, a separate device tenant, and certificate authentication are not prerequisites for hybrid join.\n\nExam tip: Hybrid join is a discovery plus registration design; publish the SCP and validate outbound access.",
    "source": "Design authentication and authorization solutions - Hybrid join",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "identity",
      "governance"
    ]
  },
  {
    "id": 34,
    "domain": "identity",
    "topic": "Data collection rules for Azure Monitor Agent",
    "stem": "A company is migrating from the Log Analytics agent to Azure Monitor Agent across Windows and Linux servers. It needs different event and performance collections for production and test. What should the architect use?",
    "options": [
      {
        "letter": "A",
        "text": "One workspace with the legacy agent configuration"
      },
      {
        "letter": "B",
        "text": "Data collection rules associated with the servers and their destination workspace"
      },
      {
        "letter": "C",
        "text": "A single performance counter alert on each server"
      },
      {
        "letter": "D",
        "text": "A separate virtual network for each environment"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Data collection rules define what the Azure Monitor Agent collects, including event logs, performance counters, and destinations, and can be associated with machines or applied through policy. Separate rules for production and test provide the different collection scopes while a central workspace keeps query and retention management consistent. Legacy agent configuration is being retired, and network segmentation does not control telemetry.\n\nExam tip: The agent is generic; the data collection rule is the configuration.",
    "source": "Design a solution to log and monitor Azure resources - Azure Monitor Agent",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "monitoring",
      "governance"
    ]
  },
  {
    "id": 35,
    "domain": "identity",
    "topic": "Azure Hybrid Benefit eligibility",
    "stem": "A company has Windows Server Datacenter licences with active Software Assurance and runs Windows VMs in Azure. How can it reduce compute cost while staying compliant?",
    "options": [
      {
        "letter": "A",
        "text": "Move the VMs to a dev/test subscription without checking eligibility"
      },
      {
        "letter": "B",
        "text": "Disable the Azure Monitor agent to reduce ingestion"
      },
      {
        "letter": "C",
        "text": "Apply Azure Hybrid Benefit to eligible Windows VMs and track licence usage"
      },
      {
        "letter": "D",
        "text": "Use spot VMs for all production servers"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Azure Hybrid Benefit lets eligible Windows Server licences with Software Assurance or a subscription be applied to Azure VMs, reducing the compute rate while the licence entitlement is tracked. Spot VMs can be evicted and are not a licence strategy, disabling monitoring does not address compute cost, and dev/test pricing has its own eligibility rules that production use would violate.\n\nExam tip: Hybrid Benefit is a licence-accounting control as much as a discount.",
    "source": "Design governance - Cost optimization",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "cost",
      "compute"
    ]
  },
  {
    "id": 36,
    "domain": "identity",
    "topic": "Multi-tenant management for a service provider",
    "stem": "A managed service provider administers 40 customer tenants and needs delegated administration without creating guest accounts in each tenant. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A shared global administrator account in every tenant"
      },
      {
        "letter": "B",
        "text": "A single tenant that hosts all customer subscriptions"
      },
      {
        "letter": "C",
        "text": "B2B guest invitations for every engineer in every tenant"
      },
      {
        "letter": "D",
        "text": "Azure Lighthouse with delegated resource management and scoped role assignments"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Azure Lighthouse projects customer subscriptions into the provider's tenant for delegated management, with scoped role assignments and full audit of provider actions. Engineers use their own provider identities, so no guest accounts or shared credentials are needed. A shared administrator account removes accountability, per-engineer guests do not scale, and moving all subscriptions into one tenant destroys customer isolation.\n\nExam tip: Lighthouse delegates the resource scope, not the identity; keep provider identities in the provider tenant.",
    "source": "Design governance - Azure Lighthouse",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "identity",
      "governance"
    ]
  },
  {
    "id": 37,
    "domain": "identity",
    "topic": "Time-bound policy exemption for a migration",
    "stem": "A legacy application must deploy a non-compliant storage configuration for six months during migration. The security team will not weaken the baseline for everyone. What should the architect create?",
    "options": [
      {
        "letter": "A",
        "text": "A second tenant for the legacy application"
      },
      {
        "letter": "B",
        "text": "A custom role that can delete policy assignments"
      },
      {
        "letter": "C",
        "text": "A policy exemption scoped to the application with an expiry date and a documented approval"
      },
      {
        "letter": "D",
        "text": "A permanent exclusion of the subscription from all policy"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A policy exemption excuses a specific scope from an assignment or initiative, and setting an expiry date makes the exception temporary and auditable. Scoping it to the application limits the blast radius while the baseline remains intact elsewhere. Removing the subscription from policy or granting policy-deletion rights creates a permanent governance gap.\n\nExam tip: Exemptions are for documented, time-bound exceptions; fix the baseline rather than widening the hole.",
    "source": "Design governance - Azure Policy exemptions",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "governance",
      "architecture"
    ]
  },
  {
    "id": 38,
    "domain": "identity",
    "topic": "Restricting external collaboration domains",
    "stem": "A company allows B2B collaboration only with three approved partner domains. Staff must not be able to invite any other domain. Which control should be configured?",
    "options": [
      {
        "letter": "A",
        "text": "External collaboration settings with an allow list of partner domains"
      },
      {
        "letter": "B",
        "text": "An access review for guest users"
      },
      {
        "letter": "C",
        "text": "Conditional Access requiring MFA for all guests"
      },
      {
        "letter": "D",
        "text": "A resource lock on the tenant root"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "External collaboration settings define whether guests can be invited and can restrict invitations to an allow list of domains. That blocks invitations to unapproved domains at the tenant boundary. Conditional Access controls what a guest can access after invitation, an access review cleans up existing access, and a resource lock does not govern invitations.\n\nExam tip: Domain allow lists prevent the invitation; Conditional Access and reviews govern the access afterwards.",
    "source": "Design authentication and authorization solutions - External collaboration settings",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "identity",
      "security"
    ]
  },
  {
    "id": 39,
    "domain": "identity",
    "topic": "VM insights for dependency and performance analysis",
    "stem": "A team must map which on-premises services a group of Azure VMs calls and identify the VM with sustained memory pressure. Which monitoring design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "VM insights with the dependency map and performance views"
      },
      {
        "letter": "B",
        "text": "Azure Advisor cost recommendations"
      },
      {
        "letter": "C",
        "text": "Boot diagnostics and serial console"
      },
      {
        "letter": "D",
        "text": "Network security group flow logs only"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "VM insights collects performance counters and, with the dependency agent, maps process-level connections to other servers and services. That answers both which services are called and which VM is under memory pressure. Boot diagnostics show startup output, Advisor gives recommendations rather than live dependency data, and NSG flow logs show network flows without process or memory context.\n\nExam tip: Dependency maps need the dependency agent; performance needs the guest metrics pipeline.",
    "source": "Design a solution to log and monitor Azure resources - VM insights",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "monitoring",
      "compute"
    ]
  },
  {
    "id": 40,
    "domain": "identity",
    "topic": "Autoscale design for a variable web workload",
    "stem": "A web tier has a predictable weekday peak and an unpredictable campaign spike. The architect must control cost overnight while responding to spikes. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Manual scaling by the operations team"
      },
      {
        "letter": "B",
        "text": "Scale to the maximum only during business hours"
      },
      {
        "letter": "C",
        "text": "A scheduled profile for the weekday pattern plus metric-based rules for spikes"
      },
      {
        "letter": "D",
        "text": "A fixed high instance count to cover every spike"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Autoscale supports both schedule-based and metric-based rules, so a scheduled profile can raise the baseline before the weekday peak while CPU or queue-based rules handle unexpected demand. Overnight the schedule can reduce the minimum. A fixed high count wastes money, maximum-only hours still miss out-of-hours spikes, and manual scaling cannot react quickly enough.\n\nExam tip: Use schedules for known patterns and metrics for the unknown; set a sensible minimum and maximum.",
    "source": "Design an Azure compute solution - Autoscale",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "cost",
      "compute"
    ]
  },
  {
    "id": 41,
    "domain": "identity",
    "topic": "Identity architecture for cloud authentication during an outage",
    "stem": "Review the identity architecture diagram. The company requires users to authenticate in the cloud while the on-premises datacentre is unreachable. Which authentication method should be placed between AD DS and Microsoft Entra ID?",
    "options": [
      {
        "letter": "A",
        "text": "Certificate-based authentication only"
      },
      {
        "letter": "B",
        "text": "Federation with a single AD FS server"
      },
      {
        "letter": "C",
        "text": "Password hash synchronisation"
      },
      {
        "letter": "D",
        "text": "Pass-through authentication with one agent"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Password hash synchronisation sends a hash of the password hash to Microsoft Entra ID, so the cloud service validates the password without calling on-premises infrastructure. That is the only listed method that keeps cloud sign-in working when the datacentre is unreachable. A single AD FS server and a single PTA agent both add a critical on-premises dependency, and certificate-only authentication does not cover every user or password sign-in.\n\nExam tip: Read the diagram for the dependency arrow; the method with no inbound call to AD DS is the outage-tolerant one.",
    "source": "Design authentication and authorization solutions - Choose an authentication method",
    "diagram": "identity-architecture",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "identity",
      "continuity"
    ]
  },
  {
    "id": 42,
    "domain": "identity",
    "topic": "Policy assignment scope in a governance hierarchy",
    "stem": "Review the governance hierarchy diagram. A baseline must apply to every subscription in the landing zone group but must not affect the sandbox group. At which scope should the assignment be made?",
    "options": [
      {
        "letter": "A",
        "text": "Each individual resource"
      },
      {
        "letter": "B",
        "text": "The tenant root group"
      },
      {
        "letter": "C",
        "text": "Each resource group in each subscription"
      },
      {
        "letter": "D",
        "text": "The landing zone management group"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "The landing zone management group is the highest scope that contains exactly the subscriptions that must receive the baseline. Assigning there inherits to every child subscription and resource without touching the sandbox branch. The tenant root would also affect sandbox, resource groups are too granular, and per-resource assignment is unmanageable.\n\nExam tip: Pick the scope that is one level above everything that must inherit, and no higher.",
    "source": "Design governance - Management groups",
    "diagram": "governance-hierarchy",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "governance",
      "architecture"
    ]
  },
  {
    "id": 43,
    "domain": "identity",
    "topic": "Device compliance enforcement in a Zero Trust design",
    "stem": "Review the Zero Trust diagram. A company must allow access to finance applications only from devices that are compliant and managed. Which control enforces the requirement?",
    "options": [
      {
        "letter": "A",
        "text": "A resource lock on the application"
      },
      {
        "letter": "B",
        "text": "Conditional Access with a device compliance grant control"
      },
      {
        "letter": "C",
        "text": "Azure Policy on the resource group"
      },
      {
        "letter": "D",
        "text": "An NSG rule on the application subnet"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Conditional Access evaluates signals at sign-in, and a device compliance grant control requires the device to be registered, managed, and compliant before the token is issued. That enforces the policy before the application is reached. NSGs filter network traffic but cannot assess device state, policy shapes resource configuration, and a lock prevents deletion.\n\nExam tip: Device trust belongs in Conditional Access; network controls cannot see device compliance.",
    "source": "Design security solutions - Zero Trust",
    "diagram": "zero-trust",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 44,
    "domain": "identity",
    "topic": "Guest access path in an identity architecture",
    "stem": "Review the identity architecture diagram. Partner users must access a collaboration workspace with their own credentials, and the company must be able to revoke access immediately. Which design meets both requirements?",
    "options": [
      {
        "letter": "A",
        "text": "Extend the AD DS forest trust to the partner"
      },
      {
        "letter": "B",
        "text": "Share a service account with the partner"
      },
      {
        "letter": "C",
        "text": "Create cloud-only accounts for each partner user"
      },
      {
        "letter": "D",
        "text": "B2B collaboration guests governed by cross-tenant access and access reviews"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "B2B guests authenticate with their home credentials, so the company does not manage partner passwords, and the guest object can be blocked or removed immediately to revoke access. Cross-tenant access settings control the collaboration boundary, and access reviews keep membership current. Cloud-only duplicate accounts create a second credential, a shared account cannot be attributed, and a forest trust is a much larger and less controllable trust relationship.\n\nExam tip: Guests are directory objects you can revoke; federation trusts are relationships you cannot easily unwind.",
    "source": "Design authentication and authorization solutions - B2B collaboration",
    "diagram": "identity-architecture",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "identity",
      "governance"
    ]
  },
  {
    "id": 45,
    "domain": "identity",
    "topic": "Resource lock scope in a governance hierarchy",
    "stem": "Review the governance hierarchy diagram. A shared DNS zone in the platform subscription must not be deleted, but platform engineers must continue to edit records. Where should a CanNotDelete lock be applied?",
    "options": [
      {
        "letter": "A",
        "text": "The platform management group"
      },
      {
        "letter": "B",
        "text": "The tenant root group"
      },
      {
        "letter": "C",
        "text": "The resource group or DNS zone that contains the records"
      },
      {
        "letter": "D",
        "text": "Each individual DNS record"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A CanNotDelete lock prevents deletion of the locked scope and its children while still allowing changes to supported resources. Applying it to the resource group or the zone protects the shared DNS data without freezing unrelated platform resources. A lock at the tenant root or management group would be inherited far too broadly, and individual records are the wrong granularity.\n\nExam tip: Lock the smallest scope that contains everything that must survive.",
    "source": "Design governance - Resource locks",
    "diagram": "governance-hierarchy",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "governance",
      "security"
    ]
  },
  {
    "id": 46,
    "domain": "identity",
    "topic": "Diagnosing sign-in failure during a WAN outage",
    "stem": "Review the identity architecture diagram. Users report that sign-in fails whenever the WAN link is down, although the tenant has password hash synchronisation enabled. The tenant authentication method is pass-through authentication. What is the cause?",
    "options": [
      {
        "letter": "A",
        "text": "The users' passwords have expired in AD DS"
      },
      {
        "letter": "B",
        "text": "Password hash synchronisation is not licensed"
      },
      {
        "letter": "C",
        "text": "Seamless SSO is disabled"
      },
      {
        "letter": "D",
        "text": "Entra ID still calls the PTA agent for password validation"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Enabling password hash synchronisation does not change the tenant authentication method; while PTA is selected, Entra ID forwards password validation to an agent. If the WAN is down and no agent is reachable, sign-in fails. The design must either restore agent connectivity, place agents where they remain reachable, or deliberately move the tenant or a staged group to cloud authentication.\n\nExam tip: The authentication method, not the presence of a synced hash, determines what happens during an outage.",
    "source": "Design authentication and authorization solutions - Pass-through authentication",
    "diagram": "identity-architecture",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "identity",
      "continuity"
    ]
  },
  {
    "id": 47,
    "domain": "identity",
    "topic": "Multi-tenant administration without guest accounts",
    "stem": "Review the identity architecture diagram. A parent company must administer resources in subsidiary tenants while keeping each tenant's identity boundary. Which design should be added?",
    "options": [
      {
        "letter": "A",
        "text": "A single tenant that contains all subsidiaries"
      },
      {
        "letter": "B",
        "text": "B2B guest accounts for every administrator in every tenant"
      },
      {
        "letter": "C",
        "text": "Azure Lighthouse delegated resource management from the parent tenant"
      },
      {
        "letter": "D",
        "text": "Duplicate administrator accounts in every tenant"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Azure Lighthouse projects the subsidiary subscriptions into the parent tenant for delegated management with scoped roles, so administrators use their parent identities and each tenant keeps its own directory boundary. Duplicate accounts and per-tenant guests increase credential sprawl, and merging tenants destroys the subsidiary boundary.\n\nExam tip: Delegate the resource scope, not the directory; Lighthouse keeps tenants separate.",
    "source": "Design governance - Azure Lighthouse",
    "diagram": "identity-architecture",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "identity",
      "governance"
    ]
  },
  {
    "id": 48,
    "domain": "identity",
    "topic": "Selecting controls for a policy initiative",
    "stem": "A security baseline must block new public IP addresses on workload subnets and report storage accounts that allow public blob access. The team wants no manual checks. Which two controls should be included? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "A deny policy for public IP address creation in the workload scope"
      },
      {
        "letter": "B",
        "text": "A resource lock on every workload resource group"
      },
      {
        "letter": "C",
        "text": "A Conditional Access policy for administrators"
      },
      {
        "letter": "D",
        "text": "An audit policy for storage accounts with public blob access enabled"
      }
    ],
    "answers": [
      "A",
      "D"
    ],
    "explanation": "A deny policy stops new public IP addresses at the scope where workloads are deployed, and an audit policy reports existing storage accounts that allow public blob access so they can be remediated. Together they cover prevention and detection. A resource lock does not evaluate resource properties, and Conditional Access governs sign-in rather than resource configuration.\n\nExam tip: Pair a preventive control for new resources with a detective control for the existing estate.",
    "source": "Design governance - Azure Policy initiatives",
    "level": "hard",
    "style": "multi",
    "tags": [
      "governance",
      "security"
    ]
  },
  {
    "id": 49,
    "domain": "identity",
    "topic": "Resource group boundaries for shared lifecycle",
    "stem": "An application has a web tier, API, and database that are deployed and deleted together every sprint. How should they be grouped?",
    "options": [
      {
        "letter": "A",
        "text": "One resource group per resource type across all environments"
      },
      {
        "letter": "B",
        "text": "One resource group per application environment, containing the related resources"
      },
      {
        "letter": "C",
        "text": "One subscription per resource"
      },
      {
        "letter": "D",
        "text": "One resource group for all production applications"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A resource group is a lifecycle boundary: resources deployed, updated, and deleted together belong together. Grouping the web tier, API, and database per environment lets the team delete and recreate the environment cleanly while keeping cost and access scoped. Grouping by resource type or across applications mixes lifecycles, and a subscription per resource is excessive.\n\nExam tip: Group by shared lifecycle and ownership, not by resource type.",
    "source": "Design governance - Resource groups",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "governance",
      "cost"
    ]
  },
  {
    "id": 50,
    "domain": "identity",
    "topic": "Password protection with a custom banned list",
    "stem": "A company wants to block common passwords that include its brand name and local football teams, in addition to Microsoft's global banned list. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "A Conditional Access policy requiring MFA"
      },
      {
        "letter": "B",
        "text": "Microsoft Entra Password Protection with a custom banned password list"
      },
      {
        "letter": "C",
        "text": "Smart lockout with a five-attempt threshold"
      },
      {
        "letter": "D",
        "text": "A password expiration policy of 30 days"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Entra Password Protection enforces a global banned password list and supports a custom banned list for organisation-specific terms. It can be deployed on-premises with the directory agent so AD DS password changes are also screened. MFA protects sign-in but does not block weak passwords, frequent expiration encourages predictable increments, and smart lockout limits guessing rather than password choice.\n\nExam tip: Password protection screens the password; Conditional Access screens the sign-in.",
    "source": "Design authentication and authorization solutions - Password protection",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "identity",
      "security"
    ]
  },
  {
    "id": 51,
    "domain": "identity",
    "topic": "Shared operational reporting with workbooks",
    "stem": "An operations team needs a single visual report that combines VM availability, alert counts, and a service health summary for daily stand-up. What should the architect build?",
    "options": [
      {
        "letter": "A",
        "text": "A Log Analytics saved search emailed as CSV"
      },
      {
        "letter": "B",
        "text": "A separate alert rule for every metric"
      },
      {
        "letter": "C",
        "text": "An Azure Monitor workbook with parameterised queries and pinned visuals"
      },
      {
        "letter": "D",
        "text": "A resource health blade screenshot"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Workbooks combine queries, metrics, text, and parameters into a shared interactive report, and the result can be pinned to a dashboard or shared with the team. That matches a daily operational review. Individual alerts notify rather than summarise, a saved search export is static, and a screenshot is neither live nor parameterised.\n\nExam tip: Workbooks are the reporting layer; alerts are the notification layer.",
    "source": "Design a solution to log and monitor Azure resources - Workbooks",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "monitoring",
      "governance"
    ]
  },
  {
    "id": 52,
    "domain": "identity",
    "topic": "Dev/test pricing eligibility",
    "stem": "A development team needs discounted Windows and SQL virtual machines for a non-production environment. What should the architect recommend?",
    "options": [
      {
        "letter": "A",
        "text": "Use a Visual Studio subscription with dev/test pricing and confirm the workloads are non-production"
      },
      {
        "letter": "B",
        "text": "Move production workloads into the dev subscription to share the discount"
      },
      {
        "letter": "C",
        "text": "Apply production reservations to the dev VMs"
      },
      {
        "letter": "D",
        "text": "Use spot VMs for the SQL tier"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Dev/test pricing is available to eligible Visual Studio subscribers and is limited to non-production workloads, so the team gets the discount without breaking the licence terms. Applying production reservations to dev VMs is inflexible, moving production into the dev subscription violates the eligibility rules, and spot VMs are unsuitable for a SQL tier that must stay available.\n\nExam tip: Dev/test pricing is an eligibility decision, not just a cheaper SKU.",
    "source": "Design governance - Cost optimization",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "cost",
      "governance"
    ]
  },
  {
    "id": 53,
    "domain": "identity",
    "topic": "High availability for Entra Connect Sync",
    "stem": "A company must keep directory synchronization running if the primary Entra Connect server fails. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Install Entra Connect on a domain controller"
      },
      {
        "letter": "B",
        "text": "Run a second Entra Connect server in staging mode and document the promotion steps"
      },
      {
        "letter": "C",
        "text": "Take a monthly export of the metaverse"
      },
      {
        "letter": "D",
        "text": "Enable password hash synchronisation only"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A staging-mode server imports and synchronizes but does not export, so it stays current without conflicting with the active server. If the primary fails, staging mode is disabled on the standby and it takes over. Installing on a domain controller is unsupported and increases the attack surface, a metaverse export is not a running standby, and password hash synchronisation does not provide sync engine availability.\n\nExam tip: Entra Connect HA is an active plus staging pair, not a backup file.",
    "source": "Design authentication and authorization solutions - Entra Connect high availability",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "identity",
      "continuity"
    ]
  },
  {
    "id": 54,
    "domain": "identity",
    "topic": "Enforcing a naming standard for new resources",
    "stem": "A company wants consistent resource names across deployments. Azure Policy cannot rename an existing resource. Which design gives the best enforcement?",
    "options": [
      {
        "letter": "A",
        "text": "A naming convention embedded in infrastructure-as-code modules, with an audit policy for drift"
      },
      {
        "letter": "B",
        "text": "A monthly manual review of the portal"
      },
      {
        "letter": "C",
        "text": "A tag that records the intended name"
      },
      {
        "letter": "D",
        "text": "A resource lock on every resource group"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Naming is set at deployment, so the reliable enforcement point is the template or module that creates the resource. Embedding the convention in reusable infrastructure as code makes the correct name the default, and an audit policy can report resources that deviate. Tags record metadata rather than rename, locks prevent deletion, and manual review does not prevent drift.\n\nExam tip: Enforce naming where the name is created, then audit for exceptions.",
    "source": "Design governance - Naming conventions",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "governance",
      "architecture"
    ]
  },
  {
    "id": 55,
    "domain": "identity",
    "topic": "Selecting hybrid authentication methods",
    "stem": "A company requires cloud sign-in to continue during a datacentre outage and also wants to detect leaked credentials for synchronized users. Which two design choices support both requirements? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "A supported licence that includes leaked-credential detection"
      },
      {
        "letter": "B",
        "text": "Federation with AD FS in a single datacentre"
      },
      {
        "letter": "C",
        "text": "Password hash synchronisation as the authentication method"
      },
      {
        "letter": "D",
        "text": "A single pass-through authentication agent"
      }
    ],
    "answers": [
      "A",
      "C"
    ],
    "explanation": "Password hash synchronisation lets Microsoft Entra ID validate sign-in in the cloud, and the hash supports leaked-credential detection when the tenant is licensed for it. That combination meets both the outage and detection requirements. Federation and a single PTA agent both depend on on-premises infrastructure during sign-in and do not provide the same cloud-side detection.\n\nExam tip: Outage tolerance points to cloud validation; leaked-credential detection depends on the synced hash and licensing.",
    "source": "Design authentication and authorization solutions - Password hash synchronisation",
    "level": "hard",
    "style": "multi",
    "tags": [
      "identity",
      "continuity"
    ]
  },
  {
    "id": 56,
    "domain": "identity",
    "topic": "Metrics versus logs for alerting",
    "stem": "An architect must alert within one minute when a VM's CPU exceeds 90 percent, and also alert when a specific application error appears in the event log. Which data sources should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Metrics for the CPU alert and logs for the application error alert"
      },
      {
        "letter": "B",
        "text": "Azure Activity Log for both alerts"
      },
      {
        "letter": "C",
        "text": "Logs for both alerts"
      },
      {
        "letter": "D",
        "text": "Metrics for both alerts"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Platform metrics are numeric time series with low latency and are the right source for a threshold alert on CPU. Application errors in an event log are discrete text events, so a log-based alert query is required. Using logs for CPU adds ingestion latency to a condition that metrics already answer, and the Activity Log records control-plane operations rather than guest performance or application errors.\n\nExam tip: Metrics for fast numeric thresholds; logs for text, events, and multi-resource correlation.",
    "source": "Design a solution to log and monitor Azure resources - Metrics and logs",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "monitoring",
      "architecture"
    ]
  },
  {
    "id": 57,
    "domain": "identity",
    "topic": "Workspace consolidation trade-off",
    "stem": "A company runs 80 workloads. It is choosing between one shared Log Analytics workspace and a workspace per workload. Which trade-off statement is most accurate?",
    "options": [
      {
        "letter": "A",
        "text": "A workspace per workload always costs less and simplifies cross-workload queries"
      },
      {
        "letter": "B",
        "text": "A shared workspace simplifies correlation and central retention, but requires careful RBAC and table-level access design"
      },
      {
        "letter": "C",
        "text": "One workspace always costs less and has no access drawback"
      },
      {
        "letter": "D",
        "text": "Workspace count has no effect on query performance or access control"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A shared workspace makes cross-workload correlation and central retention policy simpler, and committed-tier pricing can reduce ingestion cost at high volume. The trade-off is that workspace-wide read access exposes all data, so resource-context access, table-level RBAC, and a clear ownership model are required. A workspace per workload isolates data but fragments queries and multiplies configuration.\n\nExam tip: Consolidate for correlation, then solve least privilege with scoped access rather than more workspaces.",
    "source": "Design a solution to log and monitor Azure resources - Workspace design",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "monitoring",
      "cost"
    ]
  },
  {
    "id": 58,
    "domain": "identity",
    "topic": "Policy initiative for a regulatory standard",
    "stem": "An auditor requires evidence that 60 separate controls are applied across all subscriptions. Which Azure construct should group the controls and report a single compliance view?",
    "options": [
      {
        "letter": "A",
        "text": "A single custom role with all permissions"
      },
      {
        "letter": "B",
        "text": "A policy initiative assigned at the management group"
      },
      {
        "letter": "C",
        "text": "Sixty individual policy assignments in each subscription"
      },
      {
        "letter": "D",
        "text": "Sixty resource locks"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A policy initiative groups multiple policy definitions into one assignable unit with a combined compliance view, so the auditor can see the regulatory posture across every subscription under the management group. Individual assignments multiply administration and reporting, locks do not evaluate configuration, and RBAC does not prove control compliance.\n\nExam tip: An initiative is the reporting and assignment unit for a standard.",
    "source": "Design governance - Azure Policy initiatives",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "governance",
      "security"
    ]
  },
  {
    "id": 59,
    "domain": "identity",
    "topic": "Conditional Access for guest users",
    "stem": "Partner guests can currently sign in without MFA. The company must require MFA for guests without affecting its own employees' existing policy. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "An access review for guest users"
      },
      {
        "letter": "B",
        "text": "A tenant-wide MFA policy with no exclusions"
      },
      {
        "letter": "C",
        "text": "A Conditional Access policy targeting guest and external users with an MFA grant control"
      },
      {
        "letter": "D",
        "text": "Per-user MFA enabled for every employee"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A Conditional Access policy can target the guest and external user directory role or all guest users and require MFA, leaving employee-specific policies untouched. A tenant-wide policy may conflict with existing employee controls, per-user MFA bypasses the policy model, and an access review recertifies access rather than enforcing authentication strength.\n\nExam tip: Target the population in the policy, not the whole tenant, when only guests need the control.",
    "source": "Design authentication and authorization solutions - Conditional Access",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "identity",
      "security"
    ]
  },
  {
    "id": 60,
    "domain": "identity",
    "topic": "Reserved capacity for Azure SQL",
    "stem": "A production Azure SQL database runs continuously with a stable DTU or vCore tier. Which option reduces cost while preserving the service tier?",
    "options": [
      {
        "letter": "A",
        "text": "Switching to the serverless tier at all times"
      },
      {
        "letter": "B",
        "text": "A spot VM running SQL Server"
      },
      {
        "letter": "C",
        "text": "A one- or three-year reserved capacity purchase for the SQL tier"
      },
      {
        "letter": "D",
        "text": "Disabling backups to reduce storage cost"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Reserved capacity for Azure SQL commits to a tier and region for one or three years and discounts the compute rate while the database stays on the same service tier. Serverless can reduce cost for intermittent use but may cost more for continuous load, spot VMs do not apply to the managed database service, and disabling backups risks recoverability.\n\nExam tip: Match the reservation to the stable tier; do not force a serverless model onto steady load.",
    "source": "Design governance - Cost optimization",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "cost",
      "database"
    ]
  },
  {
    "id": 61,
    "domain": "identity",
    "topic": "Moving resources between subscriptions",
    "stem": "A team must move a production application to a new subscription without rebuilding it. Which statement should guide the design?",
    "options": [
      {
        "letter": "A",
        "text": "Moving a resource group automatically moves its resource locks and role assignments"
      },
      {
        "letter": "B",
        "text": "Resource move support depends on the resource type, and dependencies and role assignments must be validated first"
      },
      {
        "letter": "C",
        "text": "Every Azure resource can be moved between subscriptions without limits"
      },
      {
        "letter": "D",
        "text": "A subscription move requires deleting and recreating all resources"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Azure supports moving many resource types between subscriptions and resource groups, but support varies by type and some resources cannot move. Dependencies, role assignments, locks, and policies must be reviewed, and the target subscription needs the required providers registered. Locks and role assignments are not automatically carried across in every case, and rebuilding is not always required.\n\nExam tip: Check the resource-move support list, then test the move in a non-production subscription.",
    "source": "Design governance - Subscription design",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "governance",
      "architecture"
    ]
  },
  {
    "id": 62,
    "domain": "identity",
    "topic": "Selecting landing zone components",
    "stem": "A new landing zone must provide central connectivity, identity services, and policy guardrails for application subscriptions. Which three components should be included? Select three.",
    "options": [
      {
        "letter": "A",
        "text": "A policy initiative assigned at the landing zone management group"
      },
      {
        "letter": "B",
        "text": "A separate tenant for each application team"
      },
      {
        "letter": "C",
        "text": "A platform management group with connectivity and identity subscriptions"
      },
      {
        "letter": "D",
        "text": "A hub virtual network for shared connectivity and inspection"
      }
    ],
    "answers": [
      "A",
      "C",
      "D"
    ],
    "explanation": "A landing zone separates the platform subscriptions that host connectivity and identity, applies a policy initiative at the management group so every child subscription inherits the guardrails, and uses a hub network for shared connectivity and inspection. A tenant per application team fragments identity and governance and is not a landing zone component.\n\nExam tip: Platform subscriptions, management group policy, and a hub network are the stable core of a landing zone.",
    "source": "Design governance - Landing zone design",
    "level": "hard",
    "style": "multi",
    "tags": [
      "governance",
      "architecture"
    ]
  },
  {
    "id": 63,
    "domain": "identity",
    "topic": "Access reviews for guest membership",
    "stem": "A company has 4,000 guest accounts, many of which belong to completed projects. The security team wants resource owners to confirm continued need every quarter. What should be configured?",
    "options": [
      {
        "letter": "A",
        "text": "A password expiration policy for guests"
      },
      {
        "letter": "B",
        "text": "A Conditional Access policy that blocks guests after 90 days"
      },
      {
        "letter": "C",
        "text": "An access review of guest group membership with quarterly recurrence and owner decision"
      },
      {
        "letter": "D",
        "text": "A resource lock on each project resource group"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Access reviews let reviewers, such as group owners or managers, confirm or remove access on a schedule, and the results are auditable. Quarterly recurrence matches the policy and automatically removes access that is not approved. A blanket Conditional Access block would remove legitimate guests, guest passwords are managed by the home tenant, and a lock does not review membership.\n\nExam tip: Access reviews answer whether access is still needed; Conditional Access answers under what conditions it works.",
    "source": "Design authentication and authorization solutions - Access reviews",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "identity",
      "governance"
    ]
  },
  {
    "id": 64,
    "domain": "identity",
    "topic": "Reducing alert noise with dynamic thresholds",
    "stem": "An operations team receives hundreds of CPU alerts every week because thresholds are fixed and workload patterns vary by day. What should the architect recommend?",
    "options": [
      {
        "letter": "A",
        "text": "A single static threshold set to the weekly maximum"
      },
      {
        "letter": "B",
        "text": "Dynamic thresholds with alert processing rules and suppressions during maintenance"
      },
      {
        "letter": "C",
        "text": "Disable the alerts and rely on user reports"
      },
      {
        "letter": "D",
        "text": "Move all alerts to the Activity Log"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Dynamic thresholds learn the normal pattern of a metric and alert on anomalous deviation, which reduces noise from predictable daily variation. Alert processing rules can suppress notifications during planned maintenance and route the remainder to the right action group. Disabling alerts removes detection, a maximum-based threshold is too insensitive, and the Activity Log does not contain guest performance metrics.\n\nExam tip: Tune the signal with dynamic thresholds and tune the delivery with action rules.",
    "source": "Design a solution to log and monitor Azure resources - Alert tuning",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "monitoring",
      "governance"
    ]
  },
  {
    "id": 65,
    "domain": "identity",
    "topic": "Identifying orphaned and unused resources",
    "stem": "A subscription's cost is rising, and the team suspects unattached disks, unused public IP addresses, and idle VMs. Which approach best identifies savings?",
    "options": [
      {
        "letter": "A",
        "text": "Moving the subscription to a new management group"
      },
      {
        "letter": "B",
        "text": "Azure Advisor cost recommendations combined with resource inventory queries"
      },
      {
        "letter": "C",
        "text": "Deleting all resources in the subscription"
      },
      {
        "letter": "D",
        "text": "Increasing the budget alert threshold"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Advisor identifies idle and underused resources with estimated savings, and Resource Graph or Log Analytics inventory queries find unattached disks, unused IPs, and stopped-but-allocated VMs. Together they produce an actionable cleanup list. Deleting everything is destructive, raising the budget hides the trend, and moving the management group does not change consumption.\n\nExam tip: Cost optimisation starts with inventory and utilisation evidence, then removal or rightsizing.",
    "source": "Design governance - Cost optimization",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "cost",
      "monitoring"
    ]
  },
  {
    "id": 66,
    "domain": "identity",
    "topic": "Tenant isolation for a regulated subsidiary",
    "stem": "A regulated subsidiary must have its own identity boundary, billing, and directory administrators, while the parent company retains emergency access. Which design meets the requirement?",
    "options": [
      {
        "letter": "A",
        "text": "A resource group per subsidiary in the parent subscription"
      },
      {
        "letter": "B",
        "text": "A management group inside the parent tenant with delegated RBAC"
      },
      {
        "letter": "C",
        "text": "A separate Microsoft Entra tenant for the subsidiary with a governed emergency-access process"
      },
      {
        "letter": "D",
        "text": "Shared global administrator accounts for both organisations"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A separate tenant gives the subsidiary its own directory boundary, identity administrators, and billing relationship. The parent can be granted a narrowly scoped, audited emergency-access path, such as a break-glass account or Lighthouse delegation, rather than sharing credentials. A management group or resource group does not provide a separate identity boundary, and shared administrator accounts defeat accountability.\n\nExam tip: Identity isolation requires a tenant boundary; RBAC scope alone is not isolation.",
    "source": "Design authentication and authorization solutions - Tenant design",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "identity",
      "governance"
    ]
  },
  {
    "id": 67,
    "domain": "identity",
    "topic": "Reusable governance artifacts with template specs",
    "stem": "A platform team wants application teams to deploy approved infrastructure patterns without editing the underlying templates. Which Azure feature should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A shared storage account containing raw JSON files"
      },
      {
        "letter": "B",
        "text": "A subscription-level resource lock"
      },
      {
        "letter": "C",
        "text": "A wiki page with copy-and-paste ARM snippets"
      },
      {
        "letter": "D",
        "text": "Template specs with RBAC-controlled access and versioned templates"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Template specs store an ARM template as a versioned Azure resource that authorised users can deploy without access to the template source, and RBAC controls who can use or modify the spec. That gives the platform team a governed catalogue. Raw JSON in a storage account can be altered, wiki snippets drift, and locks do not distribute templates.\n\nExam tip: Template specs package approved patterns; Bicep registries serve a similar role for modules.",
    "source": "Design governance - Infrastructure as code",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "governance",
      "architecture"
    ]
  },
  {
    "id": 68,
    "domain": "identity",
    "topic": "Benefits of password hash synchronisation",
    "stem": "A company is comparing password hash synchronisation with federation. Which two statements are correct? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "PHS requires an inbound firewall rule to the corporate network"
      },
      {
        "letter": "B",
        "text": "PHS lets Microsoft Entra ID validate passwords without calling on-premises infrastructure"
      },
      {
        "letter": "C",
        "text": "PHS enables leaked-credential detection when licensing supports it"
      },
      {
        "letter": "D",
        "text": "PHS stores each user's plaintext password in the tenant"
      }
    ],
    "answers": [
      "B",
      "C"
    ],
    "explanation": "Password hash synchronisation sends a hash of the on-premises password hash, so Entra ID validates sign-in in the cloud with no on-premises call, and the synchronized hash supports leaked-credential detection. The plaintext password is never stored, and PHS requires only outbound connectivity from the Entra Connect server, not an inbound rule.\n\nExam tip: PHS is cloud validation with a hash, not plaintext storage and not an inbound trust.",
    "source": "Design authentication and authorization solutions - Password hash synchronisation",
    "level": "hard",
    "style": "multi",
    "tags": [
      "identity",
      "security"
    ]
  },
  {
    "id": 69,
    "domain": "identity",
    "topic": "Centralised versus delegated administration",
    "stem": "A central platform team wants consistent controls, but business units need to operate their own workloads. Which operating model should the architect recommend?",
    "options": [
      {
        "letter": "A",
        "text": "Central team owns platform guardrails, business units own workload subscriptions within those guardrails"
      },
      {
        "letter": "B",
        "text": "Every business unit builds an independent governance model with no shared policy"
      },
      {
        "letter": "C",
        "text": "Business units receive owner rights at the tenant root"
      },
      {
        "letter": "D",
        "text": "Central team owns every resource and business units request changes by ticket"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A federated operating model keeps shared guardrails, identity, connectivity, and policy with the platform team while delegating day-to-day workload operations to the business units inside those boundaries. That balances consistency with autonomy. Central ownership of every resource becomes a bottleneck, root owner rights remove the guardrails, and fully independent models recreate governance per team.\n\nExam tip: Centralise the guardrails, delegate the workloads, and make the boundary explicit.",
    "source": "Design governance - Operating model",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "governance",
      "architecture"
    ]
  },
  {
    "id": 70,
    "domain": "storage",
    "topic": "Blob access tier for infrequently read records",
    "stem": "A company stores compliance records that are read about twice a year and must remain available within hours. Which blob access tier should it choose?",
    "options": [
      {
        "letter": "A",
        "text": "Cool"
      },
      {
        "letter": "B",
        "text": "Archive"
      },
      {
        "letter": "C",
        "text": "Cold"
      },
      {
        "letter": "D",
        "text": "Hot"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Archive is the lowest-cost tier for data that is rarely accessed, but rehydration can take hours and the blob cannot be read until it is complete. Records read only twice a year fit that pattern if the retrieval delay is acceptable. Hot and cool cost more for storage, and cold is intended for data accessed more often than archive but less than cool.\n\nExam tip: Archive trades retrieval latency for storage cost; check the rehydration window against the requirement.",
    "source": "Design a data storage solution for non-relational data - Blob access tiers",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "storage",
      "cost"
    ]
  },
  {
    "id": 71,
    "domain": "storage",
    "topic": "Zone redundancy for a storage account",
    "stem": "A workload must survive the loss of a single Azure availability zone in the primary region without failing over to another region. Which redundancy option should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Read-access geo-redundant storage"
      },
      {
        "letter": "B",
        "text": "Zone-redundant storage"
      },
      {
        "letter": "C",
        "text": "Locally redundant storage"
      },
      {
        "letter": "D",
        "text": "Geo-redundant storage"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Zone-redundant storage keeps three copies across separate availability zones in the primary region, so a zone failure does not lose the data and the account remains available. LRS keeps all copies in one datacentre. GRS and RA-GRS replicate to a secondary region but the primary copy is still LRS, so they address regional disaster rather than zone isolation.\n\nExam tip: Zone failure points to ZRS; region failure points to GRS or GZRS.",
    "source": "Design a data storage solution for non-relational data - Storage redundancy",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "storage",
      "continuity"
    ]
  },
  {
    "id": 72,
    "domain": "storage",
    "topic": "SMB file share for line-of-business applications",
    "stem": "Several Windows applications need a shared file path with NTFS-style permissions. Which Azure storage service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Files with SMB and identity-based authentication"
      },
      {
        "letter": "B",
        "text": "Azure Managed Disks attached to every server"
      },
      {
        "letter": "C",
        "text": "Blob Storage with a container per application"
      },
      {
        "letter": "D",
        "text": "Azure Queue Storage"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Azure Files provides SMB shares that applications can mount as a network path, and identity-based authentication integrates with AD DS, Microsoft Entra Domain Services, or Microsoft Entra Kerberos so NTFS ACLs can be enforced. Blob Storage uses an object API rather than a file share, managed disks attach to one VM at a time in most configurations, and Queue Storage is a messaging service.\n\nExam tip: Lift-and-shift file paths use Azure Files; new cloud-native object workloads use Blob Storage.",
    "source": "Design a data storage solution for non-relational data - Azure Files",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "storage",
      "identity"
    ]
  },
  {
    "id": 73,
    "domain": "storage",
    "topic": "Managed disk choice for a production SQL Server VM",
    "stem": "A SQL Server VM needs the lowest latency and the highest IOPS for its data files. Which managed disk type should be selected?",
    "options": [
      {
        "letter": "A",
        "text": "Standard SSD"
      },
      {
        "letter": "B",
        "text": "Premium SSD"
      },
      {
        "letter": "C",
        "text": "Ultra disk"
      },
      {
        "letter": "D",
        "text": "Standard HDD"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Ultra disks provide the highest IOPS and throughput with configurable performance and sub-millisecond latency, which suits a demanding SQL Server data volume. Premium SSD is a strong general-purpose choice but has lower ceilings, standard SSD is for light workloads, and standard HDD is unsuitable for production database data files.\n\nExam tip: Match disk type to the IOPS and latency requirement, not to the VM size alone.",
    "source": "Design a data storage solution for non-relational data - Managed disks",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "storage",
      "database"
    ]
  },
  {
    "id": 74,
    "domain": "storage",
    "topic": "Multi-region writes for a global application",
    "stem": "An application must accept writes in Europe and North America with low latency and automatic conflict resolution. Which data platform should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Cosmos DB with multi-region writes"
      },
      {
        "letter": "B",
        "text": "Azure Database for PostgreSQL with a read replica"
      },
      {
        "letter": "C",
        "text": "Azure SQL Database with active geo-replication"
      },
      {
        "letter": "D",
        "text": "SQL Server on a single Azure VM"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Cosmos DB supports multi-region writes, so each region accepts writes locally and the service resolves conflicts according to the configured policy. Active geo-replication for Azure SQL Database makes secondaries readable but writes go to the primary. A PostgreSQL read replica and a single SQL Server VM also have one write location.\n\nExam tip: Writes in multiple regions is the Cosmos DB signature; most relational services have one primary writer.",
    "source": "Design a data storage solution for non-relational data - Cosmos DB",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "database",
      "continuity"
    ]
  },
  {
    "id": 75,
    "domain": "storage",
    "topic": "Lifecycle management for aging blobs",
    "stem": "A company wants blobs to move from hot to cool after 30 days and to archive after 180 days without application changes. What should be configured?",
    "options": [
      {
        "letter": "A",
        "text": "A nightly script that copies blobs"
      },
      {
        "letter": "B",
        "text": "A lifecycle management rule on the storage account"
      },
      {
        "letter": "C",
        "text": "Blob versioning only"
      },
      {
        "letter": "D",
        "text": "A resource lock on the container"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A lifecycle management policy evaluates blob age and last access and can transition objects between hot, cool, cold, and archive tiers, or delete them. It runs as a platform feature without application changes. A custom copy script adds operational risk, versioning keeps history rather than changing the current tier, and a lock prevents deletion.\n\nExam tip: Lifecycle rules handle tiering and expiry; design the rule against the access pattern.",
    "source": "Design a data storage solution for non-relational data - Blob lifecycle",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "storage",
      "cost"
    ]
  },
  {
    "id": 76,
    "domain": "storage",
    "topic": "Last-access tracking for lifecycle decisions",
    "stem": "A storage administrator wants lifecycle rules to move blobs to cool only when they have not been read for 45 days. What must be enabled?",
    "options": [
      {
        "letter": "A",
        "text": "Last access time tracking"
      },
      {
        "letter": "B",
        "text": "A private endpoint"
      },
      {
        "letter": "C",
        "text": "Blob soft delete"
      },
      {
        "letter": "D",
        "text": "Immutable storage"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Lifecycle rules can use last access time only when access tracking is enabled on the storage account, because the platform must record when each blob was last read. Without tracking, a rule can only use creation or modification time. Soft delete, immutability, and private endpoints do not record read access for lifecycle evaluation.\n\nExam tip: Age-based rules use modification time; access-based rules need access tracking switched on.",
    "source": "Design a data storage solution for non-relational data - Blob lifecycle",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "storage",
      "cost"
    ]
  },
  {
    "id": 77,
    "domain": "storage",
    "topic": "Zone-redundant storage for a regional application",
    "stem": "An application runs in three availability zones in one region and needs storage that remains writable if one zone fails. It does not need cross-region replication. Which redundancy should be selected?",
    "options": [
      {
        "letter": "A",
        "text": "LRS"
      },
      {
        "letter": "B",
        "text": "ZRS"
      },
      {
        "letter": "C",
        "text": "RA-GRS"
      },
      {
        "letter": "D",
        "text": "GRS"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "ZRS spreads replicas across three availability zones in the primary region, so the storage remains available and writable when one zone fails. LRS keeps all replicas in a single datacentre. GRS and RA-GRS add a secondary region, which is unnecessary for a zone-only requirement and adds cost and replication lag.\n\nExam tip: Match the redundancy to the failure domain the business actually requires.",
    "source": "Design a data storage solution for non-relational data - Storage redundancy",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "storage",
      "continuity"
    ]
  },
  {
    "id": 78,
    "domain": "storage",
    "topic": "Read access to a secondary region",
    "stem": "Analysts must read blob data from a secondary region during a primary outage, but the application cannot perform a full account failover. Which redundancy option supports read access to the secondary endpoint?",
    "options": [
      {
        "letter": "A",
        "text": "RA-GRS"
      },
      {
        "letter": "B",
        "text": "GRS"
      },
      {
        "letter": "C",
        "text": "LRS"
      },
      {
        "letter": "D",
        "text": "ZRS"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "RA-GRS provides geo-replication to a secondary region and exposes a read-only secondary endpoint, so analysts can read data without initiating a failover. GRS also replicates but does not permit reads from the secondary until a failover. LRS and ZRS do not replicate to another region.\n\nExam tip: The \"RA\" prefix is the read-access secondary endpoint; it is not automatic failover.",
    "source": "Design a data storage solution for non-relational data - Storage redundancy",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "storage",
      "continuity"
    ]
  },
  {
    "id": 79,
    "domain": "storage",
    "topic": "Identity-based access for Azure Files",
    "stem": "A company wants users to access an Azure file share with their AD DS accounts and existing NTFS permissions. Which configuration is required?",
    "options": [
      {
        "letter": "A",
        "text": "A storage account key distributed to every user"
      },
      {
        "letter": "B",
        "text": "A SAS token embedded in a login script"
      },
      {
        "letter": "C",
        "text": "Azure Files identity-based authentication with a domain-joined client and share-level role assignment"
      },
      {
        "letter": "D",
        "text": "Anonymous access enabled on the share"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Azure Files supports identity-based authentication for SMB, using AD DS, Microsoft Entra Domain Services, or Microsoft Entra Kerberos depending on the client scenario. The user needs a role assignment that grants share-level access, and NTFS ACLs then apply. Storage account keys and SAS tokens grant broad or time-bound access without individual identity, and anonymous access is not the design.\n\nExam tip: Share-level RBAC grants the mount; NTFS ACLs decide the folder and file access.",
    "source": "Design a data storage solution for non-relational data - Azure Files identity",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "storage",
      "identity"
    ]
  },
  {
    "id": 80,
    "domain": "storage",
    "topic": "SQL Managed Instance for near-complete SQL Server compatibility",
    "stem": "A company must migrate an application that uses SQL Server Agent, cross-database queries, and CLR. It wants a managed platform with minimal code change. Which service should be selected?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Synapse dedicated SQL pool"
      },
      {
        "letter": "B",
        "text": "Azure SQL Database single database"
      },
      {
        "letter": "C",
        "text": "Azure SQL Managed Instance"
      },
      {
        "letter": "D",
        "text": "Azure Database for MySQL"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "SQL Managed Instance provides near-complete SQL Server engine compatibility, including SQL Server Agent, cross-database queries, CLR, and linked servers, while remaining a managed platform. Azure SQL Database single database has a narrower surface for these features, MySQL is a different engine, and Synapse is an analytical warehouse rather than an OLTP replacement.\n\nExam tip: If the application depends on instance-scoped SQL Server features, start with Managed Instance.",
    "source": "Design a data storage solution for relational data - SQL Managed Instance",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "database",
      "architecture"
    ]
  },
  {
    "id": 81,
    "domain": "storage",
    "topic": "Cosmos DB consistency for a global read-heavy app",
    "stem": "Users must never see data older than their own writes, but the application can tolerate slightly stale reads from other users. Which Cosmos DB consistency level fits best?",
    "options": [
      {
        "letter": "A",
        "text": "Strong"
      },
      {
        "letter": "B",
        "text": "Bounded staleness"
      },
      {
        "letter": "C",
        "text": "Session"
      },
      {
        "letter": "D",
        "text": "Eventual"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Session consistency guarantees monotonic reads, monotonic writes, read-your-writes, and write-follows-reads within a session, which is exactly the \"never older than my own write\" requirement. It is also the default and offers good latency. Strong costs more latency across regions, bounded staleness adds a configured lag, and eventual does not guarantee read-your-writes.\n\nExam tip: Read-your-own-writes maps to session consistency; global strong consistency is the expensive exception.",
    "source": "Design a data storage solution for non-relational data - Cosmos DB consistency",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "database",
      "architecture"
    ]
  },
  {
    "id": 82,
    "domain": "storage",
    "topic": "Dedicated SQL pool for enterprise reporting",
    "stem": "A company needs a petabyte-scale relational warehouse with distributed query processing for BI reports. Which component of Azure Synapse should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure SQL Database hyperscale"
      },
      {
        "letter": "B",
        "text": "Serverless SQL pool over the data lake"
      },
      {
        "letter": "C",
        "text": "Cosmos DB analytical store"
      },
      {
        "letter": "D",
        "text": "Dedicated SQL pool"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A dedicated SQL pool provisions compute and storage separately and uses distributed tables and massively parallel processing for large relational warehouse workloads. Serverless SQL pool is pay-per-query over files and suits exploration rather than a provisioned warehouse. Azure SQL Database hyperscale is an OLTP database, and the Cosmos analytical store serves operational data without a relational warehouse model.\n\nExam tip: Provisioned warehouse performance points to a dedicated SQL pool; ad hoc file queries point to serverless.",
    "source": "Design data integration - Azure Synapse Analytics",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "database",
      "architecture"
    ]
  },
  {
    "id": 83,
    "domain": "storage",
    "topic": "Data Factory integration runtime for on-premises sources",
    "stem": "Azure Data Factory must copy data from an on-premises SQL Server without opening inbound firewall ports. Which component should be deployed?",
    "options": [
      {
        "letter": "A",
        "text": "An Azure integration runtime in the target region only"
      },
      {
        "letter": "B",
        "text": "A self-hosted integration runtime on a machine that can reach both the source and Azure"
      },
      {
        "letter": "C",
        "text": "A public endpoint on the SQL Server"
      },
      {
        "letter": "D",
        "text": "A VPN gateway with no data factory configuration"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A self-hosted integration runtime runs on a machine inside the corporate network, connects outbound to Data Factory, and reaches the on-premises source locally, so no inbound port is required. The Azure integration runtime is for cloud data stores and cannot directly reach a private on-premises server. A VPN alone does not provide the copy agent, and exposing a public endpoint weakens security.\n\nExam tip: Self-hosted integration runtime for private networks; Azure integration runtime for cloud endpoints.",
    "source": "Design data integration - Integration runtime",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "database",
      "networking"
    ]
  },
  {
    "id": 84,
    "domain": "storage",
    "topic": "Disk performance tiers and VM limits",
    "stem": "A VM's data disk is at its IOPS limit although the disk SKU supports more. What should the architect check first?",
    "options": [
      {
        "letter": "A",
        "text": "The blob access tier"
      },
      {
        "letter": "B",
        "text": "The file share quota"
      },
      {
        "letter": "C",
        "text": "The storage account replication setting"
      },
      {
        "letter": "D",
        "text": "The VM size's maximum IOPS and throughput for attached disks"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Managed disk performance is bounded by both the disk SKU and the VM size, and the VM's disk-level IOPS and throughput caps can be lower than the disk's own limit. If the VM cap is reached, changing the disk SKU will not help; the VM series or disk striping must change. Replication, blob tiers, and file share quotas do not govern attached managed disk IOPS.\n\nExam tip: Performance is the minimum of the disk limit and the VM limit.",
    "source": "Design a data storage solution for non-relational data - Managed disk performance",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage",
      "compute"
    ]
  },
  {
    "id": 85,
    "domain": "storage",
    "topic": "Private endpoint for a storage account",
    "stem": "A storage account must be reachable only from a specific virtual network, with no public data-plane access. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "An IP allow list that includes every Azure region"
      },
      {
        "letter": "B",
        "text": "A service endpoint with the storage firewall set to allow all networks"
      },
      {
        "letter": "C",
        "text": "A private endpoint in the workload subnet plus public network access disabled and private DNS"
      },
      {
        "letter": "D",
        "text": "A SAS token with a long expiry"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A private endpoint places a private IP for the storage service in the workload subnet, and disabling public network access removes the public data-plane path. Private DNS resolves the storage name to that private IP, so clients use the private route automatically. A service endpoint still uses the public endpoint, a SAS token does not restrict the network path, and a broad IP allow list defeats the isolation.\n\nExam tip: Private endpoint plus public access disabled plus private DNS is the complete private design.",
    "source": "Design a data storage solution for non-relational data - Private endpoints",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage",
      "networking"
    ]
  },
  {
    "id": 86,
    "domain": "storage",
    "topic": "Azure File Sync for branch file servers",
    "stem": "A company has 20 branch file servers with limited local storage and wants a central Azure copy with cloud tiering. What should be deployed?",
    "options": [
      {
        "letter": "A",
        "text": "A separate storage account per branch with no sync"
      },
      {
        "letter": "B",
        "text": "Azure File Sync with a sync group, cloud endpoint, and server endpoints"
      },
      {
        "letter": "C",
        "text": "DFS Replication between all branch servers"
      },
      {
        "letter": "D",
        "text": "Azure Backup for each file server only"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Azure File Sync uses a sync group to connect an Azure file share as the cloud endpoint with each branch server as a server endpoint, and cloud tiering keeps frequently used files local while older data stays in Azure. DFS Replication has no cloud tier, a separate account per branch has no central copy, and backup alone does not provide a synchronized namespace.\n\nExam tip: One sync group, one cloud endpoint, many server endpoints; tiering is per server endpoint.",
    "source": "Design a data storage solution for relational data - Azure File Sync",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage",
      "continuity"
    ]
  },
  {
    "id": 87,
    "domain": "storage",
    "topic": "Long-term retention for Azure SQL backups",
    "stem": "A regulator requires monthly database backups to be retained for seven years. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "Long-term retention on the Azure SQL server or managed instance"
      },
      {
        "letter": "B",
        "text": "Geo-redundant backup storage only"
      },
      {
        "letter": "C",
        "text": "A manual export every month to a developer workstation"
      },
      {
        "letter": "D",
        "text": "Point-in-time restore with a seven-year window"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Long-term retention stores full backups for weekly, monthly, or yearly periods up to ten years, which covers the seven-year requirement and keeps the backups in Azure-managed storage. Geo-redundant backup storage improves durability but does not extend retention, and point-in-time restore is limited to the configured short-term window.\n\nExam tip: Compliance retention is LTR; operational recovery is point-in-time restore.",
    "source": "Design a solution for backup and disaster recovery - Azure SQL backup",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "database",
      "continuity"
    ]
  },
  {
    "id": 88,
    "domain": "storage",
    "topic": "Table Storage for structured key-value data",
    "stem": "An application needs a low-cost, schemaless store for millions of small entities keyed by tenant and device, with no complex queries. Which storage service fits best?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Managed Disks"
      },
      {
        "letter": "B",
        "text": "Azure Queue Storage"
      },
      {
        "letter": "C",
        "text": "Azure Files"
      },
      {
        "letter": "D",
        "text": "Azure Table Storage"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Table Storage is a schemaless key-value store with a partition key and row key, suited to high-volume, low-cost entity storage and point queries by those keys. Azure Files is a file share, managed disks are block storage, and Queue Storage handles messages rather than persistent entities.\n\nExam tip: Partition key design drives Table Storage scale; avoid hot partitions.",
    "source": "Design a data storage solution for non-relational data - Table Storage",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage",
      "database"
    ]
  },
  {
    "id": 89,
    "domain": "storage",
    "topic": "Hierarchical namespace for a data lake",
    "stem": "A analytics team needs directory-level ACLs and efficient rename operations over petabytes of files in Blob Storage. What should be enabled?",
    "options": [
      {
        "letter": "A",
        "text": "Immutable storage"
      },
      {
        "letter": "B",
        "text": "A CDN endpoint"
      },
      {
        "letter": "C",
        "text": "Hierarchical namespace on the storage account"
      },
      {
        "letter": "D",
        "text": "Blob versioning"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Hierarchical namespace turns Blob Storage into Data Lake Storage Gen2, adding a real directory structure, POSIX-style ACLs, and efficient directory rename and delete operations. Versioning keeps object history, immutability prevents modification, and a CDN caches content; none provides directory semantics.\n\nExam tip: Data Lake Storage Gen2 is Blob Storage plus hierarchical namespace.",
    "source": "Design data integration - Data Lake Storage",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage",
      "database"
    ]
  },
  {
    "id": 90,
    "domain": "storage",
    "topic": "Encryption at rest for managed disks",
    "stem": "A security policy requires managed disk encryption with customer-managed keys in a key vault, including control over key rotation. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Storage account shared key access"
      },
      {
        "letter": "B",
        "text": "Server-side encryption with a disk encryption set backed by Azure Key Vault"
      },
      {
        "letter": "C",
        "text": "BitLocker inside the guest OS only"
      },
      {
        "letter": "D",
        "text": "Platform-managed keys with no key vault"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A disk encryption set lets managed disks use customer-managed keys stored in Azure Key Vault or Managed HSM, and key rotation and access are controlled through the vault. Platform-managed keys encrypt by default but do not give the customer key custody. Guest-level BitLocker is complementary and does not satisfy a platform key requirement, and shared key access is an authorization setting.\n\nExam tip: Customer-managed disk encryption is a disk encryption set plus a key vault key.",
    "source": "Design a data storage solution for non-relational data - Disk encryption",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage",
      "security"
    ]
  },
  {
    "id": 91,
    "domain": "storage",
    "topic": "Storage firewall with trusted Azure services",
    "stem": "A storage account must deny public access but still allow Azure Backup and Azure Monitor to write to it. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "Public access enabled with an IP allow list for all Azure IP ranges"
      },
      {
        "letter": "B",
        "text": "Selected networks plus the \"allow trusted Microsoft services\" exception, or private endpoints for the services"
      },
      {
        "letter": "C",
        "text": "Disable the firewall and rely on SAS tokens"
      },
      {
        "letter": "D",
        "text": "A resource lock on the storage account"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "The storage firewall can restrict access to selected virtual networks and IP ranges while allowing trusted Microsoft services that are registered for the exception, such as Backup. For services that support private endpoints, a private endpoint is the stronger design. Opening the account to every Azure IP range or disabling the firewall removes the restriction.\n\nExam tip: Trusted-service exceptions are convenient but narrower private endpoints are the stronger control.",
    "source": "Design a data storage solution for non-relational data - Storage network security",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage",
      "security"
    ]
  },
  {
    "id": 92,
    "domain": "storage",
    "topic": "Choosing redundancy from a diagram",
    "stem": "Review the storage redundancy diagram. A workload requires six copies of data, synchronous writes across three zones in the primary region, and asynchronous replication to a secondary region. Which option matches?",
    "options": [
      {
        "letter": "A",
        "text": "LRS"
      },
      {
        "letter": "B",
        "text": "GRS"
      },
      {
        "letter": "C",
        "text": "ZRS"
      },
      {
        "letter": "D",
        "text": "GZRS"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "GZRS combines zone-redundant storage in the primary region with asynchronous replication to a secondary region, giving three zone copies plus the secondary copy set. GRS uses LRS in the primary region, so it does not provide zone redundancy. ZRS has no secondary region, and LRS has neither zones nor a secondary region.\n\nExam tip: GZRS = ZRS plus geo; RA-GZRS adds read access at the secondary.",
    "source": "Design a data storage solution for non-relational data - Storage redundancy",
    "diagram": "storage-redundancy",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "storage",
      "continuity"
    ]
  },
  {
    "id": 93,
    "domain": "storage",
    "topic": "Data platform selection from a diagram",
    "stem": "Review the data platform diagram. A workload needs a globally distributed, schemaless database with single-digit millisecond reads and writes in several regions. Which platform should be selected?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Synapse dedicated SQL pool"
      },
      {
        "letter": "B",
        "text": "Azure SQL Database"
      },
      {
        "letter": "C",
        "text": "Azure Database for PostgreSQL"
      },
      {
        "letter": "D",
        "text": "Azure Cosmos DB"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Cosmos DB is the globally distributed, schemaless database with multi-region replication and low-latency reads and writes at the configured consistency level. Azure SQL Database and PostgreSQL are relational engines with a primary write region, and a Synapse dedicated pool is an analytical warehouse rather than a low-latency operational store.\n\nExam tip: Global distribution plus schemaless plus low latency is the Cosmos DB decision.",
    "source": "Design a data storage solution for non-relational data - Cosmos DB",
    "diagram": "data-platform",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "database",
      "architecture"
    ]
  },
  {
    "id": 94,
    "domain": "storage",
    "topic": "Private data path from an application subnet",
    "stem": "Review the private connectivity diagram. The application must reach Azure SQL with no public endpoint and must resolve the database name automatically. Which two components are required?",
    "options": [
      {
        "letter": "A",
        "text": "A NAT gateway and an IP allow list"
      },
      {
        "letter": "B",
        "text": "A private endpoint and a private DNS zone linked to the virtual network"
      },
      {
        "letter": "C",
        "text": "A VPN gateway and a hosts file entry"
      },
      {
        "letter": "D",
        "text": "A service endpoint and a public DNS record"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A private endpoint gives Azure SQL a private IP in the subnet, and a private DNS zone linked to the virtual network resolves the logical server name to that IP so the application connects without a connection-string change. A service endpoint still uses the public endpoint, a hosts file does not scale, and NAT or IP allow lists do not remove public exposure.\n\nExam tip: The endpoint provides the path; private DNS makes the name follow the path.",
    "source": "Design a data storage solution for non-relational data - Private endpoints",
    "diagram": "private-connectivity",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "storage",
      "networking"
    ]
  },
  {
    "id": 95,
    "domain": "storage",
    "topic": "Geo-redundancy and failover from a diagram",
    "stem": "Review the storage redundancy diagram. The business requires a recovery point objective of 15 minutes for blob data and a manual, customer-initiated regional failover. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "GRS or GZRS with account failover planning"
      },
      {
        "letter": "B",
        "text": "ZRS with versioning"
      },
      {
        "letter": "C",
        "text": "LRS with blob snapshots"
      },
      {
        "letter": "D",
        "text": "RA-GRS with read-only access only"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Geo-redundant storage replicates asynchronously to a secondary region, and the replication lag is typically within the 15-minute objective for supported workloads. A customer-initiated account failover promotes the secondary when the primary is unavailable. LRS and ZRS have no secondary region, and RA-GRS provides read access but not the failover the requirement calls for.\n\nExam tip: Check the documented replication lag against the RPO; failover is a separate decision from read access.",
    "source": "Design a data storage solution for non-relational data - Storage failover",
    "diagram": "storage-redundancy",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "storage",
      "continuity"
    ]
  },
  {
    "id": 96,
    "domain": "storage",
    "topic": "Analytical versus operational store from a diagram",
    "stem": "Review the data platform diagram. A team must run large aggregations over years of Parquet files with pay-per-query pricing and no provisioned cluster. Which choice fits?",
    "options": [
      {
        "letter": "A",
        "text": "Cosmos DB with analytical store"
      },
      {
        "letter": "B",
        "text": "Azure Managed Disks with SQL Server"
      },
      {
        "letter": "C",
        "text": "Synapse serverless SQL pool"
      },
      {
        "letter": "D",
        "text": "Azure SQL Database business critical"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A Synapse serverless SQL pool queries files in the data lake with a pay-per-query model and no provisioned compute, which suits ad hoc aggregation over large Parquet datasets. Azure SQL Database is a provisioned OLTP engine, Cosmos analytical store serves operational data with columnar storage but is not a general file query service, and managed disks provide block storage rather than a query engine.\n\nExam tip: Files in a lake plus ad hoc SQL plus no cluster is serverless SQL.",
    "source": "Design data integration - Azure Synapse Analytics",
    "diagram": "data-platform",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "database",
      "architecture"
    ]
  },
  {
    "id": 97,
    "domain": "storage",
    "topic": "Protecting blob data from accidental deletion",
    "stem": "A storage account holds critical documents. The team must be able to recover a deleted blob and also recover an earlier version of an overwritten blob. Which two features should be enabled? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "Blob soft delete"
      },
      {
        "letter": "B",
        "text": "A read-only resource lock"
      },
      {
        "letter": "C",
        "text": "Blob versioning"
      },
      {
        "letter": "D",
        "text": "Static website hosting"
      }
    ],
    "answers": [
      "A",
      "C"
    ],
    "explanation": "Blob soft delete retains deleted blobs for a configured retention period so they can be restored, and blob versioning keeps prior versions when a blob is overwritten. Together they cover both accidental deletion and accidental overwrite. A read-only lock prevents changes but is not a recovery mechanism, and static website hosting is unrelated.\n\nExam tip: Soft delete covers deletion; versioning covers overwrite and change history.",
    "source": "Design a data storage solution for non-relational data - Blob protection",
    "level": "medium",
    "style": "multi",
    "tags": [
      "storage",
      "continuity"
    ]
  },
  {
    "id": 98,
    "domain": "storage",
    "topic": "Assessing a SQL Server migration",
    "stem": "A company plans to migrate 200 SQL Server databases to Azure. Which two activities should be completed before choosing between Azure SQL Database and SQL Managed Instance? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "Confirm instance-level dependencies such as SQL Agent, cross-database queries, and CLR"
      },
      {
        "letter": "B",
        "text": "Assume every database fits the single-database model"
      },
      {
        "letter": "C",
        "text": "Delete all databases to simplify the inventory"
      },
      {
        "letter": "D",
        "text": "Assess feature usage and compatibility with Data Migration Assistant or Azure Migrate"
      }
    ],
    "answers": [
      "A",
      "D"
    ],
    "explanation": "A compatibility assessment identifies unsupported or deprecated features, and an inventory of instance-level dependencies shows whether the workload needs the broader SQL Server surface that Managed Instance provides. The service choice follows those findings. Deleting databases is destructive, and assuming single-database compatibility ignores the features that often drive the decision.\n\nExam tip: Let feature evidence choose the target, not the target constrain the assessment.",
    "source": "Design migrations - SQL Server assessment",
    "level": "medium",
    "style": "multi",
    "tags": [
      "database",
      "architecture"
    ]
  },
  {
    "id": 99,
    "domain": "storage",
    "topic": "Cosmos DB partition key for a multi-tenant workload",
    "stem": "A Cosmos DB container is throttled because most writes target a few large tenant IDs. Which change should the architect make?",
    "options": [
      {
        "letter": "A",
        "text": "Increase the consistency level to strong"
      },
      {
        "letter": "B",
        "text": "Add a read replica in another region"
      },
      {
        "letter": "C",
        "text": "Choose a partition key with higher cardinality that spreads writes, such as a compound tenant and device key"
      },
      {
        "letter": "D",
        "text": "Switch to serverless capacity mode"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Cosmos DB partitions data by the partition key, and a low-cardinality or skewed key creates hot logical partitions that hit the throughput limit for that key range. A higher-cardinality key that distributes both reads and writes across partitions removes the hotspot. Consistency level, read replicas, and capacity mode do not fix a skewed partition key.\n\nExam tip: Partition key choice is the scale unit; no amount of RU budget fixes a hot partition.",
    "source": "Design a data storage solution for non-relational data - Cosmos DB partitioning",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "database",
      "storage"
    ]
  },
  {
    "id": 100,
    "domain": "storage",
    "topic": "Minimising downtime for a SQL Server migration",
    "stem": "A 4 TB SQL Server database must move to Azure with less than one hour of downtime. Which approach should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A log-shipping or Data Migration Service continuous sync cutover after a baseline restore"
      },
      {
        "letter": "B",
        "text": "Export every table to CSV and import it"
      },
      {
        "letter": "C",
        "text": "Detach the database files and copy them once"
      },
      {
        "letter": "D",
        "text": "A full backup and restore during a weekend outage"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A baseline restore followed by continuous log or change synchronization keeps the target close to the source, and the cutover only needs to stop writes briefly and apply the final changes. A single backup and restore of 4 TB is unlikely to fit a one-hour window. CSV export and a one-time file copy do not provide a controlled cutover with minimal downtime.\n\nExam tip: Large database, small downtime means continuous sync plus a short cutover, not a faster copy.",
    "source": "Design migrations - SQL Server migration",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "database",
      "continuity"
    ]
  },
  {
    "id": 101,
    "domain": "storage",
    "topic": "Geo-restore versus point-in-time restore",
    "stem": "The primary Azure SQL region is unavailable, and the business must restore the database in another region from the latest geo-replicated backup. Which capability should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Point-in-time restore to the same server"
      },
      {
        "letter": "B",
        "text": "Geo-restore to a new server in the secondary region"
      },
      {
        "letter": "C",
        "text": "A database copy within the same region"
      },
      {
        "letter": "D",
        "text": "Long-term retention restore to the original server"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Geo-restore creates a new database from the most recent geo-replicated backup in a different region, which is the recovery path when the primary region is unavailable. Point-in-time restore and database copy target the same region and server, and an LTR restore still requires a reachable target and is intended for retained backups rather than regional recovery.\n\nExam tip: Region loss = geo-restore or failover group; data corruption = point-in-time restore.",
    "source": "Design a solution for backup and disaster recovery - Azure SQL recovery",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "database",
      "continuity"
    ]
  },
  {
    "id": 102,
    "domain": "storage",
    "topic": "WORM storage for regulatory records",
    "stem": "A regulator requires that records cannot be modified or deleted for seven years, even by a storage administrator. Which feature should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Immutable blob storage with a time-based retention policy or legal hold"
      },
      {
        "letter": "B",
        "text": "Blob versioning with a lifecycle rule"
      },
      {
        "letter": "C",
        "text": "Blob soft delete with a seven-year retention"
      },
      {
        "letter": "D",
        "text": "A CanNotDelete resource lock"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Immutable storage enforces WORM protection, and a time-based retention policy prevents modification and deletion for the configured period even by users with administrative rights. A legal hold provides indefinite immutability until cleared. Soft delete, a resource lock at the account level, and versioning do not provide the required per-object immutability guarantee.\n\nExam tip: Regulatory WORM is immutable blob storage, not a lock or a backup.",
    "source": "Design a data storage solution for non-relational data - Immutable storage",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "storage",
      "security"
    ]
  },
  {
    "id": 103,
    "domain": "storage",
    "topic": "Azure Files access for Entra joined clients",
    "stem": "A company has Microsoft Entra joined Windows 11 clients with no AD DS domain. Users must access Azure file shares with their Entra ID identities. Which authentication should be configured?",
    "options": [
      {
        "letter": "A",
        "text": "Storage account key access for all users"
      },
      {
        "letter": "B",
        "text": "Microsoft Entra Kerberos for Azure Files with the required client and tenant configuration"
      },
      {
        "letter": "C",
        "text": "NFS 4.1 with anonymous access"
      },
      {
        "letter": "D",
        "text": "AD DS Kerberos with a domain-joined storage account"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Microsoft Entra Kerberos lets Entra joined and hybrid joined Windows clients obtain a Kerberos ticket for Azure Files using their Entra ID identity, without an AD DS domain. It requires the correct tenant and client configuration and a share-level role assignment. AD DS Kerberos needs domain membership, shared keys remove individual identity, and NFS does not provide Windows identity-based SMB access.\n\nExam tip: No domain but Windows clients points to Entra Kerberos; domain clients can use AD DS.",
    "source": "Design a data storage solution for non-relational data - Azure Files identity",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "storage",
      "identity"
    ]
  },
  {
    "id": 104,
    "domain": "storage",
    "topic": "Planning a storage account failover",
    "stem": "A storage account uses RA-GRS. The primary region fails, and the business decides to fail over. What must the architect confirm before initiating the failover?",
    "options": [
      {
        "letter": "A",
        "text": "That all blobs are in the archive tier"
      },
      {
        "letter": "B",
        "text": "That the account key has been rotated in the last 24 hours"
      },
      {
        "letter": "C",
        "text": "That the account is LRS and has no secondary"
      },
      {
        "letter": "D",
        "text": "The last sync time and the acceptable data loss, then expect a DNS change and client reconnection"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Customer-initiated failover promotes the secondary region, and the last sync time shows how much data may not have replicated, which must be compared with the RPO. After failover the storage endpoint DNS changes, so clients must reconnect, and the account becomes locally redundant in the new primary until geo-replication is re-enabled. LRS accounts cannot fail over, archive tier and key rotation are not the gating factors.\n\nExam tip: Failover is an RPO decision first and a DNS/connection decision second.",
    "source": "Design a data storage solution for non-relational data - Storage failover",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "storage",
      "continuity"
    ]
  },
  {
    "id": 105,
    "domain": "storage",
    "topic": "Table distribution in a dedicated SQL pool",
    "stem": "A dedicated SQL pool has a large fact table that is frequently joined to a smaller dimension table. Queries show heavy data movement. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Hash-distribute the fact table on a high-cardinality join key and replicate the small dimension tables"
      },
      {
        "letter": "B",
        "text": "Round-robin distribute all tables"
      },
      {
        "letter": "C",
        "text": "Use a single distribution for the whole warehouse"
      },
      {
        "letter": "D",
        "text": "Replicate every table"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Hash distribution colocates rows with the same key on the same distribution, and replicating small dimension tables avoids shuffling them during joins. That reduces data movement for the common join pattern. Replicating a large fact table multiplies storage and load cost, round-robin distribution does not colocate join keys, and a single distribution removes parallelism.\n\nExam tip: Distribute the large table by its join key and replicate the small dimensions.",
    "source": "Design data integration - Dedicated SQL pool design",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "database",
      "compute"
    ]
  },
  {
    "id": 106,
    "domain": "storage",
    "topic": "High availability for a self-hosted integration runtime",
    "stem": "A Data Factory pipeline depends on a self-hosted integration runtime that runs on one server. The business requires continued copying if that server fails. What should the architect do?",
    "options": [
      {
        "letter": "A",
        "text": "Replace the self-hosted runtime with an Azure integration runtime"
      },
      {
        "letter": "B",
        "text": "Increase the copy parallelism on the existing node"
      },
      {
        "letter": "C",
        "text": "Create a second Data Factory in another region"
      },
      {
        "letter": "D",
        "text": "Install a second node in the same self-hosted integration runtime and place nodes in separate failure domains"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A self-hosted integration runtime supports multiple nodes in a high-availability cluster, and the nodes share the work and provide redundancy. Placing them on separate hosts or sites protects against a single machine failure. A second Data Factory does not make the on-premises runtime highly available, an Azure integration runtime cannot reach the private source, and parallelism does not address node failure.\n\nExam tip: Self-hosted IR HA is multiple nodes in one runtime, not multiple factories.",
    "source": "Design data integration - Integration runtime high availability",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "database",
      "continuity"
    ]
  },
  {
    "id": 107,
    "domain": "storage",
    "topic": "Disk bursting for a small premium disk",
    "stem": "A small premium SSD experiences short daily spikes that exceed its provisioned IOPS, then returns to a low baseline. The team wants to absorb the spikes without over-provisioning. Which feature should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A larger standard HDD"
      },
      {
        "letter": "B",
        "text": "Disk bursting on the premium SSD"
      },
      {
        "letter": "C",
        "text": "Blob lifecycle management"
      },
      {
        "letter": "D",
        "text": "A read-only resource lock"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Premium SSD bursting lets a smaller disk use surplus performance for short periods when its baseline is exceeded, which matches a low baseline with brief spikes. That avoids paying for a permanently larger disk. A standard HDD has lower baseline performance, lifecycle rules manage blob tiers, and a lock affects changes rather than throughput.\n\nExam tip: Bursting fits short, infrequent spikes; sustained load needs a larger disk or a different tier.",
    "source": "Design a data storage solution for non-relational data - Managed disk performance",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "storage",
      "compute"
    ]
  },
  {
    "id": 108,
    "domain": "storage",
    "topic": "Storage account scale limits",
    "stem": "An application is approaching the ingress limit of a general-purpose v2 storage account. Which design change should the architect make?",
    "options": [
      {
        "letter": "A",
        "text": "Increase the blob soft delete retention period"
      },
      {
        "letter": "B",
        "text": "Move all data to the archive tier"
      },
      {
        "letter": "C",
        "text": "Enable geo-redundancy on the same account"
      },
      {
        "letter": "D",
        "text": "Partition the workload across multiple storage accounts by tenant or data type"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Each storage account has scalability targets for ingress, egress, and request rate, and the way past a per-account limit is to distribute the workload across multiple accounts. Partitioning by tenant or data type keeps each account within its targets. Geo-redundancy, archive tier, and soft delete settings do not raise the ingress limit.\n\nExam tip: Storage scale is per account; design a partitioning scheme before you hit the ceiling.",
    "source": "Design a data storage solution for non-relational data - Storage scalability",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "storage",
      "architecture"
    ]
  },
  {
    "id": 109,
    "domain": "storage",
    "topic": "Recovering from a mass overwrite",
    "stem": "A faulty deployment overwrites 50,000 blobs with empty content. The team must restore the previous content quickly. Which combination should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Blob versioning with soft delete and a restore of the prior versions"
      },
      {
        "letter": "B",
        "text": "Lifecycle management to move the blobs to cool"
      },
      {
        "letter": "C",
        "text": "A resource lock on the container"
      },
      {
        "letter": "D",
        "text": "A new storage account with the same name"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Blob versioning keeps the prior version of each overwritten blob, and soft delete protects against deletion during the recovery. The team can promote the previous versions in bulk using a script or a supported restore capability. A lock would not have prevented the overwrite and cannot restore content, lifecycle rules move current blobs, and a new account with the same name is not possible while the old one exists.\n\nExam tip: Versioning is the overwrite recovery control; soft delete is the deletion recovery control.",
    "source": "Design a data storage solution for non-relational data - Blob protection",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "storage",
      "continuity"
    ]
  },
  {
    "id": 110,
    "domain": "storage",
    "topic": "NFS file shares for Linux workloads",
    "stem": "A Linux render farm needs a shared POSIX-compliant file system over NFS with high throughput. Which Azure Files configuration should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Blob Storage with a container per node"
      },
      {
        "letter": "B",
        "text": "Azure NetApp Files with SMB only"
      },
      {
        "letter": "C",
        "text": "Standard file shares with SMB"
      },
      {
        "letter": "D",
        "text": "Premium file shares with NFS 4.1 in a virtual network"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Azure Files supports NFS 4.1 on premium file shares, providing a POSIX-compatible shared file system for Linux clients with high throughput. NFS shares are accessed over the network and should be restricted to a virtual network. Standard SMB shares target Windows-style access, Blob containers are object storage, and SMB-only NetApp configuration is not an NFS answer.\n\nExam tip: Linux plus NFS plus Azure Files means premium file shares and network restrictions.",
    "source": "Design a data storage solution for non-relational data - Azure Files protocols",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "storage",
      "compute"
    ]
  },
  {
    "id": 111,
    "domain": "storage",
    "topic": "Elastic pool for variable database demand",
    "stem": "A SaaS provider hosts 300 small Azure SQL databases with unpredictable, staggered peaks. Paying for each database's peak is too expensive. What should the architect recommend?",
    "options": [
      {
        "letter": "A",
        "text": "A separate server for every database"
      },
      {
        "letter": "B",
        "text": "An elastic pool that shares eDTUs or vCores across the databases"
      },
      {
        "letter": "C",
        "text": "A single database containing all tenants"
      },
      {
        "letter": "D",
        "text": "A Synapse dedicated SQL pool"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "An elastic pool shares a pool of compute resources across many databases, so databases with staggered peaks can use capacity as needed without each one provisioning for its own worst case. That reduces cost for variable demand. A server per database does not share capacity, a single database weakens tenant isolation, and Synapse is an analytical warehouse.\n\nExam tip: Many databases with uncorrelated peaks are the elastic pool pattern.",
    "source": "Design a data storage solution for relational data - Elastic pools",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "database",
      "cost"
    ]
  },
  {
    "id": 112,
    "domain": "storage",
    "topic": "Diagnosing Cosmos DB request throttling",
    "stem": "A Cosmos DB application receives HTTP 429 responses during peak load. Which actions should the architect take?",
    "options": [
      {
        "letter": "A",
        "text": "Increase the consistency level and disable indexing"
      },
      {
        "letter": "B",
        "text": "Move the account to the free tier"
      },
      {
        "letter": "C",
        "text": "Review the normalized RU consumption, increase provisioned throughput or use autoscale, and retry with backoff"
      },
      {
        "letter": "D",
        "text": "Replace the partition key with a constant value"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A 429 means the request rate exceeded the provisioned throughput for the partition or container. The fix is to understand normalized RU usage, raise throughput or enable autoscale, and implement retry with backoff so transient throttling is absorbed. Stronger consistency adds cost, disabling indexing affects query behaviour rather than the throughput ceiling, and a constant partition key creates a hot partition.\n\nExam tip: 429 is a throughput signal; scale the RU budget and smooth the client.",
    "source": "Design a data storage solution for non-relational data - Cosmos DB throughput",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "database",
      "storage"
    ]
  },
  {
    "id": 113,
    "domain": "storage",
    "topic": "Azure SQL Database versus SQL Managed Instance",
    "stem": "A company is moving 40 databases. Most are simple, but three use SQL Server Agent, cross-database queries, and server-level logins. Which design is most appropriate?",
    "options": [
      {
        "letter": "A",
        "text": "Run all databases on a single SQL Server VM with no backups"
      },
      {
        "letter": "B",
        "text": "Put every database in one SQL Managed Instance"
      },
      {
        "letter": "C",
        "text": "Put every database in Azure SQL Database single databases"
      },
      {
        "letter": "D",
        "text": "Use Azure SQL Database for the simple databases and SQL Managed Instance for the three instance-dependent ones"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "The service should follow the workload: simple databases fit the lower operational overhead of Azure SQL Database, while the three databases that depend on instance-scoped features need SQL Managed Instance. Splitting the estate avoids paying for instance capability where it is not used. Forcing everything into one model either loses features or adds unnecessary cost, and a single unmanaged VM with no backups is not a resilient design.\n\nExam tip: Mixed estates often deserve a mixed platform, not one service for everything.",
    "source": "Design a data storage solution for relational data - Service selection",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "database",
      "architecture"
    ]
  },
  {
    "id": 114,
    "domain": "storage",
    "topic": "Blob Storage versus Azure Files",
    "stem": "An application writes millions of small JSON documents and reads them by key over HTTPS. A separate legacy application needs a mapped drive letter. Which storage choice is correct?",
    "options": [
      {
        "letter": "A",
        "text": "Blob Storage for both workloads"
      },
      {
        "letter": "B",
        "text": "Blob Storage for the JSON documents and Azure Files for the mapped drive"
      },
      {
        "letter": "C",
        "text": "Managed Disks for both workloads"
      },
      {
        "letter": "D",
        "text": "Azure Files for both workloads"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Blob Storage is the object store for high-volume key-based access over HTTPS, and Azure Files provides SMB shares that can be mapped to a drive letter. Matching each workload to its access protocol avoids emulation. Azure Files for millions of JSON objects adds unnecessary file semantics, Blob cannot provide a native mapped drive, and managed disks are block devices attached to a VM.\n\nExam tip: Choose storage by access protocol and data model, not by capacity alone.",
    "source": "Design a data storage solution for non-relational data - Storage service selection",
    "level": "hard",
    "style": "tradeoff",
    "tags": [
      "storage",
      "architecture"
    ]
  },
  {
    "id": 115,
    "domain": "storage",
    "topic": "End-to-end analytics platform architecture",
    "stem": "A company ingests operational data from 20 sources, stores raw and curated layers, and serves both data scientists and BI users. Which architecture should the architect design?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Files shares for all layers with Excel as the reporting tool"
      },
      {
        "letter": "B",
        "text": "Cosmos DB as the only store for every workload"
      },
      {
        "letter": "C",
        "text": "A single Azure SQL Database used for ingestion, storage, and reporting"
      },
      {
        "letter": "D",
        "text": "Data Factory for ingestion, Data Lake Storage Gen2 for raw and curated layers, Databricks or Synapse Spark for processing, and a dedicated SQL pool for BI"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A layered lakehouse uses Data Factory to orchestrate ingestion, Data Lake Storage Gen2 for raw and curated zones, Spark for transformation, and a dedicated SQL pool or serving layer for BI. That separates ingestion, storage, processing, and serving so each can scale independently. A single OLTP database, file shares with spreadsheets, and one operational NoSQL store cannot serve the full analytical workload well.\n\nExam tip: Separate the zones and the engines; one service rarely serves ingestion, transformation, and BI.",
    "source": "Design data integration - Analytics architecture",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "database",
      "architecture"
    ]
  },
  {
    "id": 116,
    "domain": "storage",
    "topic": "Storage account partitioning strategy",
    "stem": "A platform will host 500 tenants with unpredictable growth. The architect must avoid noisy-neighbour effects and per-account limits. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "One storage account for every tenant with no partitioning"
      },
      {
        "letter": "B",
        "text": "One storage account per tenant with a naming standard and automation"
      },
      {
        "letter": "C",
        "text": "One managed disk per tenant"
      },
      {
        "letter": "D",
        "text": "One container for every tenant in a single account"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A storage account per tenant isolates scalability limits, throughput, and access keys, and automation with a naming standard keeps the model manageable as tenants are added. A single account or container shares the per-account limits and creates noisy-neighbour risk. Managed disks are block devices, not a multi-tenant object store.\n\nExam tip: Use automation to make many small boundaries cheap to operate.",
    "source": "Design a data storage solution for non-relational data - Storage architecture",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "storage",
      "architecture"
    ]
  },
  {
    "id": 117,
    "domain": "continuity",
    "topic": "Availability zones versus availability sets",
    "stem": "A new VM tier must survive the failure of an entire datacentre within a region. Which placement should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Availability zones spread across separate datacentres"
      },
      {
        "letter": "B",
        "text": "A single VM with premium disks"
      },
      {
        "letter": "C",
        "text": "A proximity placement group"
      },
      {
        "letter": "D",
        "text": "An availability set with two fault domains"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Availability zones are physically separate datacentres within a region, each with independent power, cooling, and networking, so spreading VMs across zones survives a datacentre failure. An availability set protects against hardware faults within one datacentre but not a whole building loss. A single VM and a proximity placement group do not provide that isolation.\n\nExam tip: Sets protect within a datacentre; zones protect against datacentre loss.",
    "source": "Describe high availability and disaster recovery strategies - Availability zones",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "continuity",
      "compute"
    ]
  },
  {
    "id": 118,
    "domain": "continuity",
    "topic": "Recovery point objective definition",
    "stem": "A business says it can accept losing at most 15 minutes of transactions if a region fails. Which metric is being defined?",
    "options": [
      {
        "letter": "A",
        "text": "Service level objective"
      },
      {
        "letter": "B",
        "text": "Recovery point objective"
      },
      {
        "letter": "C",
        "text": "Recovery time objective"
      },
      {
        "letter": "D",
        "text": "Mean time to repair"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "The recovery point objective is the maximum acceptable amount of data loss measured in time, so a 15-minute RPO means backups or replication must be no more than 15 minutes behind. Recovery time objective is the acceptable downtime, not the data loss. A service level objective is a reliability target, and mean time to repair is an operational measure.\n\nExam tip: RPO is how much data you can lose; RTO is how long you can be down.",
    "source": "Describe high availability and disaster recovery strategies - Recovery objectives",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "continuity",
      "database"
    ]
  },
  {
    "id": 119,
    "domain": "continuity",
    "topic": "Backup versus replication",
    "stem": "An application must recover from a ransomware encryption event that also corrupted the replicas. Which protection is essential?",
    "options": [
      {
        "letter": "A",
        "text": "Geo-replication only"
      },
      {
        "letter": "B",
        "text": "A read-only secondary region"
      },
      {
        "letter": "C",
        "text": "A load balancer health probe"
      },
      {
        "letter": "D",
        "text": "An independent backup with immutable retention"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Replication copies the corrupted or encrypted data to the replica, so it does not provide a clean recovery point. An independent backup kept on separate storage with immutable retention preserves a pre-incident copy that ransomware cannot delete or encrypt. Geo-replication, a read-only secondary, and health probes improve availability but not recovery from destructive corruption.\n\nExam tip: Replication protects availability; backup protects recoverability.",
    "source": "Design a solution for backup and disaster recovery - Backup strategy",
    "level": "easy",
    "style": "tradeoff",
    "tags": [
      "continuity",
      "storage"
    ]
  },
  {
    "id": 120,
    "domain": "continuity",
    "topic": "Azure region pairs",
    "stem": "A company wants a secondary region for disaster recovery and prefers a pair that is in the same geography and follows a sequenced platform update process. What should it use?",
    "options": [
      {
        "letter": "A",
        "text": "A region chosen only by cost"
      },
      {
        "letter": "B",
        "text": "An on-premises datacentre"
      },
      {
        "letter": "C",
        "text": "The Azure region pair for its primary region"
      },
      {
        "letter": "D",
        "text": "Any region in a different continent"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Azure region pairs are in the same geography, are prioritised for recovery, and receive platform updates in sequence so both regions are not updated at the same time. That makes the paired region a sensible default for cross-region disaster recovery. An arbitrary distant region may raise latency and data residency issues, and cost alone is not a continuity design.\n\nExam tip: Start with the documented region pair, then test whether latency and residency allow it.",
    "source": "Describe high availability and disaster recovery strategies - Region pairs",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "continuity",
      "architecture"
    ]
  },
  {
    "id": 121,
    "domain": "continuity",
    "topic": "Choosing a backup vault for cloud-native workloads",
    "stem": "A team needs to back up Azure Kubernetes Service cluster volumes and Azure Database for PostgreSQL. Which vault type supports these workloads?",
    "options": [
      {
        "letter": "A",
        "text": "An Azure Key Vault"
      },
      {
        "letter": "B",
        "text": "A Recovery Services vault only"
      },
      {
        "letter": "C",
        "text": "A storage account container"
      },
      {
        "letter": "D",
        "text": "A Backup vault with the relevant backup policies and extensions"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Backup vault is the newer vault type used for workloads such as AKS, Azure Database for PostgreSQL, and blob storage, with backup policies and workload extensions. Recovery Services vault remains the vault for IaaS VM, SQL Server in VM, SAP HANA, and Azure Files backup. A storage container and Key Vault are not backup vaults.\n\nExam tip: Match the vault to the workload; not every backup lives in Recovery Services.",
    "source": "Design a solution for backup and disaster recovery - Backup vault",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "continuity",
      "storage"
    ]
  },
  {
    "id": 122,
    "domain": "continuity",
    "topic": "Update and fault domains in an availability set",
    "stem": "A two-tier application runs on VMs in an availability set. The architect must ensure that a planned platform update does not restart all VMs at once. Which availability set property provides that?",
    "options": [
      {
        "letter": "A",
        "text": "Proximity placement"
      },
      {
        "letter": "B",
        "text": "Accelerated networking"
      },
      {
        "letter": "C",
        "text": "Fault domains"
      },
      {
        "letter": "D",
        "text": "Update domains"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Update domains group VMs that can be rebooted together during a planned platform update, and the platform updates one update domain at a time. Fault domains separate VMs by shared power and network hardware for unplanned failures. Proximity placement affects latency, and accelerated networking affects performance.\n\nExam tip: Fault domains are for unplanned hardware failure; update domains are for planned maintenance.",
    "source": "Describe high availability and disaster recovery strategies - Availability sets",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "continuity",
      "compute"
    ]
  },
  {
    "id": 123,
    "domain": "continuity",
    "topic": "Zone-redundant App Service plan",
    "stem": "A web app must remain available if one availability zone fails, without deploying a second region. Which App Service configuration should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A single instance in one zone"
      },
      {
        "letter": "B",
        "text": "A free tier plan with autoscale"
      },
      {
        "letter": "C",
        "text": "A zone-redundant App Service plan with at least three instances"
      },
      {
        "letter": "D",
        "text": "A deployment slot in the same plan"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A zone-redundant App Service plan spreads instances across availability zones and requires a minimum instance count so that a zone loss leaves capacity. A single instance has no zone redundancy, the free tier does not support the required scale or features, and a deployment slot shares the same plan and failure domain.\n\nExam tip: Zone redundancy is a plan and instance-count decision, not a slot setting.",
    "source": "Design an application architecture - Zone-redundant App Service",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "continuity",
      "compute"
    ]
  },
  {
    "id": 124,
    "domain": "continuity",
    "topic": "Designing to a recovery time objective",
    "stem": "An application has an RTO of 30 minutes and an RPO of 5 minutes. Which design characteristic is most important?",
    "options": [
      {
        "letter": "A",
        "text": "A cold standby that requires a manual rebuild"
      },
      {
        "letter": "B",
        "text": "Automated detection and failover with continuous replication"
      },
      {
        "letter": "C",
        "text": "A single-region deployment with no health monitoring"
      },
      {
        "letter": "D",
        "text": "A nightly backup only"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A 30-minute RTO leaves little time for manual intervention, so automated health detection and failover are needed, and a 5-minute RPO requires continuous or near-continuous replication. A cold standby rebuild and a nightly backup cannot meet either objective. A single region without monitoring cannot detect the failure in time.\n\nExam tip: Tight RTO means automation; tight RPO means continuous replication.",
    "source": "Design a solution for backup and disaster recovery - Recovery design",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "continuity",
      "architecture"
    ]
  },
  {
    "id": 125,
    "domain": "continuity",
    "topic": "Azure Site Recovery replication policy",
    "stem": "A company replicates VMware VMs to Azure with Site Recovery. It needs a recovery point every 15 minutes and retention of 24 hours. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "Storage account versioning"
      },
      {
        "letter": "B",
        "text": "A Site Recovery replication policy with a 15-minute recovery point and 24-hour retention"
      },
      {
        "letter": "C",
        "text": "A read-only lock on the vault"
      },
      {
        "letter": "D",
        "text": "A backup policy with a daily schedule"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A Site Recovery replication policy controls the recovery point frequency and the retention window for replicated items. Setting a 15-minute frequency and 24-hour retention matches the requirement. Azure Backup policies operate on a different schedule and are not the replication mechanism, and versioning or a lock does not create recovery points.\n\nExam tip: Site Recovery policies govern replication; Backup policies govern backup copies.",
    "source": "Design a solution for backup and disaster recovery - Site Recovery",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "continuity",
      "compute"
    ]
  },
  {
    "id": 126,
    "domain": "continuity",
    "topic": "Recovery plan orchestration",
    "stem": "A multi-tier application must fail over in a defined order, with a database step that runs a script after the database is online. Which Site Recovery feature should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A recovery plan with groups and pre or post actions"
      },
      {
        "letter": "B",
        "text": "A single VM replication policy"
      },
      {
        "letter": "C",
        "text": "A storage account failover"
      },
      {
        "letter": "D",
        "text": "A Traffic Manager priority profile"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A recovery plan groups machines and defines the order of failover, and each group can run Azure Automation runbooks or scripts as pre and post actions. That supports starting the database, running a validation script, then starting the application tier. A replication policy applies per item, Traffic Manager routes traffic, and storage failover moves blob data.\n\nExam tip: Recovery plans encode the runbook; replication only keeps the copies current.",
    "source": "Design a solution for backup and disaster recovery - Recovery plans",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "continuity",
      "architecture"
    ]
  },
  {
    "id": 127,
    "domain": "continuity",
    "topic": "Azure SQL failover group",
    "stem": "An Azure SQL database must fail over to a secondary region with a read-write listener and a controlled grace period. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "An auto-failover group with a secondary server and failover policy"
      },
      {
        "letter": "B",
        "text": "A database copy in the same region"
      },
      {
        "letter": "C",
        "text": "A geo-restore after every incident"
      },
      {
        "letter": "D",
        "text": "A long-term retention policy"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "An auto-failover group replicates databases to a secondary server in another region and provides read-write and read-only listeners, with automatic failover after a grace period or manual failover on demand. LTR stores backups, a same-region copy does not survive region loss, and geo-restore is a recovery action rather than a continuously available failover design.\n\nExam tip: Failover groups provide the endpoint and the policy; geo-restore is the last resort.",
    "source": "Design a solution for backup and disaster recovery - Azure SQL high availability",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "database",
      "continuity"
    ]
  },
  {
    "id": 128,
    "domain": "continuity",
    "topic": "Backup policy for VMs and retention",
    "stem": "A company needs daily VM backups retained for 30 days and monthly backups retained for five years. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "A storage lifecycle rule on the VM disks"
      },
      {
        "letter": "B",
        "text": "A backup policy with a daily schedule, 30-day daily retention, and a monthly retention rule for five years"
      },
      {
        "letter": "C",
        "text": "A replication policy with 30-day retention"
      },
      {
        "letter": "D",
        "text": "A single daily backup with 30-day retention"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A backup policy defines the schedule and separate retention rules for daily, weekly, monthly, and yearly recovery points, so one policy can keep 30 days of dailies and five years of monthlies. A daily-only policy loses the long-term copy, a replication policy is for Site Recovery, and lifecycle rules apply to storage blobs rather than VM backups.\n\nExam tip: Retention is a set of rules, not a single number.",
    "source": "Design a solution for backup and disaster recovery - Backup policies",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "continuity",
      "storage"
    ]
  },
  {
    "id": 129,
    "domain": "continuity",
    "topic": "Cross-region restore for backups",
    "stem": "The primary region is unavailable, and the business must restore IaaS VM backups into a secondary region. Which vault configuration is required?",
    "options": [
      {
        "letter": "A",
        "text": "A backup vault in the same region"
      },
      {
        "letter": "B",
        "text": "Geo-redundant storage with cross-region restore enabled"
      },
      {
        "letter": "C",
        "text": "Locally redundant storage for the vault"
      },
      {
        "letter": "D",
        "text": "Zone-redundant storage only"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Cross-region restore requires the Recovery Services vault to use geo-redundant storage and the feature to be enabled, which makes backup data available in the paired region for restore. LRS and ZRS keep backup data within the primary region and cannot support restore after a regional loss. The vault location and redundancy are part of the design, not an afterthought.\n\nExam tip: Cross-region restore is a vault redundancy and feature setting; enable it before the outage.",
    "source": "Design a solution for backup and disaster recovery - Cross-region restore",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "continuity",
      "storage"
    ]
  },
  {
    "id": 130,
    "domain": "continuity",
    "topic": "Traffic Manager priority routing for active-passive",
    "stem": "A company runs a primary and a standby region and wants all traffic to go to the primary unless its health probe fails. Which Traffic Manager routing method should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Weighted"
      },
      {
        "letter": "B",
        "text": "Geographic"
      },
      {
        "letter": "C",
        "text": "Priority"
      },
      {
        "letter": "D",
        "text": "Performance"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Priority routing returns the highest-priority healthy endpoint, so the primary receives all traffic and the standby is used only when the primary fails its probe. Performance routing sends users to the lowest-latency endpoint, weighted splits traffic by weight, and geographic routes by user location rather than failover order.\n\nExam tip: Active-passive failover maps to priority routing with health probes.",
    "source": "Design an application architecture - Traffic Manager",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "continuity",
      "networking"
    ]
  },
  {
    "id": 131,
    "domain": "continuity",
    "topic": "Front Door health probes and origin failover",
    "stem": "A global web application uses Front Door with two regional origins. Users in one region receive errors while the other region is healthy. What should the architect verify first?",
    "options": [
      {
        "letter": "A",
        "text": "The SQL database compatibility level"
      },
      {
        "letter": "B",
        "text": "The VM disk SKU"
      },
      {
        "letter": "C",
        "text": "The origin health probe path and response code configuration"
      },
      {
        "letter": "D",
        "text": "The storage account replication status"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Front Door routes to an origin based on health probes, so a probe that requests a path returning an error or a redirect can mark a healthy origin as unhealthy, or fail to detect a broken one. Verifying the probe path, method, interval, and expected status code is the first step. Storage replication, database compatibility, and disk SKU do not explain Front Door origin selection.\n\nExam tip: Global failover is only as good as the health probe that feeds it.",
    "source": "Design an application architecture - Front Door health probes",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "continuity",
      "networking"
    ]
  },
  {
    "id": 132,
    "domain": "continuity",
    "topic": "Azure Files backup and restore",
    "stem": "A company needs to restore individual files from an Azure file share after accidental deletion. Which backup approach should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Blob versioning on the storage account"
      },
      {
        "letter": "B",
        "text": "Geo-replication of the storage account alone"
      },
      {
        "letter": "C",
        "text": "A read-only resource lock on the share"
      },
      {
        "letter": "D",
        "text": "Azure Backup for Azure Files with share snapshots and a Recovery Services vault"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Azure Backup for Azure Files takes share snapshots managed by a Recovery Services vault and supports item-level restore of files and folders. Blob versioning applies to blobs, not file shares, a lock prevents changes rather than restoring data, and geo-replication protects against regional loss but does not provide point-in-time file recovery.\n\nExam tip: File-level restore needs a file-aware backup, not just a replica.",
    "source": "Design a solution for backup and disaster recovery - Azure Files backup",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "continuity",
      "storage"
    ]
  },
  {
    "id": 133,
    "domain": "continuity",
    "topic": "Soft delete for backup data",
    "stem": "An attacker with vault access deletes backup recovery points. The business must be able to recover them. Which feature should be enabled?",
    "options": [
      {
        "letter": "A",
        "text": "Accelerated networking"
      },
      {
        "letter": "B",
        "text": "Soft delete for the backup vault"
      },
      {
        "letter": "C",
        "text": "Blob lifecycle management"
      },
      {
        "letter": "D",
        "text": "A read-only lock on the source VM"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Soft delete retains deleted backup data for a configured period, so recovery points removed accidentally or maliciously can be restored. For stronger protection, immutable vault and multi-user authorisation prevent early deletion. A lock on the source VM does not protect the vault, lifecycle rules apply to blobs, and networking has no role in backup retention.\n\nExam tip: Protect the backup control plane, not just the workload.",
    "source": "Design a solution for backup and disaster recovery - Backup security",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "continuity",
      "security"
    ]
  },
  {
    "id": 134,
    "domain": "continuity",
    "topic": "Test failover without impacting production",
    "stem": "A team must validate a Site Recovery plan every quarter without affecting the production network. What should it do?",
    "options": [
      {
        "letter": "A",
        "text": "Perform an unplanned failover during business hours"
      },
      {
        "letter": "B",
        "text": "Delete the replication policy and recreate it"
      },
      {
        "letter": "C",
        "text": "Run a test failover into an isolated virtual network, validate, then clean up the test failover"
      },
      {
        "letter": "D",
        "text": "Disable replication for a day"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Test failover brings up the replicated VMs in an isolated network so the recovery plan can be validated without conflicting with production or affecting replication. After validation, the test failover is cleaned up and replication continues. An unplanned failover disrupts production, and deleting or disabling replication removes the protection being tested.\n\nExam tip: Test failover is a first-class operation; schedule it and record the result.",
    "source": "Design a solution for backup and disaster recovery - Test failover",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "continuity",
      "architecture"
    ]
  },
  {
    "id": 135,
    "domain": "continuity",
    "topic": "Active-active multi-region web design",
    "stem": "A customer-facing application must remain available if either of two regions fails, with no manual intervention. Which architecture should be designed?",
    "options": [
      {
        "letter": "A",
        "text": "Active-passive with a cold standby and manual DNS change"
      },
      {
        "letter": "B",
        "text": "Active-active regions behind a global load balancer, with a globally replicated data tier"
      },
      {
        "letter": "C",
        "text": "A single region with three availability zones and no global entry point"
      },
      {
        "letter": "D",
        "text": "A backup restored into the surviving region after failure"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Active-active regions behind a global load balancer keep both regions serving traffic and let the global layer remove a failed region automatically. A data tier that replicates globally, such as Cosmos DB or a database with a supported multi-region pattern, keeps the data available. Active-passive with manual DNS and restore-based recovery cannot meet a no-manual-intervention requirement, and a single region does not survive regional failure.\n\nExam tip: No manual intervention plus regional failure means global routing and a replicated data tier.",
    "source": "Design an application architecture - Multi-region design",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "continuity",
      "networking"
    ]
  },
  {
    "id": 136,
    "domain": "continuity",
    "topic": "Multi-region failover from a diagram",
    "stem": "Review the multi-region diagram. The primary region fails. Traffic Manager priority routing is configured with the secondary as the lower priority. What determines how quickly users reach the secondary?",
    "options": [
      {
        "letter": "A",
        "text": "The number of availability sets in the primary region"
      },
      {
        "letter": "B",
        "text": "The VM disk size in the primary region"
      },
      {
        "letter": "C",
        "text": "The storage account replication interval only"
      },
      {
        "letter": "D",
        "text": "The health probe interval and TTL, plus application startup time in the secondary"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Traffic Manager detects the failed endpoint through health probes and returns the next priority endpoint, with DNS TTL adding caching delay. The application in the secondary must then start and become healthy, so its startup and warm-up time also affects recovery. Storage replication affects data loss, not routing time, and disk size or availability sets in the failed region do not control failover speed.\n\nExam tip: Measure RTO as probe detection plus DNS TTL plus application warm-up.",
    "source": "Design a solution for backup and disaster recovery - Failover design",
    "diagram": "multi-region",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "continuity",
      "networking"
    ]
  },
  {
    "id": 137,
    "domain": "continuity",
    "topic": "Recovery point and replication lag from a diagram",
    "stem": "Review the multi-region diagram. The database replicates asynchronously to the secondary region. Which statement about the 5-minute RPO is correct?",
    "options": [
      {
        "letter": "A",
        "text": "The RPO is zero because the secondary is in another region"
      },
      {
        "letter": "B",
        "text": "The RPO depends on replication lag, so it must be monitored and tested under peak load"
      },
      {
        "letter": "C",
        "text": "The RPO is guaranteed by the replication schedule regardless of load"
      },
      {
        "letter": "D",
        "text": "The RPO is determined by the application's DNS TTL"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Asynchronous replication sends changes after they commit, so the data loss window is the replication lag at the moment of failure. It varies with transaction volume and network conditions and must be monitored and tested under realistic peak load. No schedule guarantees a fixed RPO under all conditions, another region does not make loss zero, and DNS TTL affects RTO rather than RPO.\n\nExam tip: An RPO claim needs evidence from peak-load replication lag, not a policy document.",
    "source": "Describe high availability and disaster recovery strategies - RPO and replication",
    "diagram": "multi-region",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "continuity",
      "database"
    ]
  },
  {
    "id": 138,
    "domain": "continuity",
    "topic": "Durability choice from a redundancy diagram",
    "stem": "Review the storage redundancy diagram. A backup target must survive the loss of an entire region and still allow reads from the secondary during normal operations. Which option should be used?",
    "options": [
      {
        "letter": "A",
        "text": "RA-GRS"
      },
      {
        "letter": "B",
        "text": "GRS"
      },
      {
        "letter": "C",
        "text": "LRS"
      },
      {
        "letter": "D",
        "text": "ZRS"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "RA-GRS replicates to a secondary region and exposes a read-only secondary endpoint, so the backup data survives a regional loss and can be read from the secondary during normal operations. GRS survives regional loss but does not allow reads until failover, and LRS and ZRS have no secondary region.\n\nExam tip: Read access to the secondary during normal operations is the RA differentiator.",
    "source": "Design a solution for backup and disaster recovery - Backup storage redundancy",
    "diagram": "storage-redundancy",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "continuity",
      "storage"
    ]
  },
  {
    "id": 139,
    "domain": "continuity",
    "topic": "Secure application recovery path from a diagram",
    "stem": "Review the secure application diagram. The primary region fails and the application is recovered in the secondary region. Which dependency must be recreated or validated in the recovery region for the application to start securely?",
    "options": [
      {
        "letter": "A",
        "text": "The WAF policy, managed identity, Key Vault access, and private endpoint DNS"
      },
      {
        "letter": "B",
        "text": "The developer workstation certificates"
      },
      {
        "letter": "C",
        "text": "The source code repository"
      },
      {
        "letter": "D",
        "text": "Only the public DNS record"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A recovered application needs its edge policy, identity, secret access, and private name resolution in the recovery region, or it will start but fail to authenticate or reach data services. The WAF policy and Front Door configuration, managed identity permissions, Key Vault availability and access, and private DNS zones linked to the recovery network are all part of the recovery design. A public DNS record alone is insufficient, and source control or workstation certificates are not runtime dependencies.\n\nExam tip: Recovery plans must include identity, secrets, and DNS, not just compute.",
    "source": "Design a solution for backup and disaster recovery - Application recovery",
    "diagram": "secure-app",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "continuity",
      "security"
    ]
  },
  {
    "id": 140,
    "domain": "continuity",
    "topic": "Global routing and regional recovery from a diagram",
    "stem": "Review the multi-region diagram. The business requires HTTP-aware failover that avoids sending users to a region whose application is returning 500 errors, while the region itself is still reachable. Which global service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Load Balancer with a TCP probe"
      },
      {
        "letter": "B",
        "text": "Azure Front Door with an HTTP health probe on a health endpoint"
      },
      {
        "letter": "C",
        "text": "Traffic Manager with a TCP health probe"
      },
      {
        "letter": "D",
        "text": "A DNS record with a long TTL"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Front Door probes an HTTP endpoint and can use the response status to decide whether an origin is healthy, so a region returning 500 errors can be removed even though the network path is up. Traffic Manager with a TCP probe would still see the port as open, a regional load balancer does not provide global failover, and a long-TTL DNS record is manual and slow.\n\nExam tip: Application-level failure needs an application-level probe.",
    "source": "Design an application architecture - Front Door",
    "diagram": "multi-region",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "continuity",
      "networking"
    ]
  },
  {
    "id": 141,
    "domain": "continuity",
    "topic": "Selecting backup protections",
    "stem": "A company must protect backups against accidental deletion and against a compromised administrator deleting the vault. Which two controls should be implemented? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "A read-only lock on the application resource group"
      },
      {
        "letter": "B",
        "text": "Daily export of the backup policy to a spreadsheet"
      },
      {
        "letter": "C",
        "text": "Soft delete for backup data"
      },
      {
        "letter": "D",
        "text": "Immutable vault with multi-user authorisation"
      }
    ],
    "answers": [
      "C",
      "D"
    ],
    "explanation": "Soft delete keeps deleted recovery points recoverable for a retention period, and an immutable vault with multi-user authorisation prevents a single administrator from disabling immutability or deleting backup data. A read-only lock on the application resource group does not protect the vault, and a spreadsheet export is documentation rather than a control.\n\nExam tip: Layer soft delete, immutability, and multi-user authorisation for the backup control plane.",
    "source": "Design a solution for backup and disaster recovery - Backup security",
    "level": "hard",
    "style": "multi",
    "tags": [
      "continuity",
      "security"
    ]
  },
  {
    "id": 142,
    "domain": "continuity",
    "topic": "Site Recovery network mapping",
    "stem": "After a Site Recovery failover, recovered VMs must retain their original private IP addresses in the recovery virtual network. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "Public IP addresses for every VM"
      },
      {
        "letter": "B",
        "text": "Network mapping between the source and target virtual networks, with a non-conflicting address space"
      },
      {
        "letter": "C",
        "text": "A NAT gateway with a new subnet"
      },
      {
        "letter": "D",
        "text": "A new DHCP scope in the recovery network"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Site Recovery network mapping associates source and target networks so recovered VMs are placed in the corresponding target subnet, and the target address space must be able to accommodate the original private IPs. That preserves application configuration that depends on IP addresses. DHCP, public IPs, and NAT change the addressing model rather than preserving it.\n\nExam tip: Plan the recovery network address space before replication, not during the failover.",
    "source": "Design a solution for backup and disaster recovery - Site Recovery networking",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "continuity",
      "networking"
    ]
  },
  {
    "id": 143,
    "domain": "continuity",
    "topic": "Reprotection after a Site Recovery failover",
    "stem": "After an unplanned failover to Azure, the business wants the original on-premises site to become the recovery target once it is rebuilt. What must the architect do?",
    "options": [
      {
        "letter": "A",
        "text": "Commit the failover, then configure reprotection so changes replicate back to the original site"
      },
      {
        "letter": "B",
        "text": "Disable replication and rely on backups"
      },
      {
        "letter": "C",
        "text": "Create a second subscription for the recovered VMs"
      },
      {
        "letter": "D",
        "text": "Delete the recovery plan and create a new one"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Committing the failover finalises the recovery, and reprotection reverses the replication direction so the recovered VMs become the source and the rebuilt site becomes the target. That restores a protected state and allows a failback later. Deleting the plan loses orchestration, disabling replication removes protection, and a second subscription does not establish reverse replication.\n\nExam tip: Failover, commit, reprotect, then fail back; each step has a purpose.",
    "source": "Design a solution for backup and disaster recovery - Site Recovery failback",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "continuity",
      "compute"
    ]
  },
  {
    "id": 144,
    "domain": "continuity",
    "topic": "Recovery Services vault versus Backup vault",
    "stem": "A company backs up IaaS VMs, SQL Server databases running in VMs, and Azure Kubernetes Service persistent volumes. Which vault design is correct?",
    "options": [
      {
        "letter": "A",
        "text": "A Recovery Services vault for the VMs and SQL in VM, and a Backup vault for AKS"
      },
      {
        "letter": "B",
        "text": "One Recovery Services vault for every workload"
      },
      {
        "letter": "C",
        "text": "A storage account container for all workloads"
      },
      {
        "letter": "D",
        "text": "A Backup vault for every workload"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Recovery Services vault supports IaaS VM backup, SQL Server in Azure VM, SAP HANA in VM, and Azure Files. Backup vault supports newer workload types such as AKS and Azure Database for PostgreSQL. Using each vault for the workloads it supports keeps policy and restore operations aligned with the service. A single vault type for everything is not supported, and a storage container is not a backup vault.\n\nExam tip: Vault choice follows workload support, not a preference for one vault.",
    "source": "Design a solution for backup and disaster recovery - Vault selection",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "continuity",
      "storage"
    ]
  },
  {
    "id": 145,
    "domain": "continuity",
    "topic": "Immutable vault for regulated backups",
    "stem": "A regulator requires that backup data cannot be deleted or altered before its retention period expires, even by a subscription owner. Which configuration should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A CanNotDelete lock on the resource group"
      },
      {
        "letter": "B",
        "text": "A backup policy with daily retention"
      },
      {
        "letter": "C",
        "text": "An immutable vault with a locked immutability policy"
      },
      {
        "letter": "D",
        "text": "Soft delete with a 14-day retention"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "An immutable vault prevents deletion and modification of recovery points for the configured retention, and locking the immutability policy prevents it from being disabled or shortened. Soft delete adds a recovery window but does not provide the same guarantee, a resource group lock can be removed by an owner, and a retention schedule alone does not prevent deletion.\n\nExam tip: Lock immutability only after the policy has been tested; a locked policy cannot be reversed.",
    "source": "Design a solution for backup and disaster recovery - Immutable vault",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "continuity",
      "security"
    ]
  },
  {
    "id": 146,
    "domain": "continuity",
    "topic": "Automatic failover for Azure SQL",
    "stem": "An Azure SQL failover group must fail over automatically when the primary region becomes unavailable, but the application team wants to avoid failover during brief network blips. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "Manual failover only"
      },
      {
        "letter": "B",
        "text": "Automatic failover policy with a grace period before failover"
      },
      {
        "letter": "C",
        "text": "Long-term retention"
      },
      {
        "letter": "D",
        "text": "A read-only listener"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "An automatic failover policy triggers failover after the primary is unavailable, and the grace period defines how long the service waits before acting, which avoids failover on a transient blip. A manual policy requires intervention and may miss the RTO. The read-only listener serves read traffic, and LTR is a backup retention feature.\n\nExam tip: Grace period is the dial between fast failover and false alarms.",
    "source": "Design a solution for backup and disaster recovery - Azure SQL failover groups",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "database",
      "continuity"
    ]
  },
  {
    "id": 147,
    "domain": "continuity",
    "topic": "Near-zero RPO across two nearby regions",
    "stem": "A financial application requires a recovery point objective of almost zero between two Azure regions in the same geography. Which design should be selected?",
    "options": [
      {
        "letter": "A",
        "text": "Nightly backups to a secondary region"
      },
      {
        "letter": "B",
        "text": "A cold standby rebuilt from infrastructure as code"
      },
      {
        "letter": "C",
        "text": "Asynchronous replication with a 15-minute schedule"
      },
      {
        "letter": "D",
        "text": "Synchronous replication where supported, or a database service with strong consistency across regions"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A near-zero RPO requires that every committed transaction exists in the recovery location, which means synchronous replication or a service that offers strong consistency across regions. Nightly backups and a 15-minute asynchronous schedule both lose data, and a cold standby has no current copy at all. The architect must also confirm that the latency of synchronous replication meets the application's performance target.\n\nExam tip: Near-zero RPO is a synchronous consistency decision with a latency cost.",
    "source": "Describe high availability and disaster recovery strategies - RPO design",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "continuity",
      "database"
    ]
  },
  {
    "id": 148,
    "domain": "continuity",
    "topic": "Minimal-downtime recovery for a web application",
    "stem": "A web application must survive a complete regional failure with less than five minutes of downtime. Which design should be implemented?",
    "options": [
      {
        "letter": "A",
        "text": "A cold standby with manual deployment after failure"
      },
      {
        "letter": "B",
        "text": "A single region with a nightly backup"
      },
      {
        "letter": "C",
        "text": "Active-passive with a warm standby, global HTTP routing, and replicated data"
      },
      {
        "letter": "D",
        "text": "A single VM with a public IP and a DNS record"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A warm standby keeps the secondary region deployed and healthy, global HTTP routing removes the failed region automatically, and replicated data keeps the recovery point current. That can meet a five-minute RTO. A cold standby requires deployment time, a single region cannot survive regional failure, and a single VM has no redundancy.\n\nExam tip: Five minutes is warm standby territory; cold standby is measured in hours.",
    "source": "Design an application architecture - Disaster recovery design",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "continuity",
      "networking"
    ]
  },
  {
    "id": 149,
    "domain": "continuity",
    "topic": "Backup retention for legal hold",
    "stem": "Legal counsel places a hold on data related to an investigation. Backups must be preserved indefinitely until the hold is released, regardless of the normal retention policy. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "A copy of the data in a developer subscription"
      },
      {
        "letter": "B",
        "text": "A longer daily retention period"
      },
      {
        "letter": "C",
        "text": "A legal hold on the immutable backup policy or the affected recovery points"
      },
      {
        "letter": "D",
        "text": "A resource lock on the source storage account"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A legal hold preserves the affected backup data until the hold is explicitly cleared, independent of the normal retention schedule. Extending daily retention is finite and may still expire, a resource lock protects the source but not the backup copies, and copying data to another subscription creates custody and compliance problems.\n\nExam tip: Legal hold is event-driven retention; do not model it as a longer schedule.",
    "source": "Design a solution for backup and disaster recovery - Backup retention",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "continuity",
      "storage"
    ]
  },
  {
    "id": 150,
    "domain": "continuity",
    "topic": "Backup for Azure Kubernetes Service",
    "stem": "A team runs stateful workloads on AKS and must back up persistent volumes and Kubernetes resources to a vault. What should the architect deploy?",
    "options": [
      {
        "letter": "A",
        "text": "A Backup vault with the AKS backup extension and a backup policy"
      },
      {
        "letter": "B",
        "text": "A read-only lock on the cluster"
      },
      {
        "letter": "C",
        "text": "Blob versioning on the node OS disks"
      },
      {
        "letter": "D",
        "text": "A Recovery Services vault with the MARS agent on each node"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Azure Backup for AKS uses a Backup vault, installs a backup extension in the cluster, and applies a backup policy that captures persistent volumes and Kubernetes resources. The MARS agent is for files and folders on Windows servers, not AKS, OS disk versioning does not capture application data, and a lock does not create backups.\n\nExam tip: AKS backup is a Backup vault plus cluster extension, not a VM agent.",
    "source": "Design a solution for backup and disaster recovery - AKS backup",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "continuity",
      "compute"
    ]
  },
  {
    "id": 151,
    "domain": "continuity",
    "topic": "Validating recovery with chaos experiments",
    "stem": "An architect must prove that a multi-region application actually fails over when a region is lost, without waiting for a real outage. Which approach should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Increase the backup retention period"
      },
      {
        "letter": "B",
        "text": "Add a second availability set in the primary region"
      },
      {
        "letter": "C",
        "text": "Review the architecture diagram with the business"
      },
      {
        "letter": "D",
        "text": "Run controlled chaos experiments and game days that simulate zone or region failure"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Controlled chaos experiments inject failures such as zone loss, network delay, or service unavailability, and a game day exercises the recovery plan and measures whether the RTO and RPO are met. That produces evidence rather than assumptions. A diagram review does not test behaviour, backup retention does not test failover, and a second availability set in the same region does not simulate regional loss.\n\nExam tip: Continuity claims need exercised evidence; test the failure you designed for.",
    "source": "Describe high availability and disaster recovery strategies - Testing continuity",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "continuity",
      "architecture"
    ]
  },
  {
    "id": 152,
    "domain": "continuity",
    "topic": "Backup versus Site Recovery trade-off",
    "stem": "A workload has a 15-minute RTO and a 5-minute RPO. The team proposes using only Azure Backup with hourly backups. Which statement is correct?",
    "options": [
      {
        "letter": "A",
        "text": "Backups alone cannot meet the RPO or the RTO; replication or a warm standby is also required"
      },
      {
        "letter": "B",
        "text": "Hourly backups meet both objectives because they are frequent"
      },
      {
        "letter": "C",
        "text": "Site Recovery alone is sufficient because it replicates every change"
      },
      {
        "letter": "D",
        "text": "A longer backup retention period closes the gap"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Hourly backups leave up to an hour of data loss, which misses a 5-minute RPO, and restoring a full workload usually takes longer than 15 minutes. Site Recovery or a warm standby provides continuous replication and a faster start, while backups remain the protection against corruption and deletion. Retention length does not reduce the recovery point or recovery time.\n\nExam tip: Use replication for RTO and RPO, and backups for recovery from corruption and deletion.",
    "source": "Design a solution for backup and disaster recovery - Backup versus replication",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "continuity",
      "architecture"
    ]
  },
  {
    "id": 153,
    "domain": "infrastructure",
    "topic": "VM series for a memory-intensive workload",
    "stem": "A relational database VM needs a high memory-to-core ratio and supports a large in-memory buffer pool. Which VM family should be selected?",
    "options": [
      {
        "letter": "A",
        "text": "A compute-optimized F-series"
      },
      {
        "letter": "B",
        "text": "A burstable B-series"
      },
      {
        "letter": "C",
        "text": "A memory-optimized E or M series"
      },
      {
        "letter": "D",
        "text": "A GPU-enabled N-series"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Memory-optimized E and M series provide a high memory-to-vCPU ratio, which suits database buffer pools and in-memory workloads. Compute-optimized F-series favour CPU per core, burstable B-series are for low baseline workloads with occasional bursts, and GPU series are for graphics or parallel compute rather than memory capacity.\n\nExam tip: Size by the limiting resource first: memory, CPU, GPU, or storage throughput.",
    "source": "Design an Azure compute solution - Virtual machine sizing",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "compute",
      "architecture"
    ]
  },
  {
    "id": 154,
    "domain": "infrastructure",
    "topic": "App Service plan sharing",
    "stem": "Three low-traffic web apps can share compute and do not need isolation from each other. How should they be deployed?",
    "options": [
      {
        "letter": "A",
        "text": "One app with three deployment slots"
      },
      {
        "letter": "B",
        "text": "Three separate subscriptions"
      },
      {
        "letter": "C",
        "text": "Multiple apps in one App Service plan"
      },
      {
        "letter": "D",
        "text": "Three separate App Service plans in three regions"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Apps in the same App Service plan share the plan's compute instances, so low-traffic apps can be consolidated economically. Separate plans provide isolation and independent scaling but cost more. Deployment slots are for staging and swap, not for hosting unrelated production apps.\n\nExam tip: An App Service plan is the scale and cost unit; apps inside it share the workers.",
    "source": "Design an Azure compute solution - App Service plans",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "compute",
      "cost"
    ]
  },
  {
    "id": 155,
    "domain": "infrastructure",
    "topic": "Subnet for Azure Firewall",
    "stem": "An architect is adding Azure Firewall to a hub virtual network. Which subnet name and size are required?",
    "options": [
      {
        "letter": "A",
        "text": "A normal workload subnet named default"
      },
      {
        "letter": "B",
        "text": "GatewaySubnet, /29"
      },
      {
        "letter": "C",
        "text": "AzureBastionSubnet, /27"
      },
      {
        "letter": "D",
        "text": "AzureFirewallSubnet, /26 or larger"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Azure Firewall requires a dedicated subnet named AzureFirewallSubnet, and /26 is the recommended minimum size for the service. GatewaySubnet hosts a VPN or ExpressRoute gateway, AzureBastionSubnet hosts Bastion, and a workload subnet cannot be shared with the firewall.\n\nExam tip: Platform services often reserve a subnet name; plan the address space before deployment.",
    "source": "Design network solutions - Azure Firewall",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 156,
    "domain": "infrastructure",
    "topic": "VNet peering transitivity",
    "stem": "VNet A is peered with VNet B, and VNet B is peered with VNet C. Which statement about connectivity is correct?",
    "options": [
      {
        "letter": "A",
        "text": "Peering requires overlapping address spaces"
      },
      {
        "letter": "B",
        "text": "Peering only works within the same region"
      },
      {
        "letter": "C",
        "text": "A can reach C directly through B because peering is transitive"
      },
      {
        "letter": "D",
        "text": "A cannot reach C unless a gateway, firewall, or additional peering is configured in B"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "VNet peering is non-transitive: A can reach B and B can reach C, but traffic from A to C is not routed through B unless B provides a transit path such as a gateway, firewall, or route and the appropriate settings. Peering also requires non-overlapping address spaces and works across regions through global peering.\n\nExam tip: Peering is a pair, not a mesh; transit needs an explicit design.",
    "source": "Design network solutions - Virtual network peering",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 157,
    "domain": "infrastructure",
    "topic": "Network security group rule evaluation",
    "stem": "A subnet has an NSG with a deny rule at priority 200 and an allow rule at priority 300 for the same traffic. What happens?",
    "options": [
      {
        "letter": "A",
        "text": "The allow rule wins because it is more specific"
      },
      {
        "letter": "B",
        "text": "NSGs evaluate rules randomly"
      },
      {
        "letter": "C",
        "text": "Both rules apply and traffic is allowed"
      },
      {
        "letter": "D",
        "text": "The deny rule wins because lower priority numbers are evaluated first"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "NSG rules are processed in priority order from the lowest number, and the first rule that matches decides the outcome. A deny at priority 200 is evaluated before an allow at priority 300, so the traffic is denied. Specificity and rule count do not override priority.\n\nExam tip: Lower number means higher precedence; leave gaps so new rules can be inserted.",
    "source": "Design network solutions - Network security groups",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 158,
    "domain": "infrastructure",
    "topic": "Layer 4 load balancing for TCP traffic",
    "stem": "An application listens on TCP port 1433 and needs a regional load balancer that preserves the source IP and supports high throughput. Which service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Load Balancer"
      },
      {
        "letter": "B",
        "text": "Front Door"
      },
      {
        "letter": "C",
        "text": "Traffic Manager"
      },
      {
        "letter": "D",
        "text": "Application Gateway"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Azure Load Balancer is a layer 4 service that distributes TCP and UDP flows across backend VMs or endpoints in a region, with options for source IP preservation and high-port scaling. Application Gateway is layer 7 HTTP(S), Front Door is global HTTP(S), and Traffic Manager is DNS-based routing rather than a data-plane load balancer.\n\nExam tip: TCP or UDP points to Load Balancer; HTTP path rules point to Application Gateway.",
    "source": "Design network solutions - Azure Load Balancer",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 159,
    "domain": "infrastructure",
    "topic": "Path-based routing with TLS termination",
    "stem": "A regional web application must route /api to one backend pool and /images to another, terminate TLS, and apply a WAF. Which service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Load Balancer"
      },
      {
        "letter": "B",
        "text": "Traffic Manager"
      },
      {
        "letter": "C",
        "text": "Application Gateway with a WAF policy"
      },
      {
        "letter": "D",
        "text": "Azure Firewall"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Application Gateway is a regional layer 7 load balancer with URL path-based routing, TLS termination, and optional WAF. That matches all three requirements. Load Balancer is layer 4, Traffic Manager is DNS-based, and Azure Firewall filters traffic but does not provide application path routing or TLS termination for backends.\n\nExam tip: URL paths, TLS, and WAF at regional scope is Application Gateway.",
    "source": "Design network solutions - Application Gateway",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 160,
    "domain": "infrastructure",
    "topic": "Global HTTP acceleration and failover",
    "stem": "A global web application needs edge caching, WAF, and automatic failover between regions. Which service should be placed at the front?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Load Balancer"
      },
      {
        "letter": "B",
        "text": "Azure Front Door"
      },
      {
        "letter": "C",
        "text": "VPN Gateway"
      },
      {
        "letter": "D",
        "text": "Application Gateway"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Front Door is a global HTTP(S) entry point with anycast edge locations, caching, WAF, and health-probe-based origin failover. Load Balancer and Application Gateway are regional, and VPN Gateway provides private connectivity rather than global web delivery.\n\nExam tip: Global HTTP edge with cache and WAF is Front Door; regional HTTP is Application Gateway.",
    "source": "Design network solutions - Azure Front Door",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "networking",
      "continuity"
    ]
  },
  {
    "id": 161,
    "domain": "infrastructure",
    "topic": "Site-to-site VPN for a small branch",
    "stem": "A small branch needs an encrypted connection to Azure over the public internet with a modest budget. Which connectivity should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Bastion"
      },
      {
        "letter": "B",
        "text": "Virtual WAN with a secured hub only"
      },
      {
        "letter": "C",
        "text": "ExpressRoute"
      },
      {
        "letter": "D",
        "text": "Site-to-site VPN Gateway"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A site-to-site VPN Gateway creates an encrypted IPsec tunnel over the internet between the branch and the Azure virtual network, which fits a modest budget and moderate bandwidth. ExpressRoute is private, higher-bandwidth, and more expensive, Bastion provides administrative access, and a secured Virtual WAN hub is a larger design.\n\nExam tip: VPN rides the internet; ExpressRoute is a private circuit.",
    "source": "Design network solutions - VPN Gateway",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "networking",
      "hybrid"
    ]
  },
  {
    "id": 162,
    "domain": "infrastructure",
    "topic": "Private peering for ExpressRoute",
    "stem": "An organisation needs private connectivity from its datacentre to Azure virtual networks without traversing the public internet. Which ExpressRoute peering should be configured?",
    "options": [
      {
        "letter": "A",
        "text": "Microsoft peering"
      },
      {
        "letter": "B",
        "text": "A site-to-site VPN over the circuit"
      },
      {
        "letter": "C",
        "text": "Public peering"
      },
      {
        "letter": "D",
        "text": "Azure private peering"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Azure private peering connects the customer network to Azure virtual networks over the ExpressRoute circuit, keeping traffic off the public internet. Microsoft peering reaches Microsoft 365 and Azure public services, while public peering is retired for new circuits. A VPN over the circuit adds unnecessary encryption and complexity for private VNet access.\n\nExam tip: Private peering for VNets; Microsoft peering for public Microsoft services.",
    "source": "Design network solutions - ExpressRoute",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "networking",
      "hybrid"
    ]
  },
  {
    "id": 163,
    "domain": "infrastructure",
    "topic": "Serverless functions for event-driven processing",
    "stem": "A workload processes occasional blob uploads and should scale to zero when idle. Which compute option fits best?",
    "options": [
      {
        "letter": "A",
        "text": "An App Service plan with three instances"
      },
      {
        "letter": "B",
        "text": "Azure Functions on the consumption plan"
      },
      {
        "letter": "C",
        "text": "A dedicated VM scale set"
      },
      {
        "letter": "D",
        "text": "An AKS cluster with three nodes"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "The Functions consumption plan runs code on demand, scales automatically with events, and bills per execution and execution time, so an idle workload costs nothing. A VM scale set, a fixed App Service plan, and an AKS cluster all keep capacity running and charge for it when there is no work.\n\nExam tip: Event-driven and idle-tolerant points to consumption; steady load points to a dedicated plan.",
    "source": "Design an Azure compute solution - Azure Functions",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "compute",
      "cost"
    ]
  },
  {
    "id": 164,
    "domain": "infrastructure",
    "topic": "Container Apps for a small microservice",
    "stem": "A team wants to run a containerised API with scale-to-zero, built-in ingress, and no cluster management. Which service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A VM with Docker installed"
      },
      {
        "letter": "B",
        "text": "Azure App Service Web App for Containers"
      },
      {
        "letter": "C",
        "text": "Azure Kubernetes Service"
      },
      {
        "letter": "D",
        "text": "Azure Container Apps"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Container Apps is a serverless container platform with built-in HTTP ingress, KEDA-based scaling including scale to zero, and no cluster to manage. AKS gives more control but requires cluster operations, App Service for Containers runs a web app on an App Service plan, and a Docker VM is fully self-managed.\n\nExam tip: Container Apps is the managed middle ground between App Service and AKS.",
    "source": "Design an Azure compute solution - Azure Container Apps",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "compute",
      "architecture"
    ]
  },
  {
    "id": 165,
    "domain": "infrastructure",
    "topic": "Managed control plane for Kubernetes",
    "stem": "A platform team needs Kubernetes APIs and scheduling control but does not want to manage the control plane. Which service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure App Service"
      },
      {
        "letter": "B",
        "text": "Azure Container Instances"
      },
      {
        "letter": "C",
        "text": "Azure Container Apps"
      },
      {
        "letter": "D",
        "text": "Azure Kubernetes Service"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "AKS provides a managed Kubernetes control plane, with the customer managing node pools and workloads. Container Instances runs individual containers without orchestration, Container Apps abstracts Kubernetes entirely, and App Service is a web hosting platform rather than a Kubernetes API.\n\nExam tip: AKS gives Kubernetes control with a managed control plane; node pools remain your responsibility.",
    "source": "Design an Azure compute solution - Azure Kubernetes Service",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "compute",
      "architecture"
    ]
  },
  {
    "id": 166,
    "domain": "infrastructure",
    "topic": "Virtual machine scale set for uniform instances",
    "stem": "A stateless web tier needs 5 to 50 identical VMs that scale automatically and are spread across zones. Which compute construct should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Individual VMs in an availability set"
      },
      {
        "letter": "B",
        "text": "Azure Functions only"
      },
      {
        "letter": "C",
        "text": "A virtual machine scale set with autoscale and zone spread"
      },
      {
        "letter": "D",
        "text": "A single large VM"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A virtual machine scale set manages a group of identical VMs, supports autoscale rules, and can spread instances across availability zones. Individual VMs require manual scale and placement, a single VM has no redundancy, and Functions is a different compute model for event-driven code.\n\nExam tip: Uniform, autoscaled VMs are a scale set; mixed long-lived servers are individual VMs.",
    "source": "Design an Azure compute solution - Virtual machine scale sets",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "compute",
      "continuity"
    ]
  },
  {
    "id": 167,
    "domain": "infrastructure",
    "topic": "User-defined route to a firewall",
    "stem": "A spoke subnet must send internet-bound traffic to a firewall in the hub. What should the architect create?",
    "options": [
      {
        "letter": "A",
        "text": "A service endpoint on the subnet"
      },
      {
        "letter": "B",
        "text": "A user-defined route with the firewall private IP as the next hop"
      },
      {
        "letter": "C",
        "text": "A private endpoint in the spoke"
      },
      {
        "letter": "D",
        "text": "A network security group allow rule only"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A user-defined route overrides the system route for the destination prefix and sets the next hop to a virtual appliance, such as the firewall's private IP. That forces traffic through inspection. An NSG filters traffic but does not change the path, service endpoints extend the VNet to a PaaS endpoint, and a private endpoint provides inbound private access to a service.\n\nExam tip: UDR changes the path; NSG decides what is allowed on it.",
    "source": "Design network solutions - User-defined routes",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 168,
    "domain": "infrastructure",
    "topic": "Service endpoint for a storage account",
    "stem": "A subnet must access an Azure Storage account over the Azure backbone while keeping the storage public endpoint. Which feature should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A service endpoint with the storage firewall restricted to the subnet"
      },
      {
        "letter": "B",
        "text": "A VPN gateway"
      },
      {
        "letter": "C",
        "text": "A NAT gateway"
      },
      {
        "letter": "D",
        "text": "A private endpoint"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A service endpoint extends the virtual network identity to the storage service over the Azure backbone and lets the storage firewall allow that subnet while the service keeps its public endpoint. A private endpoint gives the service a private IP and is a different design, a VPN gateway connects remote networks, and NAT controls outbound internet addressing.\n\nExam tip: Service endpoint keeps the public endpoint; private endpoint removes it.",
    "source": "Design network solutions - Service endpoints",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "networking",
      "storage"
    ]
  },
  {
    "id": 169,
    "domain": "infrastructure",
    "topic": "Private endpoint for a PaaS service",
    "stem": "A database must be reachable only from a specific subnet and must not expose a public endpoint. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A private endpoint in the subnet, public access disabled, and private DNS"
      },
      {
        "letter": "B",
        "text": "A service endpoint and a firewall rule"
      },
      {
        "letter": "C",
        "text": "An NSG on the database subnet"
      },
      {
        "letter": "D",
        "text": "A NAT gateway with a static IP"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A private endpoint creates a network interface with a private IP in the subnet for the PaaS service, and disabling public access removes the public path. Private DNS resolves the service name to the private IP. A service endpoint still uses the public endpoint, an NSG does not apply to a managed PaaS service in the same way, and NAT does not provide inbound private access.\n\nExam tip: Private endpoint is an inbound private IP; service endpoint is an optimized public route.",
    "source": "Design network solutions - Private Link",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 170,
    "domain": "infrastructure",
    "topic": "App Service outbound VNet integration",
    "stem": "An App Service app must call a database over a private endpoint in a virtual network. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "Regional VNet integration for outbound traffic plus private DNS"
      },
      {
        "letter": "B",
        "text": "Inbound private endpoint only"
      },
      {
        "letter": "C",
        "text": "An NSG on the App Service plan"
      },
      {
        "letter": "D",
        "text": "A public IP on the App Service"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "VNet integration gives an App Service app outbound access from a delegated subnet into the virtual network, so it can reach a private endpoint. The app also needs private DNS resolution for the database name. An inbound private endpoint controls access to the app, not its outbound calls, and App Service does not use an NSG directly on the plan.\n\nExam tip: Inbound private endpoint protects the app; VNet integration lets the app reach private backends.",
    "source": "Design network solutions - App Service networking",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "networking",
      "compute"
    ]
  },
  {
    "id": 171,
    "domain": "infrastructure",
    "topic": "Autoscale for a scale set",
    "stem": "A scale set must add instances when average CPU exceeds 70 percent for 10 minutes and remove them when it falls below 30 percent. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "A load balancer probe only"
      },
      {
        "letter": "B",
        "text": "A fixed instance count of 50"
      },
      {
        "letter": "C",
        "text": "Autoscale rules with a metric threshold, duration, minimum, maximum, and cool-down"
      },
      {
        "letter": "D",
        "text": "A deployment slot swap"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Autoscale rules define the metric, threshold, aggregation window, scale action, instance limits, and cool-down, which together implement the described behaviour. A fixed count ignores demand, a health probe only removes unhealthy instances, and a slot swap deploys code rather than changing capacity.\n\nExam tip: Always set minimum and maximum bounds; autoscale without limits can surprise the budget.",
    "source": "Design an Azure compute solution - Autoscale",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "compute",
      "cost"
    ]
  },
  {
    "id": 172,
    "domain": "infrastructure",
    "topic": "Ingress for an AKS cluster",
    "stem": "An AKS cluster hosts 20 HTTP services that need host-based routing, TLS termination, and WAF. Which ingress design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Application Gateway Ingress Controller or a Gateway API implementation with Application Gateway for Containers"
      },
      {
        "letter": "B",
        "text": "A public IP on every service"
      },
      {
        "letter": "C",
        "text": "Azure Load Balancer with HA ports"
      },
      {
        "letter": "D",
        "text": "A single NodePort service"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Application Gateway integrated with AKS provides layer 7 host and path routing, TLS termination, and WAF for many services behind one entry point. A public IP per service increases exposure and cost, NodePort exposes high ports without HTTP routing, and a layer 4 load balancer cannot inspect HTTP hosts or paths.\n\nExam tip: Kubernetes HTTP ingress belongs at layer 7, not on a per-service public IP.",
    "source": "Design an Azure compute solution - AKS ingress",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "compute"
    ]
  },
  {
    "id": 173,
    "domain": "infrastructure",
    "topic": "Scale to zero for a queue worker",
    "stem": "A containerised worker processes messages from a queue and should scale down to zero when the queue is empty. Which combination should be used?",
    "options": [
      {
        "letter": "A",
        "text": "AKS with a fixed node count"
      },
      {
        "letter": "B",
        "text": "Container Apps with a KEDA queue scaler"
      },
      {
        "letter": "C",
        "text": "A VM scale set with a CPU rule only"
      },
      {
        "letter": "D",
        "text": "An App Service plan with two instances"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Container Apps integrates KEDA scalers, including queue length, and can scale to zero replicas when there is no work. That matches an intermittent queue workload. AKS with fixed nodes, a fixed App Service plan, and a VM scale set with only CPU rules keep capacity running when the queue is empty.\n\nExam tip: Event-driven containers with scale to zero point to KEDA on Container Apps.",
    "source": "Design an Azure compute solution - Container Apps scaling",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "compute",
      "cost"
    ]
  },
  {
    "id": 174,
    "domain": "infrastructure",
    "topic": "Functions plan for VNet access and warm instances",
    "stem": "A function must access a private endpoint, avoid cold starts, and run continuously. Which hosting plan should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Premium plan with pre-warmed instances and VNet integration"
      },
      {
        "letter": "B",
        "text": "Consumption plan"
      },
      {
        "letter": "C",
        "text": "Free plan"
      },
      {
        "letter": "D",
        "text": "A single VM with a script"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "The Functions Premium plan supports VNet integration, pre-warmed instances to reduce cold starts, and always-ready instance counts for continuous workloads. The consumption plan scales to zero and has limited networking, the free plan is not for production, and a script on a VM is not a managed Functions hosting model.\n\nExam tip: VNet plus no cold start plus continuous load is the Premium plan.",
    "source": "Design an Azure compute solution - Azure Functions hosting",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "compute",
      "networking"
    ]
  },
  {
    "id": 175,
    "domain": "infrastructure",
    "topic": "ExpressRoute redundancy",
    "stem": "A company requires ExpressRoute connectivity to survive the failure of one circuit or one peering location. What should the architect design?",
    "options": [
      {
        "letter": "A",
        "text": "A VPN gateway on the same circuit only"
      },
      {
        "letter": "B",
        "text": "A single ExpressRoute circuit with one peering location"
      },
      {
        "letter": "C",
        "text": "Two ExpressRoute circuits in different peering locations with diverse provider paths"
      },
      {
        "letter": "D",
        "text": "A single circuit with two VLANs"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "ExpressRoute resiliency requires at least two circuits, ideally in different peering locations and with diverse provider paths, so a circuit or location failure does not remove connectivity. A single circuit or a single location is a single point of failure, and two VLANs on one circuit share the same physical path.\n\nExam tip: ExpressRoute HA is about path diversity, not VLAN count.",
    "source": "Design network solutions - ExpressRoute redundancy",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "continuity"
    ]
  },
  {
    "id": 176,
    "domain": "infrastructure",
    "topic": "Active-active VPN gateways",
    "stem": "A company needs a site-to-site VPN that stays available if one gateway instance fails and supports dynamic routing. Which configuration should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Two independent VPN gateways in different subscriptions"
      },
      {
        "letter": "B",
        "text": "An active-active VPN gateway with BGP"
      },
      {
        "letter": "C",
        "text": "A single VPN gateway in active-standby mode with static routes"
      },
      {
        "letter": "D",
        "text": "A VPN gateway with no redundancy"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "An active-active VPN gateway runs two gateway instances and, with BGP, advertises and learns routes dynamically, so a single instance failure does not stop the tunnel. Active-standby improves availability over a single instance but does not use both paths, and separate gateways in different subscriptions add complexity without a unified design.\n\nExam tip: Active-active plus BGP gives both instance redundancy and dynamic path selection.",
    "source": "Design network solutions - VPN Gateway high availability",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "continuity"
    ]
  },
  {
    "id": 177,
    "domain": "infrastructure",
    "topic": "Virtual WAN for many branches",
    "stem": "A company has 80 branches and needs hub-and-spoke connectivity, VPN and ExpressRoute termination, and central routing with minimal manual configuration. Which service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Virtual WAN with hubs and connected branches"
      },
      {
        "letter": "B",
        "text": "A manually built hub VNet with one VPN gateway"
      },
      {
        "letter": "C",
        "text": "A single ExpressRoute circuit with no hub"
      },
      {
        "letter": "D",
        "text": "VNet peering between every branch"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Virtual WAN provides managed hubs that terminate site-to-site VPN, point-to-site VPN, and ExpressRoute, with built-in routing between branches and virtual networks. That scales better than manually building and peering hubs for 80 sites. A single hub VNet is limited, full-mesh peering does not scale, and a circuit without a hub does not provide the routing fabric.\n\nExam tip: Many sites and mixed connectivity point to Virtual WAN; a small estate can use a hub VNet.",
    "source": "Design network solutions - Virtual WAN",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 178,
    "domain": "infrastructure",
    "topic": "NAT gateway for predictable outbound IP",
    "stem": "A subnet needs outbound internet access through a small set of static public IP addresses, without exposing inbound ports. Which service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure NAT Gateway"
      },
      {
        "letter": "B",
        "text": "Azure Bastion"
      },
      {
        "letter": "C",
        "text": "A public IP on each VM"
      },
      {
        "letter": "D",
        "text": "A load balancer with inbound rules"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "NAT Gateway provides source network address translation for a subnet using one or more static public IP prefixes, so outbound traffic uses predictable addresses and no inbound ports are opened. Public IPs per VM add exposure and management, Bastion is for administrative access, and a load balancer with inbound rules is the opposite of outbound-only.\n\nExam tip: Outbound-only with stable IPs is NAT Gateway; inbound web traffic is a load balancer.",
    "source": "Design network solutions - NAT Gateway",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 179,
    "domain": "infrastructure",
    "topic": "FQDN filtering for outbound traffic",
    "stem": "A hub firewall must allow outbound traffic only to approved fully qualified domain names and log denied requests. Which capability should be used?",
    "options": [
      {
        "letter": "A",
        "text": "An NSG with service tags only"
      },
      {
        "letter": "B",
        "text": "Azure Firewall application rules with FQDN filtering and diagnostic logging"
      },
      {
        "letter": "C",
        "text": "A route table with a default route"
      },
      {
        "letter": "D",
        "text": "Azure Bastion"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Azure Firewall application rules can allow or deny outbound HTTP, HTTPS, and MSSQL traffic by FQDN, and diagnostic logs record allowed and denied flows. NSG service tags cover Azure service ranges but not arbitrary FQDNs, a route table changes the path without filtering, and Bastion provides administrative access.\n\nExam tip: FQDN egress control is an application rule, not a network rule.",
    "source": "Design network solutions - Azure Firewall",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 180,
    "domain": "infrastructure",
    "topic": "Hub and spoke topology for shared services",
    "stem": "A company has ten application teams, each needing its own virtual network but sharing firewalls, DNS, and hybrid connectivity. Which topology should the architect design?",
    "options": [
      {
        "letter": "A",
        "text": "A hub virtual network with shared services and peered spokes for each team"
      },
      {
        "letter": "B",
        "text": "A full mesh of VNet peerings between every team"
      },
      {
        "letter": "C",
        "text": "A separate subscription per team with no connectivity"
      },
      {
        "letter": "D",
        "text": "One large virtual network shared by every team"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A hub and spoke design centralises shared services such as Azure Firewall, DNS, and VPN or ExpressRoute gateways in the hub, while each team gets an isolated spoke peered to the hub. That avoids a full mesh and keeps team boundaries. A single shared VNet removes isolation, and disconnected subscriptions cannot use shared services.\n\nExam tip: The hub owns shared connectivity and inspection; spokes own workloads.",
    "source": "Design network solutions - Hub and spoke",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 181,
    "domain": "infrastructure",
    "topic": "Microservices architecture for an order platform",
    "stem": "An order platform must deploy services independently, scale each service separately, and use Kubernetes APIs. Which platform should be selected?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Functions with one function for the entire platform"
      },
      {
        "letter": "B",
        "text": "A single VM running all services"
      },
      {
        "letter": "C",
        "text": "AKS with one deployment per service and independent scaling"
      },
      {
        "letter": "D",
        "text": "A single App Service app with all services in one process"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "AKS supports independent deployments, scaling, and service discovery for each microservice, while exposing Kubernetes APIs to the platform team. A single App Service app, a single VM, and one function bundle the services into one deployment and scaling unit, which defeats the independence requirement.\n\nExam tip: Independent deploy and scale plus Kubernetes APIs points to AKS.",
    "source": "Design an application architecture - Microservices",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "compute",
      "architecture"
    ]
  },
  {
    "id": 182,
    "domain": "infrastructure",
    "topic": "Event-driven integration between services",
    "stem": "An order service must notify inventory, billing, and shipping without calling each one directly. The architect wants durable delivery and decoupling. Which pattern should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A single monolithic application"
      },
      {
        "letter": "B",
        "text": "A shared SQL table polled by every service"
      },
      {
        "letter": "C",
        "text": "An event broker such as Azure Service Bus topics or Event Grid with independent subscribers"
      },
      {
        "letter": "D",
        "text": "Synchronous HTTP calls from order to every downstream service"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "An event broker lets the order service publish an event once, and each downstream service subscribes independently with durable delivery and retry. That decouples producers from consumers and allows new subscribers without changing the order service. Direct HTTP calls create tight coupling, polling a shared table adds contention, and a monolith removes service independence.\n\nExam tip: Publish events to a broker; do not chain synchronous calls for fan-out.",
    "source": "Design an application architecture - Event-driven architecture",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "compute",
      "architecture"
    ]
  },
  {
    "id": 183,
    "domain": "infrastructure",
    "topic": "AKS pod networking with Azure CNI",
    "stem": "Pods in an AKS cluster must receive IP addresses from the virtual network so on-premises systems can route to them directly. Which networking model should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Kubenet with a separate pod CIDR"
      },
      {
        "letter": "B",
        "text": "Azure CNI with VNet-assigned pod IPs or Azure CNI Overlay as appropriate"
      },
      {
        "letter": "C",
        "text": "Host networking for every pod"
      },
      {
        "letter": "D",
        "text": "A single NodePort service"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Azure CNI assigns pod IPs from the virtual network or an overlay network that is routable through the cluster, which allows direct addressing from connected networks. Kubenet uses a separate pod CIDR that requires routing and NAT, host networking creates port conflicts, and NodePort is a service exposure method rather than an addressing model.\n\nExam tip: Directly routable pod IPs need Azure CNI; plan subnet size for pod growth.",
    "source": "Design an Azure compute solution - AKS networking",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "compute"
    ]
  },
  {
    "id": 184,
    "domain": "infrastructure",
    "topic": "Workload identity for AKS pods",
    "stem": "Pods must access Azure Key Vault without storing secrets in the cluster. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "The cluster admin kubeconfig inside the pod"
      },
      {
        "letter": "B",
        "text": "A storage account key in a ConfigMap"
      },
      {
        "letter": "C",
        "text": "A service principal secret mounted as an environment variable"
      },
      {
        "letter": "D",
        "text": "Microsoft Entra workload identity with a federated credential and a user-assigned managed identity"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Workload identity federates a Kubernetes service account with a user-assigned managed identity through an OIDC issuer, so pods obtain Entra tokens without stored credentials. RBAC on Key Vault then grants the identity access to secrets. A mounted service principal secret, admin kubeconfig, and storage key all reintroduce long-lived credentials.\n\nExam tip: Replace pod secrets with federated workload identity and scoped RBAC.",
    "source": "Design an Azure compute solution - AKS identity",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "compute",
      "security"
    ]
  },
  {
    "id": 185,
    "domain": "infrastructure",
    "topic": "Deployment slots for zero-downtime releases",
    "stem": "An App Service app must be validated in a staging environment before receiving production traffic, with the ability to roll back instantly. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "A deployment slot, warm-up, and swap with slot-sticky settings where needed"
      },
      {
        "letter": "B",
        "text": "A single slot with in-place deployment"
      },
      {
        "letter": "C",
        "text": "A DNS round-robin between two apps"
      },
      {
        "letter": "D",
        "text": "A second App Service plan in another region"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Deployment slots provide a live staging environment that can be warmed up and swapped into production, and swapping back restores the previous version quickly. Slot-sticky settings keep environment-specific configuration with the slot. A second plan in another region is a regional redundancy design, and in-place deployment has no validated staging or instant rollback.\n\nExam tip: Slots are for release safety; they are not a disaster recovery strategy.",
    "source": "Design an Azure compute solution - App Service deployment slots",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "compute",
      "continuity"
    ]
  },
  {
    "id": 186,
    "domain": "infrastructure",
    "topic": "Front Door caching for static content",
    "stem": "A global site serves large static images from an origin in one region. The architect must reduce origin load and latency. What should be configured?",
    "options": [
      {
        "letter": "A",
        "text": "A longer DNS TTL"
      },
      {
        "letter": "B",
        "text": "A VPN gateway"
      },
      {
        "letter": "C",
        "text": "A larger App Service plan"
      },
      {
        "letter": "D",
        "text": "Front Door caching with an appropriate cache duration and query-string behaviour"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Front Door caches responses at edge locations, so repeated requests for static content are served close to users and do not reach the origin. Cache duration and query-string handling determine what can be reused. DNS TTL does not cache content, a larger plan does not reduce global latency, and a VPN is unrelated.\n\nExam tip: Cache at the edge for static content; keep dynamic responses out of the cache unless designed.",
    "source": "Design network solutions - Front Door caching",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "cost"
    ]
  },
  {
    "id": 187,
    "domain": "infrastructure",
    "topic": "Traffic Manager versus Front Door",
    "stem": "A company needs global failover for a non-HTTP TCP service hosted on VMs in two regions. Which service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Application Gateway"
      },
      {
        "letter": "B",
        "text": "Azure Front Door"
      },
      {
        "letter": "C",
        "text": "Azure Load Balancer"
      },
      {
        "letter": "D",
        "text": "Azure Traffic Manager with priority routing"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Traffic Manager is a DNS-based global traffic distributor that can route any protocol, including non-HTTP TCP, using priority, performance, weighted, or geographic methods. Front Door is HTTP(S)-only, Application Gateway is regional, and Load Balancer is regional and layer 4.\n\nExam tip: Non-HTTP global failover is Traffic Manager; HTTP global is Front Door.",
    "source": "Design network solutions - Traffic distribution",
    "level": "medium",
    "style": "tradeoff",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 188,
    "domain": "infrastructure",
    "topic": "WAF policy for a public web app",
    "stem": "A public web application must be protected against SQL injection and cross-site scripting, with the ability to monitor before enforcing. Which configuration should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A private endpoint on the app"
      },
      {
        "letter": "B",
        "text": "An NSG deny rule on port 443"
      },
      {
        "letter": "C",
        "text": "Azure DDoS Protection only"
      },
      {
        "letter": "D",
        "text": "Application Gateway WAF in detection mode first, then prevention mode after tuning"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Application Gateway WAF applies managed OWASP rule sets to HTTP requests and supports detection mode to observe matches before switching to prevention mode, which blocks them. That allows tuning false positives. An NSG cannot inspect HTTP payloads, DDoS protection addresses volumetric attacks, and a private endpoint controls network exposure rather than application attacks.\n\nExam tip: Run WAF in detection, tune exclusions, then enforce.",
    "source": "Design security solutions - Web application firewall",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 189,
    "domain": "infrastructure",
    "topic": "HA ports for a network virtual appliance",
    "stem": "A pair of firewall NVAs must receive all inbound and outbound flows on every port through an internal load balancer. Which configuration should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A public load balancer with a single port rule"
      },
      {
        "letter": "B",
        "text": "Application Gateway"
      },
      {
        "letter": "C",
        "text": "A NAT gateway"
      },
      {
        "letter": "D",
        "text": "An internal load balancer with HA ports and floating IP enabled"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "HA ports on an internal Standard Load Balancer forward all ports and protocols to the backend pool, and floating IP allows the NVA to receive traffic on the original destination port. That is the pattern for active-passive firewall appliances. A single port rule covers one port, NAT is outbound-only, and Application Gateway is layer 7 HTTP.\n\nExam tip: All-port NVA load balancing uses HA ports plus floating IP.",
    "source": "Design network solutions - Load Balancer",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 190,
    "domain": "infrastructure",
    "topic": "Hub and spoke routing from a diagram",
    "stem": "Review the hub and spoke diagram. A spoke must use the VPN gateway in the hub to reach on-premises, but spokes must not communicate directly with each other. Which settings should be configured?",
    "options": [
      {
        "letter": "A",
        "text": "Disable peering and use a site-to-site VPN per spoke"
      },
      {
        "letter": "B",
        "text": "A full mesh peering between all spokes"
      },
      {
        "letter": "C",
        "text": "A public IP on every spoke VM"
      },
      {
        "letter": "D",
        "text": "Allow gateway transit on the hub peering and use remote gateways on the spoke peering"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Gateway transit allows the spoke to use the hub's gateway, and the remote gateways setting on the spoke tells it to use the hub gateway. Because peering is non-transitive, the spoke does not automatically gain a path to other spokes, which preserves the isolation requirement. Full mesh peering would connect the spokes, and a VPN per spoke adds unnecessary cost and complexity.\n\nExam tip: Gateway transit plus remote gateways gives shared egress without spoke-to-spoke transit.",
    "source": "Design network solutions - Hub and spoke",
    "diagram": "hub-spoke",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 191,
    "domain": "infrastructure",
    "topic": "Global web architecture from a diagram",
    "stem": "Review the global web diagram. Users worldwide must reach the nearest healthy region, with TLS termination and WAF at the edge. Which component should be placed first?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Bastion"
      },
      {
        "letter": "B",
        "text": "A VPN gateway"
      },
      {
        "letter": "C",
        "text": "Azure Front Door with WAF and health probes"
      },
      {
        "letter": "D",
        "text": "A regional Azure Load Balancer in each region"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Front Door is the global HTTP entry point that routes users to the nearest healthy origin, terminates TLS at the edge, and applies WAF before traffic reaches a region. Regional load balancers sit behind it, a VPN gateway is for private connectivity, and Bastion provides administrative access.\n\nExam tip: Put the global HTTP control at the edge, then a regional layer 7 control behind it.",
    "source": "Design network solutions - Global web architecture",
    "diagram": "global-web",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "networking",
      "continuity"
    ]
  },
  {
    "id": 192,
    "domain": "infrastructure",
    "topic": "Hybrid connectivity from a diagram",
    "stem": "Review the hybrid connectivity diagram. The business requires private, predictable bandwidth from the datacentre to Azure with a backup path over the internet. Which design matches?",
    "options": [
      {
        "letter": "A",
        "text": "ExpressRoute as the primary path and a site-to-site VPN as the backup"
      },
      {
        "letter": "B",
        "text": "Azure Bastion as the primary path"
      },
      {
        "letter": "C",
        "text": "A site-to-site VPN only"
      },
      {
        "letter": "D",
        "text": "VNet peering between the datacentre and Azure"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "ExpressRoute provides private, predictable connectivity, and a site-to-site VPN over the internet can serve as a lower-cost backup path if the circuit fails. A VPN-only design lacks the private dedicated circuit, Bastion is for administration, and VNet peering does not extend to an on-premises datacentre.\n\nExam tip: Primary private circuit plus internet backup is a common hybrid resilience pattern.",
    "source": "Design network solutions - Hybrid connectivity",
    "diagram": "hybrid-connectivity",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "networking",
      "hybrid"
    ]
  },
  {
    "id": 193,
    "domain": "infrastructure",
    "topic": "Traffic distribution choice from a diagram",
    "stem": "Review the traffic distribution diagram. A regional web tier needs TLS termination, path-based routing, and WAF, and the traffic is HTTP. Which service should be selected?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Firewall"
      },
      {
        "letter": "B",
        "text": "Traffic Manager"
      },
      {
        "letter": "C",
        "text": "Azure Load Balancer"
      },
      {
        "letter": "D",
        "text": "Application Gateway"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Application Gateway is the regional layer 7 service with TLS termination, URL path-based routing, and WAF. Load Balancer is layer 4, Traffic Manager is DNS-based global routing, and Azure Firewall is a network security appliance rather than an application delivery controller.\n\nExam tip: Regional HTTP features point to Application Gateway.",
    "source": "Design network solutions - Traffic distribution",
    "diagram": "traffic-distribution",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 194,
    "domain": "infrastructure",
    "topic": "Designing private access to PaaS",
    "stem": "A workload must reach Azure Storage privately and must prevent access from the public internet. Which two actions should the architect take? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "Disable public network access on the storage account"
      },
      {
        "letter": "B",
        "text": "Create a service endpoint and allow all networks"
      },
      {
        "letter": "C",
        "text": "Assign a public IP to each client"
      },
      {
        "letter": "D",
        "text": "Create a private endpoint in the workload subnet"
      }
    ],
    "answers": [
      "A",
      "D"
    ],
    "explanation": "A private endpoint provides a private IP in the workload subnet, and disabling public network access removes the public data-plane path. Together they satisfy the private-only requirement. A service endpoint still uses the public endpoint, and public IPs on clients do not create a private path to storage.\n\nExam tip: The endpoint provides the private path; disabling public access removes the alternative.",
    "source": "Design network solutions - Private Link",
    "level": "medium",
    "style": "multi",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 195,
    "domain": "infrastructure",
    "topic": "Selecting compute for batch and web workloads",
    "stem": "A company has an event-driven image processing job and a steady public web API. Which two compute choices fit best? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "Azure Functions consumption plan for the image processing"
      },
      {
        "letter": "B",
        "text": "App Service or AKS with autoscale for the steady web API"
      },
      {
        "letter": "C",
        "text": "AKS with one node for the occasional image job"
      },
      {
        "letter": "D",
        "text": "A single VM for both workloads"
      }
    ],
    "answers": [
      "A",
      "B"
    ],
    "explanation": "The event-driven job fits a consumption plan that scales with events and bills per execution, while the steady web API fits a managed web platform such as App Service or AKS with autoscale. A single VM forces both workloads onto one failure and scaling domain, and a one-node AKS cluster is expensive and not resilient for an occasional job.\n\nExam tip: Match the compute model to the demand pattern and operational preference.",
    "source": "Design an Azure compute solution - Compute selection",
    "level": "medium",
    "style": "multi",
    "tags": [
      "compute",
      "cost"
    ]
  },
  {
    "id": 196,
    "domain": "infrastructure",
    "topic": "App Service versus AKS",
    "stem": "A team wants to deploy a simple web API with minimal platform operations but may later need custom sidecars and Kubernetes APIs. Which trade-off statement is most accurate?",
    "options": [
      {
        "letter": "A",
        "text": "App Service supports arbitrary Kubernetes controllers"
      },
      {
        "letter": "B",
        "text": "Neither service supports autoscale"
      },
      {
        "letter": "C",
        "text": "App Service has lower operational overhead now, while AKS offers more control at the cost of cluster operations"
      },
      {
        "letter": "D",
        "text": "AKS always costs less than App Service"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "App Service is a managed web platform with low operational overhead, built-in deployment slots, and autoscale. AKS provides Kubernetes APIs and sidecar flexibility but requires cluster upgrades, networking, and policy management. The choice is between present simplicity and future control, not an absolute cost or feature winner.\n\nExam tip: Choose the lowest-operations platform that meets the known requirements, and plan the exit path.",
    "source": "Design an Azure compute solution - Platform selection",
    "level": "medium",
    "style": "tradeoff",
    "tags": [
      "compute",
      "architecture"
    ]
  },
  {
    "id": 197,
    "domain": "infrastructure",
    "topic": "Container Apps versus AKS",
    "stem": "A company runs ten containerised services and wants scale to zero, revisions, and no node management. It does not need Kubernetes APIs. Which choice is better?",
    "options": [
      {
        "letter": "A",
        "text": "Container Apps, because it provides serverless containers without cluster operations"
      },
      {
        "letter": "B",
        "text": "AKS, because every container workload requires Kubernetes"
      },
      {
        "letter": "C",
        "text": "App Service, because containers are not supported elsewhere"
      },
      {
        "letter": "D",
        "text": "A single VM with Docker Compose"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Container Apps provides serverless container hosting with revisions, ingress, and KEDA-based scale to zero without exposing or requiring cluster management. If the team does not need Kubernetes APIs or custom controllers, it avoids the operational cost of AKS. A single VM is self-managed, and the premise that containers require Kubernetes is false.\n\nExam tip: Need Kubernetes APIs? AKS. Need containers without Kubernetes operations? Container Apps.",
    "source": "Design an Azure compute solution - Container platform selection",
    "level": "medium",
    "style": "tradeoff",
    "tags": [
      "compute",
      "architecture"
    ]
  },
  {
    "id": 198,
    "domain": "infrastructure",
    "topic": "Private DNS for private endpoints",
    "stem": "After a private endpoint is created, clients still resolve the storage account to its public IP. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "An NSG rule allowing DNS"
      },
      {
        "letter": "B",
        "text": "A hosts file on every client"
      },
      {
        "letter": "C",
        "text": "A privatelink private DNS zone linked to the client virtual network, with the endpoint record"
      },
      {
        "letter": "D",
        "text": "A public DNS record with a lower TTL"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Private endpoints rely on a privatelink DNS zone, such as privatelink.blob.core.windows.net, linked to the virtual network that needs resolution. The endpoint creates or requires an A record for the storage account in that zone. Without the link, clients keep resolving the public endpoint. A public TTL change, hosts files, and an NSG rule do not provide private name resolution.\n\nExam tip: A private endpoint without private DNS is only half the design.",
    "source": "Design network solutions - Private DNS",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "storage"
    ]
  },
  {
    "id": 199,
    "domain": "infrastructure",
    "topic": "Gateway transit between peered networks",
    "stem": "A spoke VNet needs to use the hub's ExpressRoute gateway. Which two peering settings are required?",
    "options": [
      {
        "letter": "A",
        "text": "Allow virtual network access only"
      },
      {
        "letter": "B",
        "text": "A public IP on the gateway"
      },
      {
        "letter": "C",
        "text": "A full mesh between all spokes"
      },
      {
        "letter": "D",
        "text": "Allow gateway transit on the hub-to-spoke peering and use remote gateways on the spoke"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "The hub peering must allow gateway transit, and the spoke peering must use remote gateways. That lets the spoke learn routes through the hub gateway without deploying its own. Virtual network access alone enables direct spoke-to-hub traffic but not gateway use, full mesh is unnecessary, and the gateway already has a public IP for the circuit.\n\nExam tip: Transit is a two-sided setting: allow on the hub, use on the spoke.",
    "source": "Design network solutions - VNet peering",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "hybrid"
    ]
  },
  {
    "id": 200,
    "domain": "infrastructure",
    "topic": "ExpressRoute FastPath",
    "stem": "A company needs lower latency between on-premises and Azure VMs over ExpressRoute, bypassing the virtual network gateway for the data path. Which feature should be enabled?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Bastion"
      },
      {
        "letter": "B",
        "text": "Global Reach"
      },
      {
        "letter": "C",
        "text": "ExpressRoute FastPath"
      },
      {
        "letter": "D",
        "text": "A site-to-site VPN"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "FastPath sends the data path directly to the virtual network from the ExpressRoute circuit, bypassing the gateway, which lowers latency and increases throughput for VM-to-on-premises traffic. Global Reach connects ExpressRoute circuits to each other, a VPN is a separate encrypted path, and Bastion is for administration.\n\nExam tip: FastPath improves the data path; the gateway still handles routing and control.",
    "source": "Design network solutions - ExpressRoute FastPath",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "hybrid"
    ]
  },
  {
    "id": 201,
    "domain": "infrastructure",
    "topic": "Forced tunneling for internet traffic",
    "stem": "All internet-bound traffic from Azure VMs must be inspected on-premises through the VPN or ExpressRoute. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "A default route (0.0.0.0/0) to the on-premises next hop, with the required gateway and firewall rules"
      },
      {
        "letter": "B",
        "text": "A public IP on every VM"
      },
      {
        "letter": "C",
        "text": "Azure Bastion"
      },
      {
        "letter": "D",
        "text": "An NSG allow rule for internet"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Forced tunneling uses a user-defined route for 0.0.0.0/0 pointing to the on-premises next hop, so internet-bound traffic goes through the hybrid connection for inspection. The on-premises firewall must allow the return path and the gateway must support the design. Public IPs bypass the inspection, an NSG does not redirect traffic, and Bastion is administrative access.\n\nExam tip: Forced tunneling is a route plus a return path; test latency and gateway capacity.",
    "source": "Design network solutions - Forced tunneling",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 202,
    "domain": "infrastructure",
    "topic": "DDoS protection for public endpoints",
    "stem": "A public web application must be protected against volumetric attacks, with rapid response and cost protection. Which service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Bastion"
      },
      {
        "letter": "B",
        "text": "Azure DDoS Network Protection on the virtual network"
      },
      {
        "letter": "C",
        "text": "A private endpoint"
      },
      {
        "letter": "D",
        "text": "An NSG deny rule for all inbound traffic"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "DDoS Network Protection provides enhanced mitigation, telemetry, rapid-response support, and cost protection for public IP resources in the protected virtual network. An NSG cannot absorb a volumetric attack, Bastion is for administrative access, and a private endpoint removes public exposure rather than protecting it.\n\nExam tip: DDoS protection protects public entry points; removing the public endpoint is a different control.",
    "source": "Design security solutions - DDoS protection",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 203,
    "domain": "infrastructure",
    "topic": "Azure Arc for on-premises servers",
    "stem": "A company must apply Azure Policy, Update Manager, and Defender for Cloud to servers in a datacentre. What should the architect deploy?",
    "options": [
      {
        "letter": "A",
        "text": "A new Azure subscription for the datacentre"
      },
      {
        "letter": "B",
        "text": "Azure Bastion in the datacentre"
      },
      {
        "letter": "C",
        "text": "Azure Arc-enabled servers with the Connected Machine agent"
      },
      {
        "letter": "D",
        "text": "A second Entra tenant"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Arc-enabled servers project non-Azure machines into Azure as resources through the Connected Machine agent, which enables policy, Update Manager, Defender, and monitoring. The agent requires outbound connectivity to Azure. A subscription, Bastion, or a second tenant does not onboard the servers as manageable Azure resources.\n\nExam tip: Arc extends the Azure control plane to the machine, not the machine to Azure.",
    "source": "Design migrations - Azure Arc",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "compute",
      "hybrid"
    ]
  },
  {
    "id": 204,
    "domain": "infrastructure",
    "topic": "Arc-enabled Kubernetes for hybrid clusters",
    "stem": "A company runs Kubernetes on-premises and wants Azure Policy, GitOps, and a single inventory view. Which service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Arc-enabled Kubernetes with a connected cluster"
      },
      {
        "letter": "B",
        "text": "Azure Container Instances"
      },
      {
        "letter": "C",
        "text": "AKS in Azure only"
      },
      {
        "letter": "D",
        "text": "Azure App Service"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Arc-enabled Kubernetes connects an existing cluster to Azure, enabling GitOps configuration, Azure Policy for Kubernetes, and inventory alongside Azure resources. AKS is the managed Azure service and does not manage an on-premises cluster, Container Instances runs individual containers, and App Service is a web platform.\n\nExam tip: Arc-enabled Kubernetes brings the cluster under Azure management without moving it.",
    "source": "Design migrations - Azure Arc-enabled Kubernetes",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "compute",
      "hybrid"
    ]
  },
  {
    "id": 205,
    "domain": "infrastructure",
    "topic": "Secure administrative access without public IPs",
    "stem": "Administrators must connect to VMs over RDP and SSH without exposing public IP addresses or opening inbound management ports. Which service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A public IP with an NSG allow list"
      },
      {
        "letter": "B",
        "text": "Azure Bastion"
      },
      {
        "letter": "C",
        "text": "Azure Firewall DNAT"
      },
      {
        "letter": "D",
        "text": "A site-to-site VPN for every administrator"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Azure Bastion provides browser-based RDP and SSH access over TLS through the Azure portal, so VMs do not need public IPs and inbound management ports stay closed. A VPN per administrator is heavier to operate, a public IP with an allow list still exposes the port, and firewall DNAT publishes the service.\n\nExam tip: Bastion removes the public management surface; it does not replace workload connectivity.",
    "source": "Design network solutions - Azure Bastion",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 206,
    "domain": "infrastructure",
    "topic": "Dual-stack virtual network design",
    "stem": "A new workload must support both IPv4 and IPv6 clients and services. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "A public IPv6 address on one VM"
      },
      {
        "letter": "B",
        "text": "IPv6 only, with no IPv4"
      },
      {
        "letter": "C",
        "text": "A dual-stack VNet and subnets with IPv4 and IPv6 address spaces, plus dual-stack services where required"
      },
      {
        "letter": "D",
        "text": "An IPv4-only VNet with NAT"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A dual-stack design gives the virtual network and subnets both IPv4 and IPv6 prefixes, and the services that must accept IPv6 need dual-stack front ends and rules. That supports both client populations. An IPv4-only VNet with NAT does not serve IPv6 clients, a single VM address is not a design, and IPv6-only breaks IPv4 connectivity.\n\nExam tip: Dual stack is a VNet, subnet, service, and security-rule decision, not just an address on a VM.",
    "source": "Design network solutions - IPv6",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 207,
    "domain": "infrastructure",
    "topic": "ExpressRoute failover from a diagram",
    "stem": "Review the hybrid connectivity diagram. The primary ExpressRoute circuit fails, and a site-to-site VPN is configured as the backup. What must be true for traffic to use the VPN automatically?",
    "options": [
      {
        "letter": "A",
        "text": "The VPN must have a public IP and no BGP"
      },
      {
        "letter": "B",
        "text": "Both gateways must be in the same virtual network gateway or coexist with route preference and BGP, and the on-premises router must prefer the VPN path when the circuit is down"
      },
      {
        "letter": "C",
        "text": "DNS must point to the VPN gateway"
      },
      {
        "letter": "D",
        "text": "The VNet must be peered to the datacentre"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Automatic failover depends on the on-premises routing design: the VPN must be reachable, BGP or route preference must make the backup path less preferred while the circuit is healthy, and the on-premises router must withdraw or deprioritise the ExpressRoute path when it fails. A public IP alone does not create failover, VNet peering does not reach the datacentre, and DNS does not select the gateway path.\n\nExam tip: Hybrid failover is a routing policy test, not just a second connection.",
    "source": "Design network solutions - Hybrid connectivity",
    "diagram": "hybrid-connectivity",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "networking",
      "continuity"
    ]
  },
  {
    "id": 208,
    "domain": "infrastructure",
    "topic": "Global web failover from a diagram",
    "stem": "Review the global web diagram. A regional Application Gateway becomes unhealthy, but its App Service backend is still running. Which component decides to stop sending users to that region?",
    "options": [
      {
        "letter": "A",
        "text": "The Azure Load Balancer in the region"
      },
      {
        "letter": "B",
        "text": "The App Service autoscale rule"
      },
      {
        "letter": "C",
        "text": "The virtual network gateway"
      },
      {
        "letter": "D",
        "text": "The Front Door health probe and origin priority or latency configuration"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Front Door evaluates origin health through probes and routes to another origin according to priority or latency. If the regional Application Gateway fails its probe, Front Door removes that path even though the backend is healthy. App Service autoscale changes capacity, the regional load balancer only sees its own backend pool, and the VPN gateway is not in the HTTP path.\n\nExam tip: The global layer needs its own health signal; do not assume a healthy backend means a healthy path.",
    "source": "Design network solutions - Global web architecture",
    "diagram": "global-web",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "networking",
      "continuity"
    ]
  },
  {
    "id": 209,
    "domain": "infrastructure",
    "topic": "Hub firewall inspection from a diagram",
    "stem": "Review the hub and spoke diagram. Spoke-to-spoke traffic must be inspected by the hub firewall. Which two design elements are required?",
    "options": [
      {
        "letter": "A",
        "text": "VNet peering between spokes and a firewall rule only"
      },
      {
        "letter": "B",
        "text": "Azure Bastion in each spoke"
      },
      {
        "letter": "C",
        "text": "A public IP on each spoke VM"
      },
      {
        "letter": "D",
        "text": "A UDR in each spoke pointing spoke-to-spoke traffic to the firewall, and IP forwarding enabled on the firewall"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Peering alone allows direct spoke-to-spoke traffic, so a user-defined route in each spoke must send the remote spoke prefix to the firewall's private IP. The firewall must have IP forwarding enabled to pass traffic that is not destined to itself. Direct peering without a route bypasses inspection, public IPs are unrelated, and Bastion is administrative access.\n\nExam tip: To inspect peered traffic, override the system route and enable forwarding on the appliance.",
    "source": "Design network solutions - Hub and spoke security",
    "diagram": "hub-spoke",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 210,
    "domain": "infrastructure",
    "topic": "Traffic distribution layering from a diagram",
    "stem": "Review the traffic distribution diagram. A design uses Front Door, then a regional Application Gateway, then an internal Load Balancer. Which statement explains the layering?",
    "options": [
      {
        "letter": "A",
        "text": "Application Gateway provides global anycast"
      },
      {
        "letter": "B",
        "text": "Each layer duplicates the same function for redundancy"
      },
      {
        "letter": "C",
        "text": "Load Balancer provides WAF and path routing"
      },
      {
        "letter": "D",
        "text": "Front Door handles global HTTP routing, Application Gateway handles regional HTTP policy, and Load Balancer distributes layer 4 traffic to backends"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Each tier answers a different question: global HTTP entry and failover, regional HTTP routing and WAF, and layer 4 distribution to the final backends. The layers compose rather than duplicate. Load Balancer does not provide WAF or path routing, and Application Gateway is regional rather than global anycast.\n\nExam tip: Use the outermost tier that must make the decision, then pass traffic inward.",
    "source": "Design network solutions - Traffic distribution",
    "diagram": "traffic-distribution",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 211,
    "domain": "infrastructure",
    "topic": "Private hybrid routing from a diagram",
    "stem": "Review the hybrid connectivity diagram. A new spoke must reach on-premises over ExpressRoute but must not reach other spokes. Which design meets the requirement?",
    "options": [
      {
        "letter": "A",
        "text": "Give the spoke its own ExpressRoute circuit"
      },
      {
        "letter": "B",
        "text": "Connect the spoke through a public VPN"
      },
      {
        "letter": "C",
        "text": "Peer the spoke to every other spoke"
      },
      {
        "letter": "D",
        "text": "Peer the spoke to the hub, use gateway transit for on-premises, and do not add spoke-to-spoke routes or peerings"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Peering to the hub plus gateway transit gives the spoke the on-premises path through the existing circuit. Because peering is non-transitive and no spoke-to-spoke routes are added, the spoke cannot reach other spokes. Full mesh peering creates the unwanted path, a dedicated circuit is unnecessary, and a public VPN changes the security model.\n\nExam tip: Isolation is preserved by what you do not route, not only by what you allow.",
    "source": "Design network solutions - Hybrid routing",
    "diagram": "hybrid-connectivity",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "networking",
      "hybrid"
    ]
  },
  {
    "id": 212,
    "domain": "infrastructure",
    "topic": "Edge caching and failover from a diagram",
    "stem": "Review the global web diagram. The company wants to reduce origin egress and survive a regional failure. Which combination should be used at the edge?",
    "options": [
      {
        "letter": "A",
        "text": "A single region with a larger App Service plan"
      },
      {
        "letter": "B",
        "text": "Traffic Manager with no cache and a single origin"
      },
      {
        "letter": "C",
        "text": "Front Door caching with health-probed origins in two regions"
      },
      {
        "letter": "D",
        "text": "A VPN gateway between regions"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Front Door caches content at edge locations, which reduces origin egress, and health-probed origins in two regions provide automatic failover. A single region cannot survive regional failure, Traffic Manager without caching and with one origin provides neither benefit, and a VPN gateway is not an HTTP delivery service.\n\nExam tip: Edge caching and global failover are separate features that can share one entry point.",
    "source": "Design network solutions - Global web architecture",
    "diagram": "global-web",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "networking",
      "cost"
    ]
  },
  {
    "id": 213,
    "domain": "infrastructure",
    "topic": "ExpressRoute and VPN coexistence",
    "stem": "A company wants ExpressRoute as the primary private path and a site-to-site VPN as the backup in the same virtual network. What should the architect verify?",
    "options": [
      {
        "letter": "A",
        "text": "That the VNet has two GatewaySubnets"
      },
      {
        "letter": "B",
        "text": "That the VPN uses a public peering"
      },
      {
        "letter": "C",
        "text": "That the gateway SKU and design support coexistence, with BGP and route preference configured so the VPN is not preferred while the circuit is healthy"
      },
      {
        "letter": "D",
        "text": "That the ExpressRoute circuit uses Microsoft peering only"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "ExpressRoute and VPN coexistence requires a gateway design that supports both, a single GatewaySubnet with the appropriate gateway resources, and BGP route preference so the private circuit is preferred while healthy. Two GatewaySubnets are not supported. Public or Microsoft peering does not replace private peering for VNet access.\n\nExam tip: Coexistence is a gateway SKU and routing design; test the failover path explicitly.",
    "source": "Design network solutions - ExpressRoute and VPN coexistence",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "networking",
      "hybrid"
    ]
  },
  {
    "id": 214,
    "domain": "infrastructure",
    "topic": "Virtual WAN hub routing intent",
    "stem": "A Virtual WAN has branches, VNets, and an Azure Firewall in the hub. The company wants all internet and private traffic inspected. Which feature should be configured?",
    "options": [
      {
        "letter": "A",
        "text": "A public IP on every hub"
      },
      {
        "letter": "B",
        "text": "Routing intent and policies for private and internet traffic to the secured hub"
      },
      {
        "letter": "C",
        "text": "A site-to-site VPN per branch"
      },
      {
        "letter": "D",
        "text": "Hub route tables with no propagation"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Routing intent in a secured Virtual WAN hub routes private and internet traffic through the hub firewall according to policy, so branches and VNets are inspected consistently. Route tables alone require manual design and can leave paths uninspected, per-branch VPNs do not provide central inspection, and public IPs do not create a routing policy.\n\nExam tip: Secured Virtual WAN uses routing intent to make inspection the default path.",
    "source": "Design network solutions - Virtual WAN security",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 215,
    "domain": "infrastructure",
    "topic": "Multi-region AKS design",
    "stem": "A company needs an AKS-hosted application to survive a regional failure with a 30-minute RTO. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "One cluster with three node pools in one region"
      },
      {
        "letter": "B",
        "text": "One AKS cluster with nodes in two regions"
      },
      {
        "letter": "C",
        "text": "A single cluster with a backup restored after failure"
      },
      {
        "letter": "D",
        "text": "Independent AKS clusters in two regions, global HTTP routing, GitOps deployment, and a replicated data tier"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "AKS clusters are regional, so regional resilience requires a cluster in each region, a global routing layer to remove the failed region, GitOps or a pipeline to keep configuration consistent, and a data tier that replicates across regions. One cluster cannot span regions, backup restore is slower than a warm standby, and node pools in one region do not survive regional loss.\n\nExam tip: AKS disaster recovery is a fleet design, not a node pool setting.",
    "source": "Design an Azure compute solution - Multi-region AKS",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "compute",
      "continuity"
    ]
  },
  {
    "id": 216,
    "domain": "infrastructure",
    "topic": "App Service multi-region failover",
    "stem": "An App Service app must fail over to a secondary region with minimal downtime. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A single app with a deployment slot in the same region"
      },
      {
        "letter": "B",
        "text": "Apps in two regions behind Front Door, with a shared or replicated data tier and a deployment process that keeps both current"
      },
      {
        "letter": "C",
        "text": "A single app with autoscale"
      },
      {
        "letter": "D",
        "text": "A backup restored into the same region"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Apps deployed in two regions behind Front Door give a warm standby, and Front Door removes the failed region through health probes. The data tier must be reachable from both regions, so it needs replication or a shared global service, and deployments must keep both apps current. A slot and autoscale stay within one region, and a same-region restore does not survive regional loss.\n\nExam tip: App Service is regional; multi-region means two apps plus a global entry point and a data plan.",
    "source": "Design an application architecture - App Service disaster recovery",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "compute",
      "continuity"
    ]
  },
  {
    "id": 217,
    "domain": "infrastructure",
    "topic": "Upgrading an AKS cluster safely",
    "stem": "A production AKS cluster must move to a new Kubernetes version with minimal workload disruption. What should the architect do?",
    "options": [
      {
        "letter": "A",
        "text": "Disable autoscaling before the upgrade"
      },
      {
        "letter": "B",
        "text": "Upgrade all node pools at once during business hours"
      },
      {
        "letter": "C",
        "text": "Delete and recreate the cluster"
      },
      {
        "letter": "D",
        "text": "Upgrade the control plane, then node pools with surge settings and pod disruption budgets, testing in a non-production cluster first"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "AKS upgrades the control plane first, then each node pool; surge settings create extra nodes during the process, and pod disruption budgets protect application availability. Testing in a non-production cluster catches API deprecations. Upgrading everything at once risks outages, recreating the cluster loses workloads, and disabling autoscale does not address version compatibility.\n\nExam tip: Control plane first, node pools one at a time, with disruption budgets and a test run.",
    "source": "Design an Azure compute solution - AKS upgrades",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "compute",
      "continuity"
    ]
  },
  {
    "id": 218,
    "domain": "infrastructure",
    "topic": "Dapr for service-to-service communication",
    "stem": "A Container Apps solution needs service discovery, retries, pub/sub, and state abstraction without adding those libraries to every service. Which capability should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Dapr integration in Container Apps"
      },
      {
        "letter": "B",
        "text": "A single shared database"
      },
      {
        "letter": "C",
        "text": "A VPN gateway"
      },
      {
        "letter": "D",
        "text": "Azure Load Balancer"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Dapr provides building blocks for service invocation, publish and subscribe, state management, and bindings through a sidecar, and Container Apps has built-in Dapr integration. That removes the need to embed the same infrastructure code in every service. A shared database couples services, a load balancer distributes traffic, and a VPN provides connectivity.\n\nExam tip: Dapr is an application runtime pattern, not a network or data service.",
    "source": "Design an application architecture - Dapr",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "compute",
      "architecture"
    ]
  },
  {
    "id": 219,
    "domain": "infrastructure",
    "topic": "Private endpoint for a function app",
    "stem": "A function app must be called only from a private network and must reach a private storage account. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "An inbound private endpoint for the function app, VNet integration for outbound access, and private endpoints for storage"
      },
      {
        "letter": "B",
        "text": "A NAT gateway only"
      },
      {
        "letter": "C",
        "text": "A consumption plan with no networking configuration"
      },
      {
        "letter": "D",
        "text": "A public function app with an API key"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "An inbound private endpoint gives the function app a private address for callers, VNet integration provides outbound access to the virtual network, and private endpoints for storage keep the data path private. An API key does not restrict the network, the consumption plan has limited networking, and NAT only controls outbound addressing.\n\nExam tip: Inbound and outbound private access are configured separately.",
    "source": "Design an Azure compute solution - Functions networking",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "compute",
      "networking"
    ]
  },
  {
    "id": 220,
    "domain": "infrastructure",
    "topic": "Private Link DNS across regions",
    "stem": "A private endpoint exists in Region A and clients in Region B must resolve the service privately. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "An NSG rule allowing DNS"
      },
      {
        "letter": "B",
        "text": "A single public DNS record with a long TTL"
      },
      {
        "letter": "C",
        "text": "A hosts file on each client"
      },
      {
        "letter": "D",
        "text": "A privatelink DNS zone linked to both virtual networks, or a regional zone with conditional forwarding, and network connectivity between the regions"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Private Link DNS uses a privatelink zone, and clients resolve the record only if their virtual network is linked to the zone or can forward to a resolver that is. Clients in another region also need network connectivity to the private endpoint, such as global peering. Public DNS, hosts files, and NSG rules do not provide a managed private resolution path.\n\nExam tip: Private endpoint reachability and private name resolution are two separate designs.",
    "source": "Design network solutions - Private Link DNS",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 221,
    "domain": "infrastructure",
    "topic": "Hierarchical Azure Firewall policies",
    "stem": "A company has a central firewall policy and needs each business unit to add rules without changing the central baseline. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "One policy with every rule in a single collection"
      },
      {
        "letter": "B",
        "text": "An NSG on every subnet only"
      },
      {
        "letter": "C",
        "text": "A separate firewall per business unit with no shared policy"
      },
      {
        "letter": "D",
        "text": "A parent policy with the baseline and child policies per business unit that inherit and extend it"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Azure Firewall Policy supports a hierarchy where a parent policy holds the central baseline and child policies inherit those rules and add business-unit rules. That keeps the baseline consistent while allowing local extensions. A single flat policy becomes unmanageable, separate firewalls lose central control, and NSGs do not provide FQDN or application-level filtering.\n\nExam tip: Central baseline in the parent, local additions in the child, and test inheritance.",
    "source": "Design network solutions - Azure Firewall Manager",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "networking",
      "governance"
    ]
  },
  {
    "id": 222,
    "domain": "infrastructure",
    "topic": "Asymmetric routing through a firewall",
    "stem": "Traffic from a spoke to on-premises goes through the hub firewall, but return traffic arrives directly through the gateway. What is the likely result?",
    "options": [
      {
        "letter": "A",
        "text": "DNS resolves the wrong address"
      },
      {
        "letter": "B",
        "text": "The connection works because TCP is stateful"
      },
      {
        "letter": "C",
        "text": "The firewall drops the return traffic because it did not see the outbound flow, so routing must be symmetric"
      },
      {
        "letter": "D",
        "text": "The gateway automatically redirects the return traffic"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A stateful firewall expects to see both directions of a flow; if the return path bypasses it, the firewall has no session and drops the packets. The routing design must ensure that traffic to and from the source passes through the same inspection point, often with a UDR on the gateway subnet or a return route to the firewall. TCP statefulness does not help when the firewall never saw the first packet.\n\nExam tip: Draw the forward and return path before deploying a firewall; symmetry is mandatory.",
    "source": "Design network solutions - Routing design",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 223,
    "domain": "infrastructure",
    "topic": "Peering with overlapping address spaces",
    "stem": "Two companies need to connect virtual networks that both use 10.0.0.0/16. What should the architect do?",
    "options": [
      {
        "letter": "A",
        "text": "Use a public IP for every VM"
      },
      {
        "letter": "B",
        "text": "Peer the VNets directly; peering supports overlapping ranges"
      },
      {
        "letter": "C",
        "text": "Re-address one network or use a connectivity design with NAT, such as a managed NAT or an NVA, because peering does not support overlap"
      },
      {
        "letter": "D",
        "text": "Add a second NIC to every VM"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "VNet peering requires non-overlapping address spaces, so directly peering two 10.0.0.0/16 networks is not supported. The options are to re-address one side or introduce NAT at a connectivity boundary, such as an NVA or a supported managed NAT solution. Extra NICs and public IPs do not resolve the routing ambiguity.\n\nExam tip: Address planning is cheaper before deployment than NAT after a merger.",
    "source": "Design network solutions - IP addressing",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 224,
    "domain": "infrastructure",
    "topic": "Just-in-time VM access",
    "stem": "Administrators need RDP access to production VMs only when required, with approval and automatic closure. Which control should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Microsoft Defender for Cloud just-in-time VM access with time-bound NSG rules and approval"
      },
      {
        "letter": "B",
        "text": "A permanent NSG allow rule for the administrator's IP"
      },
      {
        "letter": "C",
        "text": "Azure Bastion with a shared account"
      },
      {
        "letter": "D",
        "text": "A public IP on each VM"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Just-in-time VM access opens a time-bound NSG rule for an approved source and closes it after the requested window, with an audit trail and optional approval. That removes standing management exposure. A permanent allow rule is the problem being solved, public IPs increase exposure, and a shared account removes accountability.\n\nExam tip: JIT narrows the window; Bastion removes the public path; they can be combined.",
    "source": "Design security solutions - Just-in-time access",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "compute"
    ]
  },
  {
    "id": 225,
    "domain": "infrastructure",
    "topic": "Arc gateway for constrained outbound connectivity",
    "stem": "On-premises servers onboarded to Azure Arc use a strict proxy and cannot reach all required endpoints directly. Which feature simplifies the outbound design?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Bastion"
      },
      {
        "letter": "B",
        "text": "A public IP on each server"
      },
      {
        "letter": "C",
        "text": "ExpressRoute with no firewall rules"
      },
      {
        "letter": "D",
        "text": "Azure Arc gateway"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Arc gateway provides a single controlled outbound path for Arc-enabled servers, reducing the number of endpoints that must be allowed through a proxy or firewall. That simplifies onboarding in constrained networks. Bastion is for administrative access, public IPs on servers increase exposure, and ExpressRoute without rules does not solve endpoint allowlisting.\n\nExam tip: Arc gateway reduces the endpoint surface; it does not remove the need for outbound 443.",
    "source": "Design migrations - Azure Arc networking",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "hybrid",
      "networking"
    ]
  },
  {
    "id": 226,
    "domain": "infrastructure",
    "topic": "Selecting network components for a landing zone",
    "stem": "A landing zone must provide shared egress inspection, hybrid connectivity, and private name resolution for application spokes. Which three components should be included? Select three.",
    "options": [
      {
        "letter": "A",
        "text": "A VPN or ExpressRoute gateway in the hub"
      },
      {
        "letter": "B",
        "text": "Private DNS zones linked to the spoke networks"
      },
      {
        "letter": "C",
        "text": "A hub virtual network with Azure Firewall"
      },
      {
        "letter": "D",
        "text": "A public IP on every application VM"
      }
    ],
    "answers": [
      "A",
      "B",
      "C"
    ],
    "explanation": "The hub hosts the shared firewall for egress inspection and the gateway for hybrid connectivity, and private DNS zones linked to the spokes provide name resolution for private endpoints and internal services. Public IPs on every VM increase exposure and are not a landing zone requirement.\n\nExam tip: Shared egress, hybrid path, and DNS are the hub services spokes consume.",
    "source": "Design network solutions - Landing zone networking",
    "level": "hard",
    "style": "multi",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 227,
    "domain": "infrastructure",
    "topic": "Selecting hybrid connectivity controls",
    "stem": "A company needs private connectivity to Azure and a resilient backup path. Which two components should be designed? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "A public IP on every on-premises server"
      },
      {
        "letter": "B",
        "text": "An ExpressRoute circuit with private peering"
      },
      {
        "letter": "C",
        "text": "A site-to-site VPN as a secondary path"
      },
      {
        "letter": "D",
        "text": "Azure Bastion as the primary data path"
      }
    ],
    "answers": [
      "B",
      "C"
    ],
    "explanation": "ExpressRoute with private peering provides the private primary path to Azure virtual networks, and a site-to-site VPN provides an encrypted internet backup if the circuit fails. Public IPs on servers and Bastion do not provide private data-path connectivity.\n\nExam tip: Primary private circuit plus a tested backup path is the resilient hybrid pattern.",
    "source": "Design network solutions - Hybrid connectivity",
    "level": "hard",
    "style": "multi",
    "tags": [
      "networking",
      "hybrid"
    ]
  },
  {
    "id": 228,
    "domain": "infrastructure",
    "topic": "Selecting platform services for microservices",
    "stem": "A microservices platform needs container orchestration, a message broker, and centralized secret management. Which three services should be included? Select three.",
    "options": [
      {
        "letter": "A",
        "text": "Azure Service Bus"
      },
      {
        "letter": "B",
        "text": "Azure Key Vault"
      },
      {
        "letter": "C",
        "text": "A single SQL database shared by every service"
      },
      {
        "letter": "D",
        "text": "Azure Kubernetes Service"
      }
    ],
    "answers": [
      "A",
      "B",
      "D"
    ],
    "explanation": "AKS provides container orchestration, Service Bus provides durable messaging between services, and Key Vault centralizes secrets and keys with managed identity access. A single shared SQL database creates coupling and a shared failure domain, which works against the microservices goal.\n\nExam tip: Orchestration, messaging, and secrets are three distinct platform capabilities.",
    "source": "Design an application architecture - Microservices platform",
    "level": "hard",
    "style": "multi",
    "tags": [
      "compute",
      "architecture"
    ]
  },
  {
    "id": 229,
    "domain": "infrastructure",
    "topic": "Hub and spoke versus Virtual WAN",
    "stem": "A company has 12 branches and 20 VNets, with a small network team. It expects moderate growth. Which connectivity model is the better trade-off?",
    "options": [
      {
        "letter": "A",
        "text": "Virtual WAN for managed hubs and branch connectivity, accepting the service's structure and cost"
      },
      {
        "letter": "B",
        "text": "A full mesh between every VNet and branch"
      },
      {
        "letter": "C",
        "text": "A manually managed hub and spoke with custom peering and route tables"
      },
      {
        "letter": "D",
        "text": "One shared VNet for everything"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Virtual WAN is a managed hub service that handles branch VPN, ExpressRoute, and inter-hub routing with less custom configuration, which suits a small team and moderate growth. A manual hub and spoke gives more control but requires ongoing route and peering management. Full mesh does not scale, and one shared VNet removes isolation.\n\nExam tip: Choose managed connectivity when operational effort matters more than granular control.",
    "source": "Design network solutions - Connectivity model",
    "level": "hard",
    "style": "tradeoff",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 230,
    "domain": "infrastructure",
    "topic": "Virtual machines versus containers",
    "stem": "A legacy application requires a specific kernel driver and full OS control. A new stateless API could run in containers. How should the architect decide?",
    "options": [
      {
        "letter": "A",
        "text": "Put both workloads in containers"
      },
      {
        "letter": "B",
        "text": "Put both workloads on a single VM"
      },
      {
        "letter": "C",
        "text": "Keep the legacy application on VMs and run the stateless API on a container platform"
      },
      {
        "letter": "D",
        "text": "Use serverless functions for the legacy application"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A workload that needs kernel-level control and custom drivers fits a VM, while a stateless API benefits from container density, fast scaling, and immutable images. Matching each workload to its requirement avoids forcing the legacy app into an unsupported model. A single VM couples the workloads, and serverless functions cannot host a kernel driver.\n\nExam tip: Containers optimise for portability and density; VMs optimise for full control.",
    "source": "Design an Azure compute solution - Compute selection",
    "level": "hard",
    "style": "tradeoff",
    "tags": [
      "compute",
      "architecture"
    ]
  },
  {
    "id": 231,
    "domain": "infrastructure",
    "topic": "Private endpoint versus service endpoint",
    "stem": "A security team wants PaaS traffic to stay on the Azure backbone without giving the service a private IP, and it still needs the public endpoint for a partner. Which option fits?",
    "options": [
      {
        "letter": "A",
        "text": "A private endpoint with public access disabled"
      },
      {
        "letter": "B",
        "text": "A public IP on the client"
      },
      {
        "letter": "C",
        "text": "A service endpoint with the storage firewall restricted to the workload subnet"
      },
      {
        "letter": "D",
        "text": "An NSG deny rule"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A service endpoint routes traffic to the PaaS service over the Azure backbone and lets the firewall allow the subnet while the public endpoint remains available for the partner. A private endpoint with public access disabled would remove the partner path unless a separate design is added. Public IPs and an NSG deny rule do not provide the controlled backbone route.\n\nExam tip: Service endpoint keeps the public endpoint; private endpoint replaces it for the selected clients.",
    "source": "Design network solutions - Service endpoints",
    "level": "hard",
    "style": "tradeoff",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 232,
    "domain": "infrastructure",
    "topic": "Front Door versus Traffic Manager for HTTP",
    "stem": "A global HTTP application needs WAF, edge caching, and fast regional failover. A DNS-only global router is also under consideration. Which statement is correct?",
    "options": [
      {
        "letter": "A",
        "text": "Front Door works only for non-HTTP protocols"
      },
      {
        "letter": "B",
        "text": "Front Door provides HTTP-aware routing, WAF, caching, and faster failover; Traffic Manager only returns DNS answers"
      },
      {
        "letter": "C",
        "text": "Traffic Manager provides WAF and caching, so it is sufficient"
      },
      {
        "letter": "D",
        "text": "Both services are identical in capability"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Front Door terminates HTTP at the edge, applies WAF, caches content, and probes origins at the application layer, so failover does not depend on DNS propagation. Traffic Manager is a DNS-based router with no data-plane inspection or caching, and its failover speed is influenced by DNS TTL. The two are not equivalent for an HTTP workload.\n\nExam tip: If the requirement mentions WAF or caching, a DNS-only router is the wrong layer.",
    "source": "Design network solutions - Traffic distribution",
    "level": "hard",
    "style": "tradeoff",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 233,
    "domain": "infrastructure",
    "topic": "Landing zone network architecture",
    "stem": "A regulated enterprise needs a network design for 40 application subscriptions, shared firewalls, hybrid connectivity, and strict isolation between production and non-production. Which architecture should be designed?",
    "options": [
      {
        "letter": "A",
        "text": "A single VNet shared by all subscriptions"
      },
      {
        "letter": "B",
        "text": "Public IPs on every workload with NSGs"
      },
      {
        "letter": "C",
        "text": "A hub for shared connectivity and inspection, peered spokes per environment, and separate production and non-production routing domains"
      },
      {
        "letter": "D",
        "text": "A full mesh between every subscription"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A hub provides shared firewalls, gateways, and DNS, while environment-specific spokes peer to the hub. Separate production and non-production routing domains keep traffic and policy boundaries clear. A single shared VNet removes isolation, a full mesh does not scale and bypasses central inspection, and public IPs with NSGs increase exposure.\n\nExam tip: Separate environments at the routing and policy layer, not only by resource group.",
    "source": "Design network solutions - Landing zone networking",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 234,
    "domain": "infrastructure",
    "topic": "Global application architecture",
    "stem": "A global SaaS application needs low-latency HTTP entry, regional isolation, private data access, and automatic failover. Which architecture should be designed?",
    "options": [
      {
        "letter": "A",
        "text": "Front Door with WAF and caching, regional App Service or AKS clusters, private endpoints for data, and a replicated data tier"
      },
      {
        "letter": "B",
        "text": "One large VM with a public IP in each region"
      },
      {
        "letter": "C",
        "text": "A single region with one App Service plan and a public database"
      },
      {
        "letter": "D",
        "text": "A VPN gateway between users and the application"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Front Door provides global HTTP entry, WAF, caching, and health-based failover; regional compute isolates failures; private endpoints keep the data path private; and a replicated data tier supports recovery. A single region has no regional failover, a VPN is not a web entry design, and one public VM per region lacks the edge, security, and data architecture.\n\nExam tip: Compose the edge, regional compute, private data, and replication layers explicitly.",
    "source": "Design an application architecture - Global application",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 235,
    "domain": "security",
    "topic": "Central secret storage for an application",
    "stem": "An application must read a database password at runtime without storing it in source code or a configuration file. Which service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A comment in the source repository"
      },
      {
        "letter": "B",
        "text": "Azure Key Vault with a managed identity"
      },
      {
        "letter": "C",
        "text": "An encrypted file on the application server"
      },
      {
        "letter": "D",
        "text": "A variable in the deployment pipeline"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Key Vault stores secrets with access control and audit, and a managed identity lets the application retrieve the secret at runtime without a stored credential. Pipeline variables and local encrypted files still distribute the secret, and source comments expose it outright.\n\nExam tip: Secret storage is Key Vault; secret access is a managed identity.",
    "source": "Design security solutions - Key Vault",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 236,
    "domain": "security",
    "topic": "System-assigned managed identity lifecycle",
    "stem": "An App Service app needs to access a storage account. The identity must be deleted automatically when the app is deleted. Which identity type should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A service principal with a client secret"
      },
      {
        "letter": "B",
        "text": "A system-assigned managed identity"
      },
      {
        "letter": "C",
        "text": "A shared storage account key"
      },
      {
        "letter": "D",
        "text": "A user-assigned managed identity"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A system-assigned managed identity is created with the resource and shares its lifecycle, so deleting the app removes the identity. A user-assigned identity has an independent lifecycle, a service principal secret must be managed and rotated, and a shared key is not an identity.\n\nExam tip: System-assigned follows the resource; user-assigned survives the resource and can be shared.",
    "source": "Design security solutions - Managed identities",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 237,
    "domain": "security",
    "topic": "Service principal for a multi-resource workload",
    "stem": "A workload running outside Azure must authenticate to Azure Resource Manager and the identity must be shared by several hosts. Which identity model should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A system-assigned managed identity on one host"
      },
      {
        "letter": "B",
        "text": "A service principal or app registration with federated credentials"
      },
      {
        "letter": "C",
        "text": "A user account with the Owner role"
      },
      {
        "letter": "D",
        "text": "A storage account key"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A service principal represents an application identity in Entra ID and can be granted scoped RBAC, with a certificate or federated credential instead of a stored secret. It can be used by multiple hosts outside Azure. A system-assigned identity is tied to an Azure resource, and a storage key or a user Owner account grants excessive or non-auditable access.\n\nExam tip: Outside Azure, use a service principal or workload identity federation, not a user account.",
    "source": "Design security solutions - Service principals",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 238,
    "domain": "security",
    "topic": "Network security group for subnet isolation",
    "stem": "A database subnet must accept traffic only from the application subnet on port 1433. Which control should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A public IP on the database"
      },
      {
        "letter": "B",
        "text": "A resource lock"
      },
      {
        "letter": "C",
        "text": "An NSG rule allowing the application subnet on 1433 and denying other inbound traffic"
      },
      {
        "letter": "D",
        "text": "Azure Bastion"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "An NSG rule can allow the application subnet source on TCP 1433 and rely on a lower-priority deny or the default deny for other inbound traffic. That enforces subnet-level isolation. A public IP increases exposure, Bastion is for administrative access, and a lock prevents changes rather than filtering traffic.\n\nExam tip: NSGs filter by source, destination, port, and protocol; use service tags and application security groups for clarity.",
    "source": "Design security solutions - Network security groups",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security",
      "networking"
    ]
  },
  {
    "id": 239,
    "domain": "security",
    "topic": "Secure score for cloud posture",
    "stem": "A security team wants a single measure of its Azure security posture with prioritised recommendations. Which capability should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Microsoft Defender for Cloud secure score"
      },
      {
        "letter": "B",
        "text": "Azure Monitor metrics"
      },
      {
        "letter": "C",
        "text": "Azure Cost Management"
      },
      {
        "letter": "D",
        "text": "Network Watcher"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Defender for Cloud secure score aggregates security recommendations into a measurable score and ranks improvements by potential impact, so the team can see which fixes raise posture most. Cost Management reports spend, Network Watcher covers network diagnostics, and Azure Monitor metrics describe performance and health rather than security posture.\n\nExam tip: Secure score is a prioritisation tool, not a compliance certificate.",
    "source": "Design security solutions - Defender for Cloud",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security",
      "monitoring"
    ]
  },
  {
    "id": 240,
    "domain": "security",
    "topic": "Key Vault authorization model",
    "stem": "A company wants to manage Key Vault access with the same RBAC model used for other Azure resources and avoid per-vault access policies. Which configuration should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Vault access policies with individual permissions"
      },
      {
        "letter": "B",
        "text": "Shared keys for every application"
      },
      {
        "letter": "C",
        "text": "A public endpoint with an IP allow list"
      },
      {
        "letter": "D",
        "text": "Azure RBAC for Key Vault data plane, with least-privilege role assignments"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Azure RBAC for Key Vault lets secrets, keys, and certificates be governed through role assignments at management group, subscription, vault, or individual object scope, consistent with the rest of Azure. Access policies are vault-specific and do not integrate with the broader RBAC model. Shared keys and an IP allow list do not provide least-privilege identity control.\n\nExam tip: Choose one authorization model per vault and apply it consistently.",
    "source": "Design security solutions - Key Vault authorization",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 241,
    "domain": "security",
    "topic": "Managed HSM for FIPS 140-2 Level 3",
    "stem": "A regulator requires single-tenant hardware security modules validated to FIPS 140-2 Level 3 for key storage. Which service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Key Vault standard tier"
      },
      {
        "letter": "B",
        "text": "Azure Key Vault Premium with HSM-protected keys"
      },
      {
        "letter": "C",
        "text": "A software key in an app configuration store"
      },
      {
        "letter": "D",
        "text": "Azure Managed HSM"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Azure Managed HSM is a single-tenant, fully managed HSM service with FIPS 140-2 Level 3 validated hardware and customer-controlled key custody. Key Vault Premium offers HSM-protected keys but is a multi-tenant service, and Key Vault standard uses software-protected keys. An app configuration value is not a key store.\n\nExam tip: Single-tenant HSM plus Level 3 points to Managed HSM; Premium Key Vault is the shared-service option.",
    "source": "Design security solutions - Managed HSM",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 242,
    "domain": "security",
    "topic": "Secret rotation without redeploying",
    "stem": "A database password must rotate every 90 days without redeploying the application. What should the architect design?",
    "options": [
      {
        "letter": "A",
        "text": "A hard-coded password changed in source control"
      },
      {
        "letter": "B",
        "text": "A new secret version in Key Vault, with the application reading the latest version by name"
      },
      {
        "letter": "C",
        "text": "A storage account key in an environment variable"
      },
      {
        "letter": "D",
        "text": "A manual email to the operations team"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Key Vault stores multiple versions of a secret under the same name, and an application that resolves the secret by name without pinning a version receives the latest enabled version. That allows rotation without redeployment. Source changes require a release, environment variables distribute the secret, and email is not a rotation mechanism.\n\nExam tip: Reference the secret by name and let versioning handle rotation; pin only when a change must be controlled.",
    "source": "Design security solutions - Secret rotation",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 243,
    "domain": "security",
    "topic": "Certificate lifecycle for a public web app",
    "stem": "A public web app uses a TLS certificate that must renew automatically and be stored with access control. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A certificate in Key Vault with an integrated renewal process and a managed certificate where supported"
      },
      {
        "letter": "B",
        "text": "A self-signed certificate copied to each server"
      },
      {
        "letter": "C",
        "text": "HTTP only to avoid certificate management"
      },
      {
        "letter": "D",
        "text": "A certificate file in the source repository"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Key Vault stores certificates with access control and audit, and App Service or Application Gateway can use the vault certificate or a managed certificate with automatic renewal. A self-signed certificate is not trusted publicly, a repository file exposes the private key, and HTTP removes transport security.\n\nExam tip: Automate issuance and renewal, and keep the private key in a vault rather than a repository.",
    "source": "Design security solutions - Certificate management",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "networking"
    ]
  },
  {
    "id": 244,
    "domain": "security",
    "topic": "Privileged Identity Management for administrators",
    "stem": "A company wants administrators to activate privileged roles only when needed, with approval, MFA, and a time limit. Which capability should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Conditional Access with no role control"
      },
      {
        "letter": "B",
        "text": "Microsoft Entra Privileged Identity Management eligible assignments"
      },
      {
        "letter": "C",
        "text": "Permanent role assignments at the subscription"
      },
      {
        "letter": "D",
        "text": "Shared administrator accounts"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "PIM makes a role eligible rather than permanently active, and activation can require approval, MFA, justification, and a time-bound window. That reduces standing privilege. Permanent assignments, shared accounts, and Conditional Access alone do not provide activation workflow and time limits.\n\nExam tip: Standing access is the exception; eligible, approved, time-bound activation is the design.",
    "source": "Design security solutions - Privileged Identity Management",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 245,
    "domain": "security",
    "topic": "Conditional Access for risky sign-ins",
    "stem": "A company wants high-risk sign-ins to require a password change while medium-risk sign-ins require MFA. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Per-user MFA with no risk signal"
      },
      {
        "letter": "B",
        "text": "Risk-based Conditional Access policies using Microsoft Entra Identity Protection risk levels"
      },
      {
        "letter": "C",
        "text": "An NSG rule on the application"
      },
      {
        "letter": "D",
        "text": "A single policy requiring MFA for all users"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Identity Protection supplies sign-in and user risk levels, and Conditional Access can apply different grant controls by risk, such as MFA for medium risk and a secure password change for high risk. A single MFA policy does not differentiate risk, per-user MFA ignores the signal, and an NSG cannot evaluate identity risk.\n\nExam tip: Risk level is the condition; the grant control is the response.",
    "source": "Design security solutions - Identity Protection",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 246,
    "domain": "security",
    "topic": "Defender for Servers coverage",
    "stem": "A company must add threat detection and vulnerability assessment to Azure and on-premises servers. Which plan should be enabled?",
    "options": [
      {
        "letter": "A",
        "text": "Microsoft Defender for Servers"
      },
      {
        "letter": "B",
        "text": "Microsoft Defender for Storage"
      },
      {
        "letter": "C",
        "text": "Microsoft Defender for DNS"
      },
      {
        "letter": "D",
        "text": "Microsoft Defender for App Service"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Defender for Servers provides threat detection, vulnerability assessment, and file integrity monitoring for Azure VMs, Arc-enabled servers, and supported multicloud servers. Storage, DNS, and App Service plans protect those specific resource types rather than server operating systems.\n\nExam tip: Match the Defender plan to the resource type, and confirm agent and Arc coverage.",
    "source": "Design security solutions - Defender for Cloud",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "monitoring"
    ]
  },
  {
    "id": 247,
    "domain": "security",
    "topic": "SIEM and SOAR with Microsoft Sentinel",
    "stem": "A security operations centre needs to correlate logs from Azure, Microsoft 365, and on-premises firewalls, then automate a response. Which service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Network Watcher"
      },
      {
        "letter": "B",
        "text": "Microsoft Sentinel with data connectors, analytics rules, and automation rules or playbooks"
      },
      {
        "letter": "C",
        "text": "Azure Monitor alerts only"
      },
      {
        "letter": "D",
        "text": "Defender for Cloud secure score"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Sentinel is the cloud-native SIEM and SOAR service: data connectors ingest sources, analytics rules detect threats, and automation rules or Logic Apps playbooks run the response. Azure Monitor alerts cover telemetry but not the full SIEM correlation and SOAR workflow, Network Watcher is network diagnostics, and secure score is posture reporting.\n\nExam tip: Sentinel is the security operations platform; Defender plans feed it with workload signals.",
    "source": "Design security solutions - Microsoft Sentinel",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "monitoring"
    ]
  },
  {
    "id": 248,
    "domain": "security",
    "topic": "Azure Firewall versus network security groups",
    "stem": "A company needs central FQDN filtering, threat intelligence, and logging for outbound traffic from many subnets. Which control should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Firewall in the hub with application rules and diagnostic logging"
      },
      {
        "letter": "B",
        "text": "Azure Bastion"
      },
      {
        "letter": "C",
        "text": "An NSG on every subnet"
      },
      {
        "letter": "D",
        "text": "A route table only"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Azure Firewall provides central stateful inspection, FQDN-based application rules, threat intelligence, and logging for traffic routed through it. NSGs filter by IP, port, and protocol but not by FQDN, a route table only directs traffic, and Bastion is for administrative access.\n\nExam tip: NSGs are distributed access control; Azure Firewall is central inspection and egress policy.",
    "source": "Design security solutions - Azure Firewall",
    "level": "medium",
    "style": "tradeoff",
    "tags": [
      "security",
      "networking"
    ]
  },
  {
    "id": 249,
    "domain": "security",
    "topic": "WAF for a public API",
    "stem": "A public API must be protected from injection attacks and abusive bots while allowing legitimate automated clients. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A private endpoint only"
      },
      {
        "letter": "B",
        "text": "Azure DDoS Protection only"
      },
      {
        "letter": "C",
        "text": "A WAF policy with managed rules, bot protection, and tuned exclusions"
      },
      {
        "letter": "D",
        "text": "An NSG allowing only port 443"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A WAF inspects HTTP requests against managed rule sets for injection and other attacks, and bot protection rules can challenge abusive clients while exclusions keep legitimate automated traffic working. An NSG only filters ports and addresses, a private endpoint removes public access rather than protecting it, and DDoS protection addresses volumetric attacks.\n\nExam tip: WAF rules need tuning; start in detection and review false positives before enforcing.",
    "source": "Design security solutions - Web application firewall",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "networking"
    ]
  },
  {
    "id": 250,
    "domain": "security",
    "topic": "DDoS protection tier selection",
    "stem": "A company has public IPs in multiple subscriptions and needs DDoS mitigation with rapid-response support and cost protection. Which option should be used?",
    "options": [
      {
        "letter": "A",
        "text": "An NSG deny rule"
      },
      {
        "letter": "B",
        "text": "Azure DDoS IP Protection per public IP"
      },
      {
        "letter": "C",
        "text": "Azure DDoS Network Protection at the virtual network level"
      },
      {
        "letter": "D",
        "text": "Azure Firewall only"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "DDoS Network Protection covers public IP resources in protected virtual networks and includes rapid-response support and cost protection. DDoS IP Protection is a per-IP tier with a narrower feature set. An NSG cannot absorb a volumetric attack, and Azure Firewall is not a DDoS mitigation service.\n\nExam tip: Network Protection for a broad estate; IP Protection for individual public IPs with a smaller budget.",
    "source": "Design security solutions - DDoS protection",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "networking"
    ]
  },
  {
    "id": 251,
    "domain": "security",
    "topic": "Enforcing TLS 1.2 or later",
    "stem": "A storage account must reject TLS 1.0 and 1.1 clients. What should the architect configure?",
    "options": [
      {
        "letter": "A",
        "text": "The minimum TLS version on the storage account set to 1.2"
      },
      {
        "letter": "B",
        "text": "Blob versioning"
      },
      {
        "letter": "C",
        "text": "A SAS token with a short expiry"
      },
      {
        "letter": "D",
        "text": "A private endpoint"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "The storage account minimum TLS version setting rejects connections that use an older protocol, so clients must negotiate TLS 1.2 or later. A SAS token controls authorization and lifetime, a private endpoint controls the network path, and versioning protects object history.\n\nExam tip: Protocol floor is a service setting; cipher suites and client support must also be tested.",
    "source": "Design security solutions - Encryption in transit",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 252,
    "domain": "security",
    "topic": "Customer-managed keys for storage encryption",
    "stem": "A company must control the lifecycle of the key that encrypts its storage account, including rotation and revocation. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A shared account key stored in a spreadsheet"
      },
      {
        "letter": "B",
        "text": "Microsoft-managed keys only"
      },
      {
        "letter": "C",
        "text": "Customer-managed keys in Key Vault or Managed HSM, referenced by the storage account"
      },
      {
        "letter": "D",
        "text": "HTTPS only"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Customer-managed keys let the organisation own the key material in Key Vault or Managed HSM and control rotation and access; revoking access can make the data unreadable. Microsoft-managed keys do not give the customer that control. A shared account key is an authorization secret, and HTTPS protects data in transit rather than at rest.\n\nExam tip: Customer-managed keys are a key-custody design, not just an encryption checkbox.",
    "source": "Design security solutions - Encryption at rest",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 253,
    "domain": "security",
    "topic": "Private endpoint as a security boundary",
    "stem": "A PaaS service currently allows access from all Azure services. The security team wants the data path limited to one virtual network. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A service endpoint with the firewall open to all Azure services"
      },
      {
        "letter": "B",
        "text": "A longer SAS token"
      },
      {
        "letter": "C",
        "text": "A private endpoint, public network access disabled, and private DNS"
      },
      {
        "letter": "D",
        "text": "An NSG on the client subnet only"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A private endpoint gives the service a private IP in the selected subnet, disabling public network access removes the public data path, and private DNS keeps clients on the private route. A service endpoint with an open firewall still permits other Azure services, a SAS token does not restrict the network, and a client-side NSG does not control the service endpoint.\n\nExam tip: Network isolation for PaaS requires both the private path and the public path removal.",
    "source": "Design security solutions - Private Link",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "networking"
    ]
  },
  {
    "id": 254,
    "domain": "security",
    "topic": "User risk remediation policy",
    "stem": "A company wants users flagged as high risk to be forced through a secure password reset before they can access any app. Which policy should be configured?",
    "options": [
      {
        "letter": "A",
        "text": "A user risk policy in Identity Protection requiring a password change"
      },
      {
        "letter": "B",
        "text": "An access review of all groups"
      },
      {
        "letter": "C",
        "text": "A sign-in risk policy that blocks all sign-ins"
      },
      {
        "letter": "D",
        "text": "A Conditional Access policy for all users requiring MFA"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A user risk policy evaluates the user risk level and can require a secure password change for high-risk users, remediating the risk before access continues. A blanket MFA policy does not address user risk, an access review recertifies entitlements, and blocking all sign-ins is not remediation.\n\nExam tip: User risk maps to password reset; sign-in risk maps to MFA or block.",
    "source": "Design security solutions - Identity Protection",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 255,
    "domain": "security",
    "topic": "PIM for groups and access reviews",
    "stem": "A company uses PIM for roles but still has permanent membership in privileged groups. What should the architect recommend?",
    "options": [
      {
        "letter": "A",
        "text": "Make group membership eligible in PIM and require approval, MFA, and periodic access reviews"
      },
      {
        "letter": "B",
        "text": "Remove all groups and assign roles directly to users"
      },
      {
        "letter": "C",
        "text": "Keep permanent membership but add a distribution list"
      },
      {
        "letter": "D",
        "text": "Disable PIM for groups to simplify administration"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "PIM for groups makes membership eligible rather than permanent, with activation controls and access reviews that recertify who still needs the group. That closes the standing-privilege gap. Direct role assignments multiply administration, a distribution list does not control access, and disabling PIM restores the problem.\n\nExam tip: Privileged groups are privilege; govern membership with the same rigour as roles.",
    "source": "Design security solutions - Privileged access",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 256,
    "domain": "security",
    "topic": "Security baseline with Azure Policy",
    "stem": "A company must continuously assess resources against a regulatory standard and export evidence. Which combination should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A resource lock on each subscription"
      },
      {
        "letter": "B",
        "text": "A regulatory compliance initiative in Defender for Cloud backed by Azure Policy assignments, with continuous export"
      },
      {
        "letter": "C",
        "text": "A one-time manual assessment with screenshots"
      },
      {
        "letter": "D",
        "text": "Azure Cost Management exports"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Defender for Cloud regulatory compliance maps controls to Azure Policy assessments, continuously evaluates resources, and can export evidence to a Log Analytics workspace or storage account. A one-time manual assessment ages immediately, resource locks do not assess configuration, and cost exports do not provide security evidence.\n\nExam tip: Compliance evidence should be generated continuously, not assembled before an audit.",
    "source": "Design security solutions - Regulatory compliance",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "governance"
    ]
  },
  {
    "id": 257,
    "domain": "security",
    "topic": "Defender for Cloud recommendations workflow",
    "stem": "A team receives hundreds of Defender for Cloud recommendations and does not know where to start. What should the architect recommend?",
    "options": [
      {
        "letter": "A",
        "text": "Disable the recommendations to reduce noise"
      },
      {
        "letter": "B",
        "text": "Fix every recommendation in alphabetical order"
      },
      {
        "letter": "C",
        "text": "Ignore all recommendations below high severity"
      },
      {
        "letter": "D",
        "text": "Prioritise by secure score impact, attack path analysis, and business criticality, then assign owners"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Secure score impact shows which fixes raise posture most, attack path analysis highlights exploitable combinations, and business criticality tells the team where exposure matters. Assigning owners turns the list into work. Alphabetical order ignores risk, ignoring lower severities can miss prerequisites, and disabling recommendations removes visibility.\n\nExam tip: Triage by exploitability and impact, not by the length of the list.",
    "source": "Design security solutions - Defender for Cloud",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "monitoring"
    ]
  },
  {
    "id": 258,
    "domain": "security",
    "topic": "Secure application path from a diagram",
    "stem": "Review the secure application diagram. The app must reach a database with no public endpoint, and the web front end must be protected from injection attacks. Which two components are required?",
    "options": [
      {
        "letter": "A",
        "text": "A WAF at the edge and a private endpoint for the database"
      },
      {
        "letter": "B",
        "text": "A VPN gateway and a storage account key"
      },
      {
        "letter": "C",
        "text": "A public IP on the database and an NSG"
      },
      {
        "letter": "D",
        "text": "Azure Bastion and a resource lock"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A WAF inspects HTTP requests for injection and other application attacks, and a private endpoint gives the database a private IP with public access disabled. A public IP on the database increases exposure, a VPN does not protect HTTP payloads, and Bastion and a lock do not secure the data path.\n\nExam tip: Pair an application-layer control at the edge with a private data path.",
    "source": "Design security solutions - Secure application architecture",
    "diagram": "secure-app",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "security",
      "networking"
    ]
  },
  {
    "id": 259,
    "domain": "security",
    "topic": "Zero Trust policy enforcement from a diagram",
    "stem": "Review the Zero Trust diagram. A user signs in from an unmanaged device. Which control should block access to a sensitive application while allowing access from a compliant device?",
    "options": [
      {
        "letter": "A",
        "text": "A resource lock on the application"
      },
      {
        "letter": "B",
        "text": "An NSG on the application subnet"
      },
      {
        "letter": "C",
        "text": "Conditional Access requiring a compliant or hybrid-joined device for that application"
      },
      {
        "letter": "D",
        "text": "Azure Policy on the resource group"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Conditional Access evaluates device state at sign-in and can grant access only when the device is compliant or hybrid joined, blocking the unmanaged device for that application. An NSG cannot see device compliance, a lock prevents changes, and Azure Policy shapes resource configuration.\n\nExam tip: Zero Trust device trust is enforced at the identity layer before the app is reached.",
    "source": "Design security solutions - Zero Trust",
    "diagram": "zero-trust",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 260,
    "domain": "security",
    "topic": "Private connectivity for a data service from a diagram",
    "stem": "Review the private connectivity diagram. The application resolves the database name to a public IP even though a private endpoint exists. What is the most likely missing component?",
    "options": [
      {
        "letter": "A",
        "text": "A public IP on the application"
      },
      {
        "letter": "B",
        "text": "A private DNS zone linked to the application virtual network"
      },
      {
        "letter": "C",
        "text": "A route table"
      },
      {
        "letter": "D",
        "text": "A larger subnet"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "The private endpoint creates a private IP, but clients use the name in the connection string, so the name must resolve through a privatelink DNS zone linked to their virtual network. Without that link, public DNS returns the public address. A route table does not change name resolution, subnet size is unrelated, and a public IP on the app does not fix DNS.\n\nExam tip: The private endpoint is the destination; private DNS is the map.",
    "source": "Design security solutions - Private connectivity",
    "diagram": "private-connectivity",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "security",
      "networking"
    ]
  },
  {
    "id": 261,
    "domain": "security",
    "topic": "End-to-end encryption from a diagram",
    "stem": "Review the secure application diagram. Data must be encrypted in transit between every tier and at rest in the database, with customer-controlled keys. Which combination should be designed?",
    "options": [
      {
        "letter": "A",
        "text": "A WAF only"
      },
      {
        "letter": "B",
        "text": "A VPN for users and no database encryption"
      },
      {
        "letter": "C",
        "text": "TLS between every hop, private endpoints for the data tier, and customer-managed keys in Key Vault for the database"
      },
      {
        "letter": "D",
        "text": "HTTPS only on the public edge and platform-managed keys"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "TLS on each connection protects data in transit, private endpoints keep the database path off the public network, and customer-managed keys in Key Vault give the organisation control of the encryption key at rest. HTTPS at the edge alone leaves internal hops unprotected, a VPN does not encrypt data at rest, and a WAF is not an encryption control.\n\nExam tip: Trace every hop for transit encryption and every store for at-rest encryption.",
    "source": "Design security solutions - Encryption architecture",
    "diagram": "secure-app",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 262,
    "domain": "security",
    "topic": "Selecting identity controls for administrators",
    "stem": "A company must reduce standing administrative privilege and detect risky sign-ins. Which two controls should be implemented? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "A shared administrator password in a vault"
      },
      {
        "letter": "B",
        "text": "Identity Protection risk policies integrated with Conditional Access"
      },
      {
        "letter": "C",
        "text": "Permanent Global Administrator for the operations team"
      },
      {
        "letter": "D",
        "text": "PIM eligible role assignments with approval and time limits"
      }
    ],
    "answers": [
      "B",
      "D"
    ],
    "explanation": "PIM removes standing privilege by making roles eligible and time-bound, and Identity Protection risk policies feed Conditional Access so risky sign-ins are challenged or blocked. Permanent Global Administrator and a shared password increase standing risk and remove accountability.\n\nExam tip: Reduce standing access and add risk detection; the two controls complement each other.",
    "source": "Design security solutions - Privileged access",
    "level": "medium",
    "style": "multi",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 263,
    "domain": "security",
    "topic": "Selecting key protection controls",
    "stem": "A company needs centralized secret management and hardware-backed key protection for a regulated workload. Which two services should be used? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "An app configuration file for connection strings"
      },
      {
        "letter": "B",
        "text": "Azure Managed HSM for the regulated key material"
      },
      {
        "letter": "C",
        "text": "A storage account key for all applications"
      },
      {
        "letter": "D",
        "text": "Azure Key Vault for secrets and certificates"
      }
    ],
    "answers": [
      "B",
      "D"
    ],
    "explanation": "Key Vault centralizes secrets and certificates with access control and audit, and Managed HSM provides single-tenant, FIPS 140-2 Level 3 hardware protection for the keys that require it. Shared storage keys and configuration files distribute secrets without the required custody.\n\nExam tip: Use Key Vault for operational secrets and Managed HSM for keys with a hardware custody requirement.",
    "source": "Design security solutions - Key management",
    "level": "medium",
    "style": "multi",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 264,
    "domain": "security",
    "topic": "Selecting network security layers",
    "stem": "A public web application needs protection from volumetric attacks and application-layer attacks. Which three controls should be included? Select three.",
    "options": [
      {
        "letter": "A",
        "text": "A public IP on the database"
      },
      {
        "letter": "B",
        "text": "Azure DDoS Protection"
      },
      {
        "letter": "C",
        "text": "An NSG allowing only required ports"
      },
      {
        "letter": "D",
        "text": "A WAF policy on the entry point"
      }
    ],
    "answers": [
      "B",
      "C",
      "D"
    ],
    "explanation": "DDoS Protection mitigates volumetric floods, the WAF inspects HTTP for application attacks, and the NSG reduces the exposed port surface. A public IP on the database increases exposure and works against the design.\n\nExam tip: Layer volumetric, application, and network controls; no single service covers all three.",
    "source": "Design security solutions - Defence in depth",
    "level": "hard",
    "style": "multi",
    "tags": [
      "security",
      "networking"
    ]
  },
  {
    "id": 265,
    "domain": "security",
    "topic": "Selecting controls for a regulated data store",
    "stem": "A database must be private, encrypted with customer-managed keys, and audited for access. Which three controls should be designed? Select three.",
    "options": [
      {
        "letter": "A",
        "text": "Customer-managed keys in Key Vault or Managed HSM"
      },
      {
        "letter": "B",
        "text": "A public IP with an IP allow list"
      },
      {
        "letter": "C",
        "text": "A private endpoint with public access disabled"
      },
      {
        "letter": "D",
        "text": "Diagnostic logging to a central workspace with alerts"
      }
    ],
    "answers": [
      "A",
      "C",
      "D"
    ],
    "explanation": "A private endpoint removes the public data path, customer-managed keys give the organisation key custody, and diagnostic logging with alerts provides audit and detection. A public IP with an allow list keeps public exposure and is weaker than a private endpoint.\n\nExam tip: Private path, key custody, and audit evidence are separate design decisions.",
    "source": "Design security solutions - Data protection",
    "level": "hard",
    "style": "multi",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 266,
    "domain": "security",
    "topic": "Key Vault network isolation design",
    "stem": "A company must ensure that only a specific virtual network can read secrets from Key Vault, while platform automation can still manage the vault. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A private endpoint for data-plane access, public network access disabled, and a separate management path for the control plane"
      },
      {
        "letter": "B",
        "text": "A shared access policy for every application"
      },
      {
        "letter": "C",
        "text": "An IP allow list containing every Azure region"
      },
      {
        "letter": "D",
        "text": "A public endpoint with no restrictions and RBAC only"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A private endpoint gives the vault a private data-plane address, and disabling public network access removes the public data path. Control-plane operations such as managing the vault can use the Azure management plane with RBAC, and automation that needs data-plane access must run inside the connected network. An open endpoint, broad access policy, or region-wide IP list defeats the isolation.\n\nExam tip: Separate the data plane from the control plane when designing vault isolation.",
    "source": "Design security solutions - Key Vault networking",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "security",
      "architecture"
    ]
  },
  {
    "id": 267,
    "domain": "security",
    "topic": "Federated credentials for CI/CD",
    "stem": "A GitHub Actions pipeline must deploy to Azure without storing a client secret. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A storage account key in the repository"
      },
      {
        "letter": "B",
        "text": "A service principal secret stored in GitHub secrets"
      },
      {
        "letter": "C",
        "text": "A user account password in the pipeline"
      },
      {
        "letter": "D",
        "text": "Workload identity federation between the app registration and the GitHub OIDC provider"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Workload identity federation trusts the GitHub OIDC token and exchanges it for an Entra token, so the pipeline needs no stored secret. The app registration is granted only the deployment scope it needs. A client secret, user password, or storage key reintroduces a long-lived credential.\n\nExam tip: Replace pipeline secrets with federated identity and scoped RBAC.",
    "source": "Design security solutions - Workload identity federation",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 268,
    "domain": "security",
    "topic": "Secretless access to Azure SQL",
    "stem": "An application on an Azure VM must connect to Azure SQL without a SQL password. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A shared SQL administrator account"
      },
      {
        "letter": "B",
        "text": "A managed identity for the VM, with the identity created as a contained database user and granted the required role"
      },
      {
        "letter": "C",
        "text": "A SQL login with a password in the connection string"
      },
      {
        "letter": "D",
        "text": "A SAS token in the connection string"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A managed identity can authenticate to Azure SQL through Entra ID, and the identity is mapped to a contained database user with the necessary permissions. That removes the password from the application. A SQL login with a password, a shared administrator account, and a SAS token all rely on a stored secret or broad credential.\n\nExam tip: Managed identity plus a contained database user is the secretless SQL pattern.",
    "source": "Design security solutions - Database identity",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "database"
    ]
  },
  {
    "id": 269,
    "domain": "security",
    "topic": "Key Vault deletion protection",
    "stem": "A team accidentally deletes a Key Vault. The business must be able to recover it and must prevent permanent purge during the retention window. Which two settings are required?",
    "options": [
      {
        "letter": "A",
        "text": "A read-only resource lock only"
      },
      {
        "letter": "B",
        "text": "Public network access enabled"
      },
      {
        "letter": "C",
        "text": "Soft delete and purge protection"
      },
      {
        "letter": "D",
        "text": "A shared access policy"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Soft delete retains a deleted vault and its objects for a retention period, and purge protection prevents permanent deletion until the retention period expires. Together they protect against accidental or malicious deletion. A resource lock does not recover a deleted vault, public access is unrelated, and an access policy is an authorization setting.\n\nExam tip: Enable purge protection before production; it cannot be disabled once enabled.",
    "source": "Design security solutions - Key Vault recovery",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 270,
    "domain": "security",
    "topic": "Key hierarchy with customer-managed keys",
    "stem": "A company wants to encrypt data with a key that it controls, while still using a service-managed data encryption key for performance. Which design pattern should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Store the data key in the application source"
      },
      {
        "letter": "B",
        "text": "Encrypt every object directly with a customer key"
      },
      {
        "letter": "C",
        "text": "Use a single shared key for every service"
      },
      {
        "letter": "D",
        "text": "A customer-managed key-encryption key in Key Vault or Managed HSM that wraps a service-managed data encryption key"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Envelope encryption uses a customer-controlled key-encryption key to wrap the data encryption key that the service uses for bulk encryption, combining key custody with performance. Encrypting every object directly with the customer key is inefficient, storing the data key in source exposes it, and a shared key removes isolation.\n\nExam tip: Customer custody at the top of the key hierarchy; service-managed data keys underneath.",
    "source": "Design security solutions - Key hierarchy",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 271,
    "domain": "security",
    "topic": "Attack path analysis in Defender CSPM",
    "stem": "A security team wants to find combinations of misconfigurations that could let an attacker reach a sensitive database, not just individual findings. Which capability should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Defender Cloud Security Posture Management attack path analysis"
      },
      {
        "letter": "B",
        "text": "Azure Monitor metrics"
      },
      {
        "letter": "C",
        "text": "A resource lock on the database"
      },
      {
        "letter": "D",
        "text": "Secure score alone"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Attack path analysis in Defender CSPM builds a graph of resources, identities, and permissions and highlights paths that could lead to a high-value target. That surfaces chained risk rather than isolated recommendations. Secure score summarises posture, metrics show performance and health, and a lock does not analyse exposure.\n\nExam tip: Individual findings are symptoms; attack paths show the route.",
    "source": "Design security solutions - Cloud security posture",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "security",
      "monitoring"
    ]
  },
  {
    "id": 272,
    "domain": "security",
    "topic": "Sentinel data connectors for multicloud logs",
    "stem": "A SOC must ingest AWS CloudTrail, Microsoft 365 audit logs, and Azure activity logs into one SIEM. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A storage account with CSV exports"
      },
      {
        "letter": "B",
        "text": "A separate Log Analytics workspace per source with no correlation"
      },
      {
        "letter": "C",
        "text": "Azure Monitor metrics only"
      },
      {
        "letter": "D",
        "text": "Microsoft Sentinel data connectors for each source, with a central workspace and analytics rules"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Sentinel data connectors ingest AWS CloudTrail, Microsoft 365, and Azure activity logs into a workspace where analytics rules and workbooks can correlate them. Separate silos and metrics-only collection prevent correlation, and CSV exports are not a live SIEM feed.\n\nExam tip: Connectors first, then analytics; correlation needs the data in one workspace.",
    "source": "Design security solutions - Microsoft Sentinel data",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "monitoring"
    ]
  },
  {
    "id": 273,
    "domain": "security",
    "topic": "Automated response with Sentinel playbooks",
    "stem": "When Sentinel detects a compromised account, the SOC wants to disable the account and notify the on-call analyst automatically. Which feature should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A secure score recommendation"
      },
      {
        "letter": "B",
        "text": "An analytics rule with no automation"
      },
      {
        "letter": "C",
        "text": "A workbook tile"
      },
      {
        "letter": "D",
        "text": "An automation rule that triggers a Logic Apps playbook with the required permissions"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Sentinel automation rules trigger playbooks, and a Logic App can call Microsoft Graph or Entra ID to disable the account and send a notification. The playbook identity needs the minimum permissions and should be audited. Analytics rules detect but do not act, and workbooks and secure score are reporting surfaces.\n\nExam tip: Automate containment with a scoped playbook identity and log every action.",
    "source": "Design security solutions - Sentinel automation",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "monitoring"
    ]
  },
  {
    "id": 274,
    "domain": "security",
    "topic": "TLS inspection with Azure Firewall Premium",
    "stem": "A company must inspect outbound HTTPS traffic for malware and enforce URL categories. Which firewall capability is required?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Firewall Standard with network rules"
      },
      {
        "letter": "B",
        "text": "Azure Bastion"
      },
      {
        "letter": "C",
        "text": "Azure Firewall Premium with TLS inspection, IDPS, and URL filtering"
      },
      {
        "letter": "D",
        "text": "An NSG with service tags"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Azure Firewall Premium adds TLS inspection, intrusion detection and prevention, and URL filtering, which are needed to see inside HTTPS and enforce category policy. Standard supports network and application rules but not TLS inspection or full IDPS, an NSG cannot inspect payloads, and Bastion is administrative access.\n\nExam tip: HTTPS payload inspection requires a firewall to terminate and re-originate TLS.",
    "source": "Design security solutions - Azure Firewall Premium",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "networking"
    ]
  },
  {
    "id": 275,
    "domain": "security",
    "topic": "WAF false positive tuning",
    "stem": "After enabling a WAF in prevention mode, a legitimate API is blocked when it sends JSON with angle brackets. What should the architect do?",
    "options": [
      {
        "letter": "A",
        "text": "Allow all traffic from the API client IP"
      },
      {
        "letter": "B",
        "text": "Switch the app to HTTP"
      },
      {
        "letter": "C",
        "text": "Review the matched rule, add a narrow exclusion for the specific parameter, and retest"
      },
      {
        "letter": "D",
        "text": "Disable the WAF entirely"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A WAF exclusion can target a specific rule, request header, cookie, or parameter, which preserves protection elsewhere while allowing the legitimate payload. The matched rule and request should be reviewed first, and the change retested in detection mode. Disabling the WAF, using HTTP, or allowing an entire client IP removes protections.\n\nExam tip: Exclude the narrowest element that causes the false positive, not the whole rule set.",
    "source": "Design security solutions - WAF tuning",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "networking"
    ]
  },
  {
    "id": 276,
    "domain": "security",
    "topic": "DDoS response planning",
    "stem": "During a volumetric attack, the application is still slow even though DDoS mitigation is active. What should the response plan include?",
    "options": [
      {
        "letter": "A",
        "text": "Rotating storage account keys"
      },
      {
        "letter": "B",
        "text": "Only a firewall rule to block all traffic"
      },
      {
        "letter": "C",
        "text": "Disabling monitoring to reduce load"
      },
      {
        "letter": "D",
        "text": "A runbook covering detection, DDoS Response Team engagement, scaling and caching, origin protection, and communication"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "DDoS mitigation absorbs volumetric traffic, but the application can still be stressed by application-layer or residual load. A runbook should cover detection thresholds, engaging the DDoS Response Team, scaling or enabling caching, protecting the origin, and communicating with stakeholders. Blocking all traffic or disabling monitoring makes the incident worse, and key rotation is unrelated.\n\nExam tip: Mitigation is a service; response is a tested plan with named owners.",
    "source": "Design security solutions - DDoS response",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "continuity"
    ]
  },
  {
    "id": 277,
    "domain": "security",
    "topic": "PIM activation approval workflow",
    "stem": "A company requires a second person to approve temporary Owner activation and wants an audit trail of who approved and why. Which PIM configuration should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A shared account with a password vault"
      },
      {
        "letter": "B",
        "text": "Eligible assignment with approval, justification, MFA, and activation duration"
      },
      {
        "letter": "C",
        "text": "Permanent assignment with an email notification"
      },
      {
        "letter": "D",
        "text": "Eligible assignment with automatic approval"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "PIM activation can require approvers, justification, MFA, and a maximum duration, and the request, approval, and activation are recorded in the audit log. Automatic approval removes the second-person control, permanent assignment removes the time bound, and a shared account removes individual accountability.\n\nExam tip: Approval, justification, MFA, and duration are separate controls; configure all that the policy requires.",
    "source": "Design security solutions - Privileged Identity Management",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 278,
    "domain": "security",
    "topic": "Conditional Access for privileged portals",
    "stem": "Administrators must use a compliant device and phishing-resistant authentication to access the Azure portal, while regular users can use MFA. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "An NSG on the Azure portal"
      },
      {
        "letter": "B",
        "text": "Per-user MFA for administrators only"
      },
      {
        "letter": "C",
        "text": "One policy for all users requiring MFA"
      },
      {
        "letter": "D",
        "text": "A policy targeting the administrative roles with device compliance and authentication strength requirements"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A Conditional Access policy can target directory roles such as Global Administrator and require a compliant device plus a phishing-resistant authentication strength, leaving regular users under a different policy. A single MFA policy does not add device or authentication-strength controls, an NSG cannot protect a Microsoft service portal, and per-user MFA bypasses the policy model.\n\nExam tip: Target privileged roles with stronger controls rather than raising the bar for everyone.",
    "source": "Design security solutions - Conditional Access",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 279,
    "domain": "security",
    "topic": "Workload identity for a Kubernetes deployment",
    "stem": "A pod must read a secret from Key Vault, and the security team prohibits stored credentials in the cluster. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A shared administrator kubeconfig"
      },
      {
        "letter": "B",
        "text": "A storage account key in an environment variable"
      },
      {
        "letter": "C",
        "text": "Microsoft Entra workload identity with a federated credential and a user-assigned managed identity"
      },
      {
        "letter": "D",
        "text": "A Kubernetes secret containing a service principal password"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Workload identity federates the cluster's service account with a managed identity, so the pod receives an Entra token and accesses Key Vault through RBAC without a stored secret. Kubernetes secrets with passwords, environment keys, and admin kubeconfigs all persist credentials in the cluster.\n\nExam tip: Federated workload identity removes the secret from the pod and the pipeline.",
    "source": "Design security solutions - Workload identity",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "compute"
    ]
  },
  {
    "id": 280,
    "domain": "security",
    "topic": "Supply chain security for container images",
    "stem": "A company builds container images in a pipeline and deploys them to AKS. It must detect vulnerable dependencies and block unsigned images. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Scan images only after deployment"
      },
      {
        "letter": "B",
        "text": "Scan images in the pipeline, sign them, and enforce signature verification at admission in AKS"
      },
      {
        "letter": "C",
        "text": "Use the latest tag for every deployment"
      },
      {
        "letter": "D",
        "text": "Store images in a public registry"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Scanning in the pipeline finds vulnerable packages before deployment, signing establishes provenance, and an admission controller such as Ratify can reject unsigned images. Scanning after deployment is too late, the latest tag is mutable and not a integrity control, and a public registry increases exposure.\n\nExam tip: Shift scanning left and verify signatures at admission, not just in the build log.",
    "source": "Design security solutions - Supply chain security",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "security",
      "compute"
    ]
  },
  {
    "id": 281,
    "domain": "security",
    "topic": "Key Vault versus Managed HSM",
    "stem": "A company needs key storage for TLS certificates and application secrets. Only a small subset of keys require single-tenant hardware and very high throughput. Which design is the better trade-off?",
    "options": [
      {
        "letter": "A",
        "text": "Key Vault for the operational secrets and certificates, and Managed HSM for the regulated high-assurance keys"
      },
      {
        "letter": "B",
        "text": "A storage account for all keys"
      },
      {
        "letter": "C",
        "text": "A software key on each application server"
      },
      {
        "letter": "D",
        "text": "Managed HSM for every secret and certificate"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Key Vault is the economical, integrated choice for certificates and application secrets, while Managed HSM provides single-tenant hardware and higher throughput for the small set of keys that require it. Using Managed HSM for everything adds cost and operational overhead, a storage account is not a key store, and local software keys remove central custody.\n\nExam tip: Tier the key store by assurance requirement and cost, not by convenience.",
    "source": "Design security solutions - Key management",
    "level": "hard",
    "style": "tradeoff",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 282,
    "domain": "security",
    "topic": "Managed identity versus service principal",
    "stem": "A workload runs on an Azure VM and must access a storage account. The team wants no credential management but may later move the workload to another VM. Which identity choice is better?",
    "options": [
      {
        "letter": "A",
        "text": "A storage account key shared by all VMs"
      },
      {
        "letter": "B",
        "text": "A service principal secret that must be rotated"
      },
      {
        "letter": "C",
        "text": "A user-assigned managed identity that can be attached to the new VM"
      },
      {
        "letter": "D",
        "text": "A system-assigned managed identity, accepting that it moves with the VM lifecycle"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A user-assigned managed identity exists independently of any single VM and can be attached to the replacement VM, so the workload keeps its identity and permissions without credential management. A system-assigned identity is tied to one resource lifecycle and would need to be recreated and reauthorised after a move. A service principal secret requires rotation, and a shared storage key is not an identity.\n\nExam tip: Use user-assigned identities when the workload may move; system-assigned when it will not.",
    "source": "Design security solutions - Managed identities",
    "level": "hard",
    "style": "tradeoff",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 283,
    "domain": "identity",
    "topic": "Contoso customer identity design",
    "stem": "Contoso needs customer self-service registration with email and social sign-in, custom branding, and Conditional Access for the storefront. Which identity capability should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Microsoft Entra B2B collaboration with staff-issued guest invitations"
      },
      {
        "letter": "B",
        "text": "Microsoft Entra External ID with user flows and social identity providers"
      },
      {
        "letter": "C",
        "text": "Active Directory Federation Services with a web application proxy"
      },
      {
        "letter": "D",
        "text": "A separate AD DS domain for customers"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "External ID is designed for consumer-facing applications and supports self-service sign-up, local email accounts, social identity providers, custom branding, and Conditional Access. B2B collaboration is for invited business guests, AD FS is an on-premises federation service, and a separate AD DS domain adds directory operations without consumer sign-up.\n\nExam tip: Consumers sign themselves up with External ID; business partners are invited through B2B.",
    "source": "Design authentication and authorization solutions - External identities",
    "case": "contoso-retail",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "identity",
      "security"
    ]
  },
  {
    "id": 284,
    "domain": "storage",
    "topic": "Contoso product image delivery",
    "stem": "Contoso serves large product images worldwide. The images are read far more than they are written, and the business wants edge caching plus regional durability. Which storage and delivery design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Archive tier blobs served directly from the origin"
      },
      {
        "letter": "B",
        "text": "Blob storage with RA-GZRS and Front Door caching"
      },
      {
        "letter": "C",
        "text": "A managed disk per image attached to the web tier"
      },
      {
        "letter": "D",
        "text": "Hot blob storage in one region with no cache"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Blob storage holds the images, RA-GZRS provides zone redundancy in the primary region plus a readable secondary region, and Front Door caches the content at edge locations to reduce latency and origin load. Archive tier is unsuitable for frequently read images, a single region does not provide regional durability, and managed disks are not a global image delivery service.\n\nExam tip: Combine durable object storage with edge caching for global read-heavy media.",
    "source": "Design a data storage solution for non-relational data - Blob Storage",
    "case": "contoso-retail",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage",
      "cost"
    ]
  },
  {
    "id": 285,
    "domain": "storage",
    "topic": "Contoso product catalogue data platform",
    "stem": "The product catalogue must accept supplier updates in every region, remain available during a regional failure, and serve low-latency reads worldwide. Which data platform should Contoso use?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Database for PostgreSQL with one read replica"
      },
      {
        "letter": "B",
        "text": "A single SQL Server VM in the primary region"
      },
      {
        "letter": "C",
        "text": "Azure SQL Database with a single primary and read replicas"
      },
      {
        "letter": "D",
        "text": "Cosmos DB with multi-region writes and a conflict resolution policy"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Cosmos DB supports multi-region writes, so suppliers can update the catalogue in their nearest region while reads stay local, and the service remains available during a regional failure. A relational primary and its replicas still send writes to one region, a single VM has no regional resilience, and one PostgreSQL replica has a single write location.\n\nExam tip: Writes in every region plus regional survival is the Cosmos DB multi-region write pattern.",
    "source": "Design a data storage solution for non-relational data - Cosmos DB",
    "case": "contoso-retail",
    "level": "hard",
    "style": "tradeoff",
    "tags": [
      "database",
      "continuity"
    ]
  },
  {
    "id": 286,
    "domain": "infrastructure",
    "topic": "Contoso global entry point",
    "stem": "Contoso needs a single global HTTP entry point with WAF, edge caching, and automatic failover between regions. Which service should be placed in front of the storefront?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Front Door"
      },
      {
        "letter": "B",
        "text": "Application Gateway in each region only"
      },
      {
        "letter": "C",
        "text": "Traffic Manager with a TCP probe"
      },
      {
        "letter": "D",
        "text": "Azure Load Balancer"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Front Door provides a global anycast HTTP entry point with WAF, caching, and health-probe-based failover between regional origins. Load Balancer is regional and layer 4, Application Gateway is regional layer 7, and Traffic Manager is DNS-based without WAF or caching.\n\nExam tip: Global HTTP edge requirements map directly to Front Door.",
    "source": "Design network solutions - Azure Front Door",
    "case": "contoso-retail",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "continuity"
    ]
  },
  {
    "id": 287,
    "domain": "infrastructure",
    "topic": "Contoso regional web tier protection",
    "stem": "Each region runs an Application Gateway in front of App Service. Contoso wants path-based routing and WAF at the regional layer, while keeping the global layer simple. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Use Azure Firewall for URL path routing"
      },
      {
        "letter": "B",
        "text": "Keep Application Gateway with WAF and path rules per region, behind Front Door"
      },
      {
        "letter": "C",
        "text": "Replace Application Gateway with a public Load Balancer"
      },
      {
        "letter": "D",
        "text": "Remove the regional Application Gateway and route everything through Front Door"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Front Door handles global entry and failover, while Application Gateway provides regional path-based routing and WAF close to the app. Keeping both layers separates global and regional concerns. Removing the regional layer loses regional policy, a load balancer cannot route by path, and Azure Firewall does not provide application path routing.\n\nExam tip: Global edge and regional application delivery are complementary layers.",
    "source": "Design network solutions - Application Gateway",
    "case": "contoso-retail",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 288,
    "domain": "infrastructure",
    "topic": "Contoso governance hierarchy",
    "stem": "Product teams create subscriptions independently, and Contoso needs consistent policy, cost reporting, and delegated administration. Which governance design should be implemented?",
    "options": [
      {
        "letter": "A",
        "text": "A management group per product team under a retail root, with policy and cost tags inherited"
      },
      {
        "letter": "B",
        "text": "A resource group per product team in one shared subscription"
      },
      {
        "letter": "C",
        "text": "Subscription-level policy applied manually after each deployment"
      },
      {
        "letter": "D",
        "text": "A separate tenant per product team"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Management groups give each product team a branch where policy and role assignments inherit to its subscriptions, while the retail root applies the common baseline and cost tags. That preserves team autonomy inside central guardrails. A shared subscription removes isolation, a tenant per team fragments identity and governance, and manual policy drifts.\n\nExam tip: Delegate at the management group branch, enforce the baseline at the root.",
    "source": "Design governance - Management groups",
    "case": "contoso-retail",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "governance",
      "architecture"
    ]
  },
  {
    "id": 289,
    "domain": "infrastructure",
    "topic": "Contoso global monitoring",
    "stem": "Contoso needs a single operational view of availability, latency, and regional health across all product subscriptions. Which monitoring design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Only Application Insights per app with no platform logs"
      },
      {
        "letter": "B",
        "text": "Azure Advisor cost reports only"
      },
      {
        "letter": "C",
        "text": "A central Log Analytics workspace with resource-context access, plus Front Door and Application Insights telemetry"
      },
      {
        "letter": "D",
        "text": "A separate workspace per product team with no sharing"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A central workspace correlates platform and application telemetry across subscriptions, resource-context access lets teams see their own resources without workspace-wide read, and Front Door and Application Insights supply edge and application signals. Separate silos prevent a global view, app-only telemetry misses platform health, and cost reports are not operational monitoring.\n\nExam tip: Centralise the query surface, scope access by resource, and include the edge.",
    "source": "Design a solution to log and monitor Azure resources - Monitoring design",
    "case": "contoso-retail",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "monitoring",
      "governance"
    ]
  },
  {
    "id": 290,
    "domain": "identity",
    "topic": "Fabrikam cross-company collaboration",
    "stem": "Users from both organisations must collaborate in shared Teams channels and access shared applications with their existing credentials. Which capability should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Domain controller trusts between the two forests"
      },
      {
        "letter": "B",
        "text": "A new tenant that replaces both existing tenants"
      },
      {
        "letter": "C",
        "text": "Microsoft Entra B2B collaboration with guest accounts"
      },
      {
        "letter": "D",
        "text": "A shared service account for both companies"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "B2B collaboration invites users from the partner tenant as guests, and they authenticate with their home credentials, so no duplicate password is created. Conditional Access and access packages can govern the shared access. A shared account removes accountability, forest trusts do not provide Microsoft 365 collaboration, and replacing both tenants is disruptive.\n\nExam tip: Start collaboration with B2B guests, then consolidate only when the business case is clear.",
    "source": "Design authentication and authorization solutions - B2B collaboration",
    "case": "fabrikam-merger",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "identity",
      "governance"
    ]
  },
  {
    "id": 291,
    "domain": "identity",
    "topic": "Fabrikam controlled shared application access",
    "stem": "Shared applications must be accessible only to named project members for the duration of the merger, with approval and automatic expiry. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Publish access packages in entitlement management with approval and expiry"
      },
      {
        "letter": "B",
        "text": "Send application passwords to project managers"
      },
      {
        "letter": "C",
        "text": "Create a new subscription for each project member"
      },
      {
        "letter": "D",
        "text": "Add all users from both companies to a permanent security group"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Entitlement management access packages bundle the shared applications and groups, require approval, and expire access at the end of the assignment, which matches a time-bound merger project. Permanent group membership drifts, sharing passwords removes accountability, and per-member subscriptions do not grant application access.\n\nExam tip: Access packages manage the join, move, and leave lifecycle of project access.",
    "source": "Design authentication and authorization solutions - Entitlement management",
    "case": "fabrikam-merger",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "identity",
      "governance"
    ]
  },
  {
    "id": 292,
    "domain": "identity",
    "topic": "Fabrikam central administration across tenants",
    "stem": "Fabrikam's platform team must administer resources in the acquired firm's subscriptions without creating guest accounts for every engineer. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A VPN connection between the two datacentres"
      },
      {
        "letter": "B",
        "text": "Permanent Owner role for every Fabrikam engineer in the acquired tenant"
      },
      {
        "letter": "C",
        "text": "Azure Lighthouse delegated resource management with scoped roles"
      },
      {
        "letter": "D",
        "text": "A shared Global Administrator account in both tenants"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Azure Lighthouse projects the acquired firm's subscriptions into Fabrikam's tenant for delegated management with scoped role assignments and an audit trail of provider actions. Engineers use their own identities. A shared administrator account removes accountability, broad Owner rights violate least privilege, and a VPN does not provide identity delegation.\n\nExam tip: Delegate resource scope through Lighthouse, not directory membership.",
    "source": "Design governance - Azure Lighthouse",
    "case": "fabrikam-merger",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "identity",
      "governance"
    ]
  },
  {
    "id": 293,
    "domain": "identity",
    "topic": "Fabrikam governance during the merger",
    "stem": "Leadership wants one security baseline and one cost view across both estates while each organisation keeps its own tenant during the transition. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A management group in each tenant with a shared policy initiative deployed by pipeline, plus a consolidated cost view"
      },
      {
        "letter": "B",
        "text": "No shared governance until the merger completes"
      },
      {
        "letter": "C",
        "text": "A resource group per company in a single subscription"
      },
      {
        "letter": "D",
        "text": "One tenant that absorbs both organisations immediately"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A policy initiative deployed consistently to a management group in each tenant gives both estates the same baseline without merging directories, and a consolidated cost view can be built from exported cost data. That preserves the legal boundary during transition. An immediate tenant merge is disruptive, no shared governance creates drift, and a single subscription removes isolation.\n\nExam tip: Consistent policy can span tenants even when identity boundaries remain separate.",
    "source": "Design governance - Multi-tenant governance",
    "case": "fabrikam-merger",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "governance",
      "architecture"
    ]
  },
  {
    "id": 294,
    "domain": "identity",
    "topic": "Fabrikam identity consolidation path",
    "stem": "The long-term plan is to consolidate the acquired firm's users into Fabrikam's tenant. Which approach reduces re-creation of accounts and preserves sign-in during the transition?",
    "options": [
      {
        "letter": "A",
        "text": "Delete all acquired accounts and recreate them manually"
      },
      {
        "letter": "B",
        "text": "Keep two permanent tenants with no synchronization"
      },
      {
        "letter": "C",
        "text": "Password hash synchronisation or Cloud Sync from the acquired directory, with soft matching on a verified attribute, then a staged cutover"
      },
      {
        "letter": "D",
        "text": "Force every user to reset their password on day one"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Synchronizing the acquired directory into the Fabrikam tenant, with soft matching on a verified attribute such as primary SMTP, links existing cloud objects rather than creating duplicates. A staged cutover lets the team validate licensing, mail, and access before retiring the old directory. Manual recreation, permanent separation, and forced resets create disruption and duplicate identities.\n\nExam tip: Soft match on a verified, unique attribute before you migrate; test with a pilot batch.",
    "source": "Design authentication and authorization solutions - Identity synchronization",
    "case": "fabrikam-merger",
    "level": "hard",
    "style": "tradeoff",
    "tags": [
      "identity",
      "continuity"
    ]
  },
  {
    "id": 295,
    "domain": "security",
    "topic": "Fabrikam guest access security",
    "stem": "Guest users from the acquired firm must use MFA and compliant devices when accessing Fabrikam's finance application. Employees already have a separate policy. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Disable guest access to the finance application"
      },
      {
        "letter": "B",
        "text": "A tenant-wide policy that applies the same controls to every user"
      },
      {
        "letter": "C",
        "text": "Per-user MFA for the acquired firm's administrators only"
      },
      {
        "letter": "D",
        "text": "A Conditional Access policy targeting guests with MFA and device compliance for the finance app"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A Conditional Access policy can target guest and external users and apply MFA and device compliance to a specific application, leaving the employee policy unchanged. A tenant-wide policy may conflict with existing controls, disabling access blocks the merger, and administrator-only MFA does not cover all guests.\n\nExam tip: Scope the policy to the population and the application that need the control.",
    "source": "Design security solutions - Conditional Access",
    "case": "fabrikam-merger",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 296,
    "domain": "security",
    "topic": "Fabrikam privileged access during transition",
    "stem": "Engineers from both companies need temporary cross-tenant administrative access during the merger. Which design best balances access with accountability?",
    "options": [
      {
        "letter": "A",
        "text": "A shared password vault used by both teams"
      },
      {
        "letter": "B",
        "text": "Permanent Global Administrator accounts for both teams"
      },
      {
        "letter": "C",
        "text": "PIM eligible assignments with approval, MFA, time limits, and access reviews, scoped to the required resources"
      },
      {
        "letter": "D",
        "text": "No cross-tenant access; all changes by ticket"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "PIM eligible assignments provide temporary, approved, MFA-protected activation with a time limit, and access reviews recertify the need. Scoping to the required resources keeps least privilege, and the audit trail preserves accountability. Permanent administrators, a shared vault, and a ticket-only freeze either over-privilege or block the merger work.\n\nExam tip: Temporary cross-company access is a PIM and review problem, not a trust-all problem.",
    "source": "Design security solutions - Privileged Identity Management",
    "case": "fabrikam-merger",
    "level": "hard",
    "style": "tradeoff",
    "tags": [
      "security",
      "identity"
    ]
  },
  {
    "id": 297,
    "domain": "security",
    "topic": "Tailwind key protection for card data",
    "stem": "Tailwind must store the card-data encryption keys in single-tenant hardware validated to FIPS 140-2 Level 3. Which service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Key Vault standard"
      },
      {
        "letter": "B",
        "text": "A software key in the application configuration"
      },
      {
        "letter": "C",
        "text": "Azure Managed HSM"
      },
      {
        "letter": "D",
        "text": "Azure Storage service encryption with Microsoft-managed keys"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Managed HSM provides single-tenant, FIPS 140-2 Level 3 validated hardware security modules with customer-controlled key custody, which matches the regulatory requirement. Key Vault standard uses software-protected keys, an application configuration key is not protected hardware, and Microsoft-managed storage keys do not give the customer custody.\n\nExam tip: Read the compliance level and tenancy requirement before choosing a key service.",
    "source": "Design security solutions - Managed HSM",
    "case": "tailwind-financial",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 298,
    "domain": "security",
    "topic": "Tailwind private database access",
    "stem": "The payment API must reach Azure SQL with no public endpoint, and the database must use customer-managed keys. Which combination should be designed?",
    "options": [
      {
        "letter": "A",
        "text": "A public endpoint with an IP allow list"
      },
      {
        "letter": "B",
        "text": "A private endpoint with public access disabled, private DNS, and TDE with a customer-managed key in Key Vault or Managed HSM"
      },
      {
        "letter": "C",
        "text": "A service endpoint and platform-managed keys"
      },
      {
        "letter": "D",
        "text": "A VPN gateway between the app and the database"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A private endpoint removes the public data path, private DNS resolves the server name to the private IP, and transparent data encryption with a customer-managed key gives Tailwind key custody. A public endpoint with an allow list still exposes the service, a service endpoint keeps the public endpoint, and a VPN does not replace private endpoint configuration.\n\nExam tip: Combine network isolation with key custody; one does not imply the other.",
    "source": "Design security solutions - Data protection",
    "case": "tailwind-financial",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "networking"
    ]
  },
  {
    "id": 299,
    "domain": "security",
    "topic": "Tailwind continuous PCI DSS evidence",
    "stem": "Tailwind must continuously assess its Azure estate against PCI DSS and provide evidence to auditors. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Policy audit effects with no reporting"
      },
      {
        "letter": "B",
        "text": "Microsoft Defender for Cloud regulatory compliance with continuous export to a central workspace"
      },
      {
        "letter": "C",
        "text": "A spreadsheet of controls maintained by the security team"
      },
      {
        "letter": "D",
        "text": "A one-time manual audit before each assessment"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Defender for Cloud regulatory compliance maps PCI DSS controls to automated assessments, continuously evaluates resources, and exports evidence to a workspace or storage account. A one-time audit ages, policy audit without a reporting layer does not give auditors a control view, and a manual spreadsheet is not continuous evidence.\n\nExam tip: Continuous compliance is an assessment plus export design, not a pre-audit scramble.",
    "source": "Design security solutions - Regulatory compliance",
    "case": "tailwind-financial",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "governance"
    ]
  },
  {
    "id": 300,
    "domain": "security",
    "topic": "Tailwind automated containment",
    "stem": "When Sentinel detects a compromised administrator account, Tailwind must disable the account and notify the on-call team within minutes. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "An analytics rule that only creates an incident"
      },
      {
        "letter": "B",
        "text": "A weekly manual review of sign-in logs"
      },
      {
        "letter": "C",
        "text": "A workbook that displays the incident"
      },
      {
        "letter": "D",
        "text": "An automation rule that runs a Logic Apps playbook with a scoped identity to disable the account and notify the team"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Sentinel automation rules trigger playbooks, and a Logic App can call Microsoft Graph to disable the account and send a notification. The playbook identity should have only the permissions required and every action should be audited. An incident-only rule and a workbook require manual action, and a weekly review is far outside the required response time.\n\nExam tip: Detection without a scoped, audited response path is incomplete.",
    "source": "Design security solutions - Sentinel automation",
    "case": "tailwind-financial",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "security",
      "monitoring"
    ]
  },
  {
    "id": 301,
    "domain": "security",
    "topic": "Tailwind public edge protection",
    "stem": "The customer portal must be protected from volumetric attacks, injection attacks, and malicious bots while remaining available globally. Which combination should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Bastion and a resource lock"
      },
      {
        "letter": "B",
        "text": "Azure DDoS Protection, Front Door WAF with bot rules, and a tuned policy in prevention mode"
      },
      {
        "letter": "C",
        "text": "A private endpoint for the portal"
      },
      {
        "letter": "D",
        "text": "An NSG and a public IP only"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "DDoS Protection mitigates volumetric floods, Front Door WAF inspects HTTP for injection and other attacks, and bot rules challenge abusive automation. Prevention mode enforces the policy after tuning. An NSG cannot absorb a volumetric attack, Bastion is administrative access, and a private endpoint removes public availability.\n\nExam tip: Layer volumetric, application, and bot controls at the edge.",
    "source": "Design security solutions - Defence in depth",
    "case": "tailwind-financial",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "security",
      "networking"
    ]
  },
  {
    "id": 302,
    "domain": "continuity",
    "topic": "Tailwind regional resilience",
    "stem": "The payment API must survive the loss of one availability zone in each region without a regional failover. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Zone-redundant services and a minimum of three instances across zones"
      },
      {
        "letter": "B",
        "text": "A single instance in one zone"
      },
      {
        "letter": "C",
        "text": "A cold standby in the same zone"
      },
      {
        "letter": "D",
        "text": "A nightly backup restored to the same region"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Zone-redundant services spread instances across availability zones, and a minimum of three instances leaves capacity when one zone is lost. A single instance, a cold standby in the same zone, and a same-region backup restore do not provide zone resilience.\n\nExam tip: Zone resilience needs both a zone-aware service and enough instances to absorb a zone loss.",
    "source": "Describe high availability and disaster recovery strategies - Availability zones",
    "case": "tailwind-financial",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "continuity",
      "architecture"
    ]
  },
  {
    "id": 303,
    "domain": "continuity",
    "topic": "Tailwind recovery objectives for payments",
    "stem": "Tailwind requires a 15-minute RPO and a one-hour RTO for the payment API across two regions. Which design should be selected?",
    "options": [
      {
        "letter": "A",
        "text": "A single region with three zones"
      },
      {
        "letter": "B",
        "text": "Asynchronous replication with no documented failover"
      },
      {
        "letter": "C",
        "text": "Nightly backups with a manual rebuild"
      },
      {
        "letter": "D",
        "text": "Azure SQL failover groups with continuous replication, Site Recovery or a warm standby for the API, and a tested recovery plan"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A SQL failover group provides continuous replication and a listener for the database, while Site Recovery or a warm standby brings up the API in the secondary region, and a tested recovery plan validates the one-hour RTO. Nightly backups miss the RPO, a single region cannot survive regional loss, and undocumented replication does not prove the RTO.\n\nExam tip: Prove RPO with replication lag and RTO with a test failover, not with the design diagram.",
    "source": "Design a solution for backup and disaster recovery - Recovery design",
    "case": "tailwind-financial",
    "level": "hard",
    "style": "tradeoff",
    "tags": [
      "continuity",
      "database"
    ]
  },
  {
    "id": 304,
    "domain": "infrastructure",
    "topic": "Woodgrove global connectivity architecture",
    "stem": "Woodgrove needs managed hubs for 80 sites with VPN and ExpressRoute support, central routing, and a small IT team. Which connectivity architecture should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A public IP on every factory server"
      },
      {
        "letter": "B",
        "text": "A full mesh of site-to-site VPNs between every site"
      },
      {
        "letter": "C",
        "text": "Azure Virtual WAN with secured hubs and connected sites"
      },
      {
        "letter": "D",
        "text": "A single VNet peering between each site and Azure"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Virtual WAN provides managed hubs that terminate site-to-site VPN and ExpressRoute, route between sites and VNets, and support secured hubs for inspection. That scales to 80 sites with less manual configuration. Full-mesh VPNs and per-site peering do not scale, and public IPs increase exposure.\n\nExam tip: Many sites plus mixed connectivity is the Virtual WAN use case.",
    "source": "Design network solutions - Virtual WAN",
    "case": "woodgrove-manufacturing",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "networking",
      "hybrid"
    ]
  },
  {
    "id": 305,
    "domain": "infrastructure",
    "topic": "Woodgrove hybrid path resilience",
    "stem": "Woodgrove requires a private primary path to Azure and a backup path for sites with unreliable links. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "ExpressRoute with private peering as the primary path and a site-to-site VPN as the backup"
      },
      {
        "letter": "B",
        "text": "A single site-to-site VPN for every site"
      },
      {
        "letter": "C",
        "text": "Public internet access with no encryption"
      },
      {
        "letter": "D",
        "text": "Azure Bastion as the primary data path"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "ExpressRoute private peering provides private, predictable connectivity, and a site-to-site VPN over the internet provides a backup path when the circuit or a site link fails. A VPN-only design lacks the private circuit, Bastion is for administration, and unencrypted internet access is not acceptable.\n\nExam tip: Design the backup path and test it; an unused backup is an assumption.",
    "source": "Design network solutions - Hybrid connectivity",
    "case": "woodgrove-manufacturing",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "networking",
      "continuity"
    ]
  },
  {
    "id": 306,
    "domain": "infrastructure",
    "topic": "Woodgrove hub inspection design",
    "stem": "Factory traffic to Azure must be inspected centrally, and sites must not communicate directly with each other. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Full mesh peering between all site VNets"
      },
      {
        "letter": "B",
        "text": "A public IP on each factory server"
      },
      {
        "letter": "C",
        "text": "An NSG on each site with no central routing"
      },
      {
        "letter": "D",
        "text": "A hub with Azure Firewall, spokes peered to the hub, and UDRs that send inter-site traffic to the firewall"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A hub hosts the firewall, spokes peer to the hub, and user-defined routes send traffic that must be inspected to the firewall's private IP. Because peering is non-transitive and no spoke-to-spoke routes are added, sites do not communicate directly. Full mesh bypasses inspection, public IPs increase exposure, and per-site NSGs do not provide central policy.\n\nExam tip: Central inspection requires both the topology and the routes that force traffic through it.",
    "source": "Design network solutions - Hub and spoke security",
    "case": "woodgrove-manufacturing",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "networking",
      "security"
    ]
  },
  {
    "id": 307,
    "domain": "infrastructure",
    "topic": "Woodgrove central server management",
    "stem": "Woodgrove must apply Azure Policy, Update Manager, and Defender for Cloud to both Azure VMs and on-premises factory servers. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Arc-enabled servers with the Connected Machine agent and outbound connectivity"
      },
      {
        "letter": "B",
        "text": "A separate management subscription for each site"
      },
      {
        "letter": "C",
        "text": "A VPN connection only"
      },
      {
        "letter": "D",
        "text": "Azure Bastion on every server"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Arc-enabled servers onboard non-Azure machines as Azure resources, enabling policy, Update Manager, Defender, and monitoring through the Connected Machine agent. The servers need outbound connectivity to Azure, which can be designed through the site links or an Arc gateway. Subscriptions, Bastion, and a VPN alone do not provide the management plane.\n\nExam tip: Arc is the control plane bridge for servers that stay on-premises.",
    "source": "Design migrations - Azure Arc",
    "case": "woodgrove-manufacturing",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "hybrid",
      "compute"
    ]
  },
  {
    "id": 308,
    "domain": "continuity",
    "topic": "Woodgrove low-latency shop-floor routing",
    "stem": "Shop-floor systems must keep working when the internet link to Azure fails, and local traffic must not traverse Azure. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Route all shop-floor traffic through Azure Firewall"
      },
      {
        "letter": "B",
        "text": "Move the historians to Azure and rely on the internet link"
      },
      {
        "letter": "C",
        "text": "Use a public IP for each machine"
      },
      {
        "letter": "D",
        "text": "Keep shop-floor systems and a local gateway on-premises, with local routing for machine traffic and Azure only for central services"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Latency-sensitive and outage-sensitive shop-floor systems should remain local, with local routing for machine-to-machine traffic and the Azure path used only for central services. That preserves operation during a WAN outage. Routing everything through Azure adds latency and a WAN dependency, moving historians to Azure worsens the outage risk, and public IPs increase exposure.\n\nExam tip: Design for the WAN outage the factory will actually experience.",
    "source": "Design network solutions - Hybrid architecture",
    "case": "woodgrove-manufacturing",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "networking",
      "architecture"
    ]
  },
  {
    "id": 309,
    "domain": "continuity",
    "topic": "Woodgrove ERP recovery",
    "stem": "Woodgrove's ERP must recover in a second region within four hours. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A cold standby that is built only after a failure"
      },
      {
        "letter": "B",
        "text": "A single-region deployment with three zones"
      },
      {
        "letter": "C",
        "text": "Nightly backups with a manual rebuild and no runbook"
      },
      {
        "letter": "D",
        "text": "Azure Site Recovery for the ERP VMs, a replicated database tier, and a recovery plan with tested runbooks"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Site Recovery replicates the ERP VMs to the secondary region, the database tier replicates separately, and a recovery plan orchestrates startup order and validation. Testing the plan proves the four-hour RTO. Nightly backups with a manual rebuild are slower and unproven, a single region cannot survive regional loss, and a cold standby built after failure is measured in days.\n\nExam tip: A recovery plan is part of the RTO; an untested plan is only a hope.",
    "source": "Design a solution for backup and disaster recovery - Site Recovery",
    "case": "woodgrove-manufacturing",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "continuity",
      "database"
    ]
  },
  {
    "id": 310,
    "domain": "storage",
    "topic": "Woodgrove branch file services",
    "stem": "Each site has a file server with large CAD files. Woodgrove wants a central Azure copy while keeping frequently used files local and reducing local storage. Which design should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Blob Storage mounted as a drive letter on each server"
      },
      {
        "letter": "B",
        "text": "Azure File Sync with a cloud endpoint and server endpoints using cloud tiering"
      },
      {
        "letter": "C",
        "text": "A standalone Azure file share mounted over the internet at every site"
      },
      {
        "letter": "D",
        "text": "DFS Replication between all sites with no cloud copy"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Azure File Sync connects an Azure file share as the cloud endpoint with each site's file server as a server endpoint, and cloud tiering keeps hot files local while older data resides in Azure. That reduces local storage and provides a central copy. A share over the internet adds latency and exposure, DFS has no cloud tier, and Blob Storage does not provide a native mapped drive.\n\nExam tip: File Sync is for branch file servers that need a central copy and local performance.",
    "source": "Design a data storage solution for relational data - Azure File Sync",
    "case": "woodgrove-manufacturing",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "storage",
      "hybrid"
    ]
  }
];
