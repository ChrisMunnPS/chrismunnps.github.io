// AZ-802 Exam Simulator - question bank
// Generated from sources/*.md by tools/build-questions.mjs. Do not edit by hand.
window.CASE_STUDIES = [
  {
    "id": "contoso-hybrid",
    "title": "Contoso Hybrid Modernisation",
    "html": "<h4>Background</h4>\n<p>Contoso is a financial services group with 6,000 employees in a single Active Directory Domain Services forest that contains two domains, corp.contoso.com and emea.contoso.com. Microsoft 365 E5 is deployed, and Microsoft Entra Connect Sync currently synchronises both domains from a single Windows Server 2016 member server using password hash synchronization. Federation was evaluated but never deployed.</p>\n<h4>Current environment</h4>\n<ul><li>The sync server also hosts the AD FS design documents and a file share used by the IT team.</li><li>Users sign in with a UPN suffix of contoso.local, which is not routable on the internet.</li><li>Self-service password reset is licensed but disabled because writeback was never configured.</li><li>A recent security review found the sync connector account is a member of Domain Admins.</li><li>Administrators want a standby sync server and a documented recovery procedure.</li></ul>\n<h4>Requirements</h4>\n<ul><li>Cloud sign-in must continue if the on-premises WAN link fails.</li><li>Users must be able to reset passwords in the cloud and have the change apply on-premises immediately.</li><li>The sync server must host no other role, and the connector account must follow least privilege.</li><li>Sign-in names must use the routable contoso.com domain.</li><li>A standby server must stay current without exporting changes.</li></ul>"
  },
  {
    "id": "fabrikam-datacentre",
    "title": "Fabrikam Datacentre Consolidation",
    "html": "<h4>Background</h4>\n<p>Fabrikam is a logistics company with 900 Windows Servers running on VMware across two datacentres that are being closed. A third datacentre will remain. About 350 servers run Windows Server 2012 R2, 400 run Windows Server 2019, and the rest run Windows Server 2022. There is no Azure footprint today.</p>\n<h4>Current environment</h4>\n<ul><li>500 servers will move to Azure, and 400 must stay in the remaining datacentre.</li><li>File services are spread across 12 aging file servers with 180 TB of data.</li><li>Server management is manual, with administrators logging on to individual consoles.</li><li>Patching is inconsistent, and there is no central compliance reporting.</li><li>The company has an Enterprise Agreement with Azure credits available.</li></ul>\n<h4>Requirements</h4>\n<ul><li>Assess all servers for Azure readiness before any migration.</li><li>Move 500 servers to Azure with minimal downtime and validated test migrations.</li><li>Manage the 400 remaining servers from Azure without migrating them.</li><li>Centralise patching and compliance reporting for both groups.</li><li>Keep Windows Server 2012 R2 secure after end of support.</li></ul>"
  },
  {
    "id": "tailwind-financial",
    "title": "Tailwind Financial Services",
    "html": "<h4>Background</h4>\n<p>Tailwind Financial Services runs 3,000 Windows Servers in a regulated environment. Tier 0 administrators currently sign in to domain controllers from daily-use laptops that also run email and a web browser. An external audit has raised findings on privileged access, local administrator passwords, and legacy protocols.</p>\n<h4>Current environment</h4>\n<ul><li>Local administrator passwords are shared across server groups and stored in a spreadsheet.</li><li>NTLM authentication is still used by two line-of-business applications.</li><li>SMB 1.0 remains enabled on several appliances and file servers.</li><li>Domain administrator accounts are permanent members of Domain Admins.</li><li>A penetration test cracked two service account passwords obtained through Kerberoasting.</li></ul>\n<h4>Requirements</h4>\n<ul><li>Tier 0 credentials must not be exposed to daily-use endpoints.</li><li>Local administrator passwords must be unique per server and audited on retrieval.</li><li>NTLM must be removed where possible without breaking the two applications.</li><li>Only approved applications may run on regulated servers.</li><li>Service accounts must not have crackable passwords.</li></ul>"
  }
];

window.QUESTIONS = [
  {
    "id": 1,
    "domain": "security",
    "topic": "Security - Windows LAPS password retrieval",
    "stem": "A help desk technician must read the local administrator password for a laptop that is offline. The laptop is Microsoft Entra joined and managed by Intune. The technician has the Help Desk Administrator role. What should the technician use?",
    "options": [
      {
        "letter": "A",
        "text": "The LAPS password attribute on a domain controller"
      },
      {
        "letter": "B",
        "text": "The BitLocker recovery key for the operating system volume"
      },
      {
        "letter": "C",
        "text": "A domain administrator credential cached on the laptop"
      },
      {
        "letter": "D",
        "text": "The Windows LAPS pane for the device in the Intune admin center"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Windows LAPS stores the managed local account password in Microsoft Entra ID for Entra-joined devices, and Intune exposes it to authorised help desk roles. Legacy LAPS writes the password to an Active Directory attribute, which an Entra-joined laptop does not use. A BitLocker recovery key unlocks an encrypted volume, not a local account, and a cached domain credential is not the managed local password.\n\nExam tip: Entra-joined devices use Windows LAPS with Entra ID; domain-joined devices can use AD.",
    "source": "Hardening Windows Server — Describe Local Password Administrator Solution",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 2,
    "domain": "security",
    "topic": "Security - Windows LAPS backup directory for hybrid servers",
    "stem": "A company has 200 servers that are Microsoft Entra hybrid joined and managed by Group Policy. The security team wants Windows LAPS to rotate the local administrator password every 30 days. Where should the passwords be backed up?",
    "options": [
      {
        "letter": "A",
        "text": "Active Directory Domain Services, because the devices are domain joined"
      },
      {
        "letter": "B",
        "text": "An Azure Key Vault managed by the server administrators"
      },
      {
        "letter": "C",
        "text": "A file share protected by NTFS permissions"
      },
      {
        "letter": "D",
        "text": "Microsoft Entra ID, because the servers are hybrid joined"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Windows LAPS can back up passwords to AD DS or Microsoft Entra ID, but a hybrid-joined device is still domain joined and uses the AD DS path for policy and password storage. Entra ID backup is used for Entra-joined or registered devices. Key Vault and a file share are not supported LAPS backup locations, and moving passwords there would break the built-in rotation and retrieval workflow.\n\nExam tip: Hybrid join does not move Windows LAPS storage to Entra ID; AD DS remains the backing store.",
    "source": "Hardening Windows Server — Describe Local Password Administrator Solution",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security",
      "hybrid"
    ]
  },
  {
    "id": 3,
    "domain": "security",
    "topic": "Security - PAW for tier 0 administration",
    "stem": "Domain administrators currently sign in to domain controllers from their daily laptops, which also run email and a web browser. An auditor requires that stolen admin credentials cannot be reused from a compromised workstation. Which control best addresses the requirement?",
    "options": [
      {
        "letter": "A",
        "text": "Deploy a dedicated privileged access workstation for tier 0 administration"
      },
      {
        "letter": "B",
        "text": "Add domain administrators to the Protected Users group"
      },
      {
        "letter": "C",
        "text": "Enable Credential Guard on every daily laptop"
      },
      {
        "letter": "D",
        "text": "Require smart cards for all domain administrator accounts"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A privileged access workstation is a hardened, separately managed device used only for tier 0 administration, with no email, browsing, or productivity software. It removes the path that lets malware on a daily-use laptop steal admin secrets. Credential Guard protects secrets on a device but does not stop a compromised daily laptop from being used to administer a domain controller. Smart cards and Protected Users strengthen authentication but do not isolate the admin session from untrusted applications.\n\nExam tip: The strongest tier 0 control is a separate PAW, not another setting on the daily laptop.",
    "source": "Hardening Windows Server — Configure Privileged Access Workstations",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 4,
    "domain": "security",
    "topic": "Security - Server Core for domain controllers",
    "stem": "A new branch office domain controller will run only AD DS, DNS, and DHCP. Administrators manage it remotely with Windows Admin Center and PowerShell. The security team wants the smallest patch and attack surface. Which installation option should you choose?",
    "options": [
      {
        "letter": "A",
        "text": "Desktop Experience with the legacy management tools installed"
      },
      {
        "letter": "B",
        "text": "Nano Server with the AD DS role"
      },
      {
        "letter": "C",
        "text": "A Windows container running AD DS"
      },
      {
        "letter": "D",
        "text": "Server Core"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Server Core provides the full Windows Server platform with a minimal graphical shell, so it supports AD DS, DNS, and DHCP while reducing the components that must be patched and secured. Desktop Experience adds the full GUI and its supporting components. Nano Server is not supported as a domain controller, and AD DS cannot run in a Windows container because it requires direct control of the directory database and network identity.\n\nExam tip: Domain controllers, DNS, and DHCP are classic Server Core workloads; manage them remotely.",
    "source": "Hardening Windows Server — Secure domain controllers",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 5,
    "domain": "security",
    "topic": "Security - BitLocker volumes on a domain controller",
    "stem": "A domain controller stores the operating system on C:, the NTDS database on D:, and transaction logs on E:. A regulator requires that all directory data be encrypted at rest. Which volumes must have BitLocker enabled?",
    "options": [
      {
        "letter": "A",
        "text": "Only D:"
      },
      {
        "letter": "B",
        "text": "C: and D:"
      },
      {
        "letter": "C",
        "text": "C:, D:, and E:"
      },
      {
        "letter": "D",
        "text": "Only C:"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "BitLocker encrypts each volume independently. The operating system volume protects the registry and system files, while the NTDS database and transaction logs on D: and E: contain directory data and must also be encrypted. Encrypting only C: leaves the database readable if a disk is removed, and encrypting only D: leaves the OS and SYSVOL exposed. Recovery information should be escrowed in AD DS.\n\nExam tip: BitLocker is per volume; map every volume that holds directory data or logs.",
    "source": "Hardening Windows Server — Secure domain controllers",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 6,
    "domain": "security",
    "topic": "Security - Security Compliance Toolkit baseline comparison",
    "stem": "An administrator must compare the current domain controller Group Policy settings with the Microsoft recommended security baseline and document every difference before a audit. Which tool should the administrator use?",
    "options": [
      {
        "letter": "A",
        "text": "Security Compliance Toolkit with Policy Analyzer"
      },
      {
        "letter": "B",
        "text": "Azure Policy guest configuration"
      },
      {
        "letter": "C",
        "text": "Server Manager Best Practices Analyzer"
      },
      {
        "letter": "D",
        "text": "Microsoft Defender for Endpoint attack surface reduction reports"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "The Security Compliance Toolkit includes Microsoft's recommended GPO baselines, backup templates, and Policy Analyzer, which compares two GPO sets and highlights setting-level differences. Defender reports describe endpoint detections, Azure Policy evaluates Azure resources and Arc machines, and Best Practices Analyzer checks role configuration rather than baseline GPO drift.\n\nExam tip: Policy Analyzer answers \"what changed versus the Microsoft baseline\" with a setting-by-setting diff.",
    "source": "Hardening Windows Server — Analyze security configuration with Security Compliance Toolkit",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security"
    ]
  },
  {
    "id": 7,
    "domain": "security",
    "topic": "Security - SMB signing enforcement",
    "stem": "A file server must reject tampered SMB packets even when a user connects to a share with valid credentials. The network team cannot guarantee Internet Protocol security (IPsec) on all client links. Which SMB control should you enforce?",
    "options": [
      {
        "letter": "A",
        "text": "SMB signing on the server and clients"
      },
      {
        "letter": "B",
        "text": "SMB share-level access-based enumeration"
      },
      {
        "letter": "C",
        "text": "SMB multichannel"
      },
      {
        "letter": "D",
        "text": "SMB compression"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "SMB signing adds a cryptographic signature to each SMB packet so a recipient can detect tampering and replay. It does not encrypt the payload, but it satisfies the integrity requirement without IPsec. SMB multichannel adds bandwidth, compression reduces bytes on the wire, and access-based enumeration only hides files a user cannot access; none of them provide packet integrity.\n\nExam tip: Signing proves integrity; encryption provides confidentiality. Read the requirement for which one is asked.",
    "source": "Hardening Windows Server — Secure SMB traffic",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 8,
    "domain": "security",
    "topic": "Security - SMB encryption client compatibility",
    "stem": "After SMB encryption is enabled on a Windows Server 2022 file server, users on older network appliances can no longer open shares. The appliances report that the dialect is unsupported. What is the most likely cause?",
    "options": [
      {
        "letter": "A",
        "text": "The server certificate for SMB encryption has expired"
      },
      {
        "letter": "B",
        "text": "The clients are using SMB 1.0, which cannot negotiate encryption"
      },
      {
        "letter": "C",
        "text": "The firewall is blocking TCP port 139"
      },
      {
        "letter": "D",
        "text": "Access-based enumeration is enabled on the share"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "SMB encryption requires SMB 3.0 or later. A client that negotiates SMB 1.0 or SMB 2.x cannot use the encryption capability, so the connection fails when the server requires it. An expired certificate would affect specific authentication scenarios, not the dialect negotiation. Port 139 is the legacy NetBIOS session service and is not used by modern SMB 3.x, and access-based enumeration affects visibility, not the protocol handshake.\n\nExam tip: SMB encryption starts with SMB 3.0; check the negotiated dialect before changing the server.",
    "source": "Hardening Windows Server — Secure SMB traffic",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "security",
      "storage",
      "troubleshooting"
    ]
  },
  {
    "id": 9,
    "domain": "security",
    "topic": "Security - ASR rule pilot mode",
    "stem": "A pilot group reports that an Excel macro that writes a helper executable is blocked after a new attack surface reduction policy is deployed. The business needs the macro during a month-end process. What should you do first?",
    "options": [
      {
        "letter": "A",
        "text": "Disable Microsoft Defender Antivirus real-time protection"
      },
      {
        "letter": "B",
        "text": "Remove the device from the Defender for Endpoint tenant"
      },
      {
        "letter": "C",
        "text": "Set the ASR rule to Audit mode and review the events"
      },
      {
        "letter": "D",
        "text": "Add the whole Office installation folder to the ASR exclusion list"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Audit mode records what the rule would have blocked without stopping the business process, so the team can confirm the rule and scope an exception before enforcing it. Adding a broad folder exclusion weakens the control for every document, disabling real-time protection removes the primary defence, and offboarding the device loses the telemetry needed to investigate.\n\nExam tip: Pilot an ASR rule in Audit mode, then narrow the exclusion to the specific file or signer.",
    "source": "Manage Microsoft Defender for Endpoint — Examine Windows Defender Exploit Guard",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 10,
    "domain": "security",
    "topic": "Security - Credential Guard protection boundary",
    "stem": "A security architect wants to stop pass-the-hash attacks that reuse NTLM password hashes from a compromised server. Which control directly isolates derived credential material from the operating system?",
    "options": [
      {
        "letter": "A",
        "text": "Restricted Admin mode for Remote Desktop"
      },
      {
        "letter": "B",
        "text": "BitLocker with a TPM and PIN"
      },
      {
        "letter": "C",
        "text": "Windows Defender Credential Guard"
      },
      {
        "letter": "D",
        "text": "Local Security Authority protection in the registry"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Credential Guard uses virtualization-based security to run the Local Security Authority in an isolated environment, so NTLM hashes and Kerberos ticket-granting tickets are not exposed to the normal operating system. BitLocker protects data at rest, LSA protection hardens the process but does not isolate secrets in a separate virtual trust level, and Restricted Admin mode changes how Remote Desktop credentials are delegated rather than protecting stored secrets.\n\nExam tip: Credential Guard is the VBS isolation boundary for derived credentials, not a disk encryption feature.",
    "source": "Manage Microsoft Defender in Windows client — Explore Windows Defender Credential Guard",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 11,
    "domain": "security",
    "topic": "Security - Protected Users NTLM restriction",
    "stem": "A domain administrator account is added to the Protected Users group. The account must still administer legacy appliances that only support NTLM. What happens when the administrator authenticates to those appliances?",
    "options": [
      {
        "letter": "A",
        "text": "Authentication fails because Protected Users blocks NTLM"
      },
      {
        "letter": "B",
        "text": "Authentication succeeds only over a VPN"
      },
      {
        "letter": "C",
        "text": "Authentication succeeds with NTLM but without credential caching"
      },
      {
        "letter": "D",
        "text": "Authentication succeeds only after the account is re-enabled for delegation"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Protected Users prevents members from authenticating with NTLM, Digest authentication, or CredSSP, and it also disables unconstrained delegation and cached verifier credentials. Kerberos with AES remains available. The restriction is deliberate: it removes the weak protocols that make credential theft and relay attacks useful. Delegation settings and VPN transport do not re-enable NTLM for a Protected Users member.\n\nExam tip: Protected Users is strict and global; if NTLM is required, use a different account or an authentication policy silo.",
    "source": "Manage security in Active Directory — Protect User Accounts with the Protected Users group",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 12,
    "domain": "security",
    "topic": "Security - Authentication policy silo scope",
    "stem": "A company wants to restrict its 12 tier 0 administrator accounts to a defined set of domain controllers and deny NTLM, while leaving other privileged accounts unchanged. Protected Users would affect every member globally. Which feature provides the scoped restriction?",
    "options": [
      {
        "letter": "A",
        "text": "An authentication policy silo"
      },
      {
        "letter": "B",
        "text": "Domain controller cloning"
      },
      {
        "letter": "C",
        "text": "Fine-grained password policies"
      },
      {
        "letter": "D",
        "text": "A Group Policy restricted groups setting"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Authentication policy silos bind user, computer, and service accounts to an authentication policy that can require a shorter ticket lifetime and restrict which hosts the account can authenticate to. They are scoped to the accounts and hosts in the silo, unlike Protected Users, which applies its full restrictions to every member. Fine-grained password policies only change password and lockout settings, restricted groups control group membership, and cloning deploys a domain controller.\n\nExam tip: Use a silo when the restriction must be scoped; use Protected Users when global strictness is acceptable.",
    "source": "Secure Windows Server user accounts — Protect user accounts with the Protected Users group",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 13,
    "domain": "security",
    "topic": "Security - gMSA for multi-host service",
    "stem": "Three web servers run the same custom service under a domain identity. The service must authenticate to a SQL server with Kerberos, and no administrator should manage or rotate the password. Which account type should you use?",
    "options": [
      {
        "letter": "A",
        "text": "A group managed service account"
      },
      {
        "letter": "B",
        "text": "A standard domain user account with a 90-day password"
      },
      {
        "letter": "C",
        "text": "The built-in Network Service account on each server"
      },
      {
        "letter": "D",
        "text": "A local user account with the same password on all three servers"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A group managed service account has its password managed and rotated automatically by AD DS, supports Kerberos authentication, and can be used by multiple authorised hosts. A standard user account requires manual password coordination and risks lockout or drift. Network Service is a local identity that cannot authenticate to a remote SQL server as a domain account, and duplicating a local password across servers defeats accountability and rotation.\n\nExam tip: Multiple hosts plus automatic rotation plus Kerberos points to a gMSA, not a shared user account.",
    "source": "Understand Windows Server service accounts — Understand managed service account types",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 14,
    "domain": "security",
    "topic": "Security - NTLM usage discovery before blocking",
    "stem": "Before disabling NTLM authentication across a domain, an administrator must identify which applications still use it. Which approach should the administrator take first?",
    "options": [
      {
        "letter": "A",
        "text": "Enable NTLM auditing and review the events from domain controllers and member servers"
      },
      {
        "letter": "B",
        "text": "Set the domain to refuse NTLM immediately and wait for user reports"
      },
      {
        "letter": "C",
        "text": "Disable the SMB 1.0 protocol on every server"
      },
      {
        "letter": "D",
        "text": "Raise the LAN Manager authentication level to Send NTLMv2 only"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "NTLM auditing records authentication attempts that use NTLM so the team can identify legacy applications, service accounts, and devices before enforcement. Blocking immediately causes outages without a remediation list. Disabling SMB 1.0 removes an obsolete file-sharing protocol but does not find NTLM authentication used by other services. Raising the LAN Manager level strengthens the NTLM version but still permits NTLM.\n\nExam tip: Audit first, build the application inventory, then block NTLM in stages.",
    "source": "Manage security in Active Directory — Block Windows NTLM authentication",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 15,
    "domain": "security",
    "topic": "Security - Share versus NTFS effective permissions",
    "stem": "A user is a member of a group that has Change permission on an SMB share. The same group has only Read permission on the folder's NTFS access control list. The user can open the share but cannot modify files. Why?",
    "options": [
      {
        "letter": "A",
        "text": "The user needs the Backup Operators group"
      },
      {
        "letter": "B",
        "text": "The share permission overrides the NTFS permission"
      },
      {
        "letter": "C",
        "text": "Effective access is the most restrictive combination of share and NTFS permissions"
      },
      {
        "letter": "D",
        "text": "Access-based enumeration is hiding the files"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "SMB evaluates both the share permission and the NTFS permission, and the effective access is the intersection of the two. Change on the share allows writes, but Read on the folder denies them, so the user can read but not modify. Share permissions do not override NTFS. Access-based enumeration only hides entries the user cannot access, and Backup Operators bypasses permissions for backup purposes rather than granting normal write access.\n\nExam tip: When share and NTFS disagree, the stricter permission wins.",
    "source": "Manage Windows Server file servers — Define SMB and its security considerations",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 16,
    "domain": "security",
    "topic": "Security - Delegated password reset for tier 2 support",
    "stem": "A service desk team must reset passwords for help desk staff and standard users, but must not be able to reset passwords for server administrators or domain administrators. The users are organised in separate organizational units. What should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "Add the service desk team to Domain Admins"
      },
      {
        "letter": "B",
        "text": "Add the service desk team to Account Operators"
      },
      {
        "letter": "C",
        "text": "Delegate the Reset Password permission on the tier 2 organizational units only"
      },
      {
        "letter": "D",
        "text": "Add the service desk team to the Protected Users group"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Delegating the Reset Password permission at the tier 2 organizational unit gives the service desk exactly the scope it needs, and the tier 0 and tier 1 administrative accounts sit outside that scope. Domain Admins and Account Operators are far broader than required; Account Operators can manage many account types across the domain. Protected Users restricts the security principals in that group and does not grant password reset rights.\n\nExam tip: Delegate at the OU that contains the accounts, not at the domain root.",
    "source": "Manage security in Active Directory — Delegate permissions in Active Directory",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 17,
    "domain": "security",
    "topic": "Security - JEA endpoint for service restarts",
    "stem": "A hosting team must let operators restart a specific set of services on 40 web servers, but must not let them open a full PowerShell session or change service configuration. Which feature should you implement?",
    "options": [
      {
        "letter": "A",
        "text": "A Just Enough Administration endpoint with a role capability"
      },
      {
        "letter": "B",
        "text": "An AppLocker allow rule for PowerShell"
      },
      {
        "letter": "C",
        "text": "A Windows Defender Application Control policy"
      },
      {
        "letter": "D",
        "text": "Constrained delegation on the web servers"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Just Enough Administration exposes a constrained PowerShell endpoint whose role capability lists only the commands and parameters the operators need, such as Restart-Service for approved service names. The operator never receives full administrative rights. AppLocker and WDAC control which binaries run, not which cmdlets an authenticated operator can invoke. Constrained delegation controls how a service can impersonate a user to another service.\n\nExam tip: JEA limits what an operator can do inside PowerShell; it is not an application allow-list.",
    "source": "Just Enough Administration in Windows Server — Define role capabilities for a JEA endpoint",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security"
    ]
  },
  {
    "id": 18,
    "domain": "security",
    "topic": "Security - Defender exclusions for a database server",
    "stem": "A database server experiences slow checkpoints and high antivirus CPU after Microsoft Defender real-time protection is enabled. The database vendor documents specific file extensions and folders that should not be scanned. What should you do?",
    "options": [
      {
        "letter": "A",
        "text": "Remove the server from Defender for Endpoint management"
      },
      {
        "letter": "B",
        "text": "Add only the vendor-documented database and log paths as exclusions"
      },
      {
        "letter": "C",
        "text": "Exclude the entire data volume from scanning"
      },
      {
        "letter": "D",
        "text": "Disable real-time protection on the server permanently"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Targeted exclusions for the database files, logs, and backup paths follow the vendor guidance and keep protection for the operating system and other files. Excluding a whole volume or disabling real-time protection removes coverage for unrelated files and malware. Offboarding the server also loses central visibility, alerting, and policy enforcement.\n\nExam tip: Exclude the documented workload paths, never the whole disk.",
    "source": "Manage Microsoft Defender for Endpoint — Examine key capabilities of Microsoft Defender for Endpoint",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 19,
    "domain": "security",
    "topic": "Security - Windows Firewall active profile blocks SMB",
    "stem": "Users can ping a new file server, but cannot open its SMB shares. The server has the File and Printer Sharing rules enabled for the Domain profile. `Get-NetConnectionProfile` shows the network category as Public. What should you do?",
    "options": [
      {
        "letter": "A",
        "text": "Disable Windows Defender Firewall on the server"
      },
      {
        "letter": "B",
        "text": "Set the network category to DomainAuthenticated and confirm the rule is enabled for that profile"
      },
      {
        "letter": "C",
        "text": "Create an inbound allow rule for all ports in the Public profile"
      },
      {
        "letter": "D",
        "text": "Add a static route to the client subnet"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Windows Defender Firewall applies rules per profile. The SMB rules are enabled for the Domain profile, but the interface is classified as Public, so those rules do not apply. Correcting the network category, or enabling the specific rule in the active profile, restores access without weakening the server. Disabling the firewall or allowing all ports is unnecessarily broad, and routing is already working because ping succeeds.\n\nExam tip: When one protocol works and another does not, check the active firewall profile before the rule itself.",
    "source": "Manage Microsoft Defender in Windows client — Explore Windows Defender Firewall with Advanced Security",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 20,
    "domain": "security",
    "topic": "Security - ESAE forest for tier 0 isolation",
    "stem": "An organisation wants its domain administrator accounts and domain controllers isolated from the production user forest, so a compromise of a user workstation cannot reach tier 0 credentials. Which architecture should you recommend?",
    "options": [
      {
        "letter": "A",
        "text": "A read-only domain controller in each branch office"
      },
      {
        "letter": "B",
        "text": "A single forest with an organizational unit for administrators"
      },
      {
        "letter": "C",
        "text": "A one-way trust from production to a separate ESAE administrative forest"
      },
      {
        "letter": "D",
        "text": "Microsoft Entra Domain Services for the production domain"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "An Enhanced Security Admin Environment uses a separate administrative forest for tier 0 accounts and systems. The production forest trusts the administrative forest, so administrators can manage production without their credentials living in the forest that users and workstations inhabit. An OU in the same forest does not create a security boundary. Entra Domain Services is a managed domain for applications, and a read-only domain controller improves branch authentication but stays in the same forest.\n\nExam tip: A forest, not an OU, is the AD DS security boundary that isolates tier 0.",
    "source": "Manage advanced features of AD DS — Implement ESAE forests",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 21,
    "domain": "security",
    "topic": "Security - Windows LAPS rotation after retrieval",
    "stem": "A help desk technician retrieves a Windows LAPS password to troubleshoot a server, then leaves for the day. The security team wants the password to change immediately after it is used, without waiting for the 30-day rotation interval. What should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "Delete the managed account and recreate it"
      },
      {
        "letter": "B",
        "text": "Configure the post-authentication action to reset the password"
      },
      {
        "letter": "C",
        "text": "Reduce the password age to one day for all servers"
      },
      {
        "letter": "D",
        "text": "Require the technician to reset the password manually after every use"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Windows LAPS supports post-authentication actions that run after a password is retrieved or used, including resetting the password and logging off the managed account. That gives one-time use without shortening the rotation interval for every device. A one-day maximum age still leaves a window, manual resets depend on technician discipline, and deleting the account breaks the managed local administrator design.\n\nExam tip: Post-authentication actions turn a retrieved LAPS password into a one-time credential.",
    "source": "Hardening Windows Server — Describe Local Password Administrator Solution",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security"
    ]
  },
  {
    "id": 22,
    "domain": "security",
    "topic": "Security - Group Policy ADMX and ADML language files",
    "stem": "You copy a third-party ADMX template into the Central Store but omit its language file. Group Policy Management Editor lists the vendor category but shows no settings beneath it. What should you add?",
    "options": [
      {
        "letter": "A",
        "text": "The template to the Default Domain Policy"
      },
      {
        "letter": "B",
        "text": "The matching ADML file in the en-US subfolder"
      },
      {
        "letter": "C",
        "text": "A copy of the ADMX file on every domain controller"
      },
      {
        "letter": "D",
        "text": "A WMI filter for the vendor product"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "ADMX files define categories and settings but contain no display strings; ADML files supply the language-specific names and descriptions. The editor reads them from PolicyDefinitions and its language subfolder, so an ADMX without the matching ADML renders an empty category. Copying the template to local stores or into a GPO does not supply the language resources, and a WMI filter affects scope, not rendering.\n\nExam tip: ADMX is the language-neutral structure; ADML is the language file the editor needs.",
    "source": "Implement Group Policy Objects - Define administrative templates",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 23,
    "domain": "security",
    "topic": "Security - Duplicate SPN breaks Kerberos",
    "stem": "A web application that uses Kerberos authentication starts failing after a server migration. Clients receive a ticket for the wrong account, and the service logs show that the target principal name is incorrect. What is the most likely cause?",
    "options": [
      {
        "letter": "A",
        "text": "The domain controller's clock is more than five minutes out of sync"
      },
      {
        "letter": "B",
        "text": "The service principal name is registered on more than one account"
      },
      {
        "letter": "C",
        "text": "The client is using NTLM instead of Kerberos"
      },
      {
        "letter": "D",
        "text": "The service account password has expired"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A duplicate service principal name lets the Key Distribution Center map the requested SPN to the wrong account, so the service cannot decrypt the ticket and reports a target principal name error. Clock skew usually produces a Kerberos error about time, an NTLM fallback would not produce this SPN error, and an expired password typically causes logon or ticket acquisition failures rather than a duplicate-name mapping.\n\nExam tip: Run `setspn -X` to find duplicate SPNs before rebuilding the service.",
    "source": "Create and manage Active Directory objects — Maintain Active Directory Domain Services domain controllers",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "ad-ds",
      "troubleshooting"
    ]
  },
  {
    "id": 24,
    "domain": "security",
    "topic": "Security - Advanced audit policy overridden by legacy settings",
    "stem": "An administrator configures advanced audit policy subcategories for logon events, but the security log still shows only the legacy category results. The advanced subcategory settings appear to be ignored. Which setting should be enabled?",
    "options": [
      {
        "letter": "A",
        "text": "Increase the maximum security log size"
      },
      {
        "letter": "B",
        "text": "Audit: Force audit policy subcategory settings to override audit policy category settings"
      },
      {
        "letter": "C",
        "text": "Audit: Shut down system immediately if unable to log security audits"
      },
      {
        "letter": "D",
        "text": "Clear the security log automatically when it is full"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Windows can apply either legacy category audit policy or advanced subcategory policy. The Force option makes the advanced subcategory settings authoritative, so the detailed logon subcategories take effect. Clearing the log or increasing its size affects retention, not which policy wins. Shutting down on audit failure is a availability control and does not resolve the policy conflict.\n\nExam tip: If advanced audit settings appear ignored, check the Force subcategory override option.",
    "source": "Understand Active Directory Group Policy security settings — Configure audit policy",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 25,
    "domain": "security",
    "topic": "Security - WDAC rollout in audit mode",
    "stem": "A regulated server estate must run only approved, signed applications. The team wants to measure the impact before blocking anything. Which rollout approach should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Enable AppLocker default-deny rules immediately"
      },
      {
        "letter": "B",
        "text": "Remove local administrator rights from all users"
      },
      {
        "letter": "C",
        "text": "Enable BitLocker on every server volume"
      },
      {
        "letter": "D",
        "text": "Deploy a Windows Defender Application Control policy in audit mode, review events, then enforce"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "WDAC can run in audit mode, where it records what would have been blocked without stopping execution. That produces the application inventory and publisher information needed to refine the policy before enforcement. AppLocker default-deny is a different control and would block immediately. Removing admin rights and enabling BitLocker improve security but do not restrict which applications can run.\n\nExam tip: WDAC audit mode is the safe way to build a signed-application allow list.",
    "source": "Manage Microsoft Defender for Endpoint — Explore Windows Defender Application Control and Device Guard",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 26,
    "domain": "security",
    "topic": "Security - Tiered administration architecture",
    "stem": "A bank wants to prevent a compromised help desk workstation from reaching domain controller credentials or management interfaces. Which combination best implements a tiered administrative model?",
    "options": [
      {
        "letter": "A",
        "text": "NTLM blocking on every workstation without changing administrative practice"
      },
      {
        "letter": "B",
        "text": "Tier 0, tier 1, and tier 2 administration with PAWs and network segmentation between tiers"
      },
      {
        "letter": "C",
        "text": "A single flat network with VLANs for each department"
      },
      {
        "letter": "D",
        "text": "One domain administrator account shared by the operations team"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A tiered model separates control of identity systems, servers and applications, and user devices. Administrators use a PAW appropriate to the tier, and firewall or network segmentation prevents lower-tier hosts from reaching higher-tier management interfaces. VLANs alone do not create an administrative boundary, shared accounts destroy accountability, and NTLM blocking helps authentication without isolating tier 0 paths.\n\nExam tip: Tiers are about control paths and credentials, not just VLAN labels.",
    "source": "Perform Windows Server secure administration — Define least privilege administration",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 27,
    "domain": "security",
    "topic": "Security - Group Policy Central Store location",
    "stem": "Administrators edit a custom administrative template from three different domain controllers. Each console shows a different set of settings, and the company wants one authoritative template store for the domain. What should you create?",
    "options": [
      {
        "letter": "A",
        "text": "A separate GPO for each administrative template"
      },
      {
        "letter": "B",
        "text": "A Central Store in the domain's SYSVOL PolicyDefinitions folder"
      },
      {
        "letter": "C",
        "text": "A PolicyDefinitions folder on each administrator's workstation"
      },
      {
        "letter": "D",
        "text": "A DFS namespace that hosts copies of the ADMX files"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "The Central Store is a PolicyDefinitions folder in SYSVOL that domain controllers and administrative consoles read instead of their local stores. SYSVOL replication keeps one copy consistent, so Group Policy Management Editor shows the same settings everywhere. Workstation stores are local and diverge over time, a DFS namespace does not integrate with the editor, and a GPO stores settings rather than templates. Copy both ADMX and ADML files into the store.\n\nExam tip: Domain-wide templates belong in the Central Store, not in local PolicyDefinitions folders.",
    "source": "Implement Group Policy Objects - Define GPO storage",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security"
    ]
  },
  {
    "id": 28,
    "domain": "security",
    "topic": "Security - Deny local logon for service accounts",
    "stem": "A service account runs a backup agent on member servers. The security team wants to ensure that a person who obtains the service account password cannot sign in interactively to a server. Which user right should include the service account?",
    "options": [
      {
        "letter": "A",
        "text": "Allow log on through Remote Desktop Services"
      },
      {
        "letter": "B",
        "text": "Back up files and directories"
      },
      {
        "letter": "C",
        "text": "Deny access to this computer from the network"
      },
      {
        "letter": "D",
        "text": "Deny log on locally"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Deny log on locally prevents the account from starting an interactive session at the console while still allowing the service to start and access local resources. Deny access from the network would break remote service dependencies. Allowing Remote Desktop would expand access, and Back up files and directories is a privilege the backup service may need, not a logon restriction.\n\nExam tip: Service accounts need service logon rights, not interactive or Remote Desktop logon rights.",
    "source": "Secure Windows Server user accounts — Configure user rights",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security"
    ]
  },
  {
    "id": 29,
    "domain": "security",
    "topic": "Security - BitLocker recovery key escrow in AD DS",
    "stem": "A company wants BitLocker recovery passwords for domain-joined servers stored in Active Directory so help desk staff can retrieve them. The AD schema has not been extended for BitLocker. What must be done first?",
    "options": [
      {
        "letter": "A",
        "text": "Publish the BitLocker network unlock certificate to every client"
      },
      {
        "letter": "B",
        "text": "Enable the AD Recycle Bin"
      },
      {
        "letter": "C",
        "text": "Raise the domain functional level to Windows Server 2016"
      },
      {
        "letter": "D",
        "text": "Extend the schema and configure the Store BitLocker recovery information in AD DS policy"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "BitLocker stores recovery information in AD DS only after the schema includes the BitLocker attributes and a policy tells the client to back up the recovery password. The schema extension is the prerequisite. The recycle bin helps recover deleted objects, the functional level is not the blocker, and network unlock is a separate feature for OS volumes rather than the escrow path for recovery passwords.\n\nExam tip: AD DS escrow needs both the schema extension and the backup policy.",
    "source": "Hardening Windows Server — Secure domain controllers",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 30,
    "domain": "security",
    "topic": "Security - Remove Everyone from SMB share permissions",
    "stem": "A file share was created with the default share permission Everyone: Full Control. The folder's NTFS permissions already grant the correct departmental groups Modify access. The security team wants least privilege at both layers. What should you do?",
    "options": [
      {
        "letter": "A",
        "text": "Remove NTFS permissions and rely on the share permission"
      },
      {
        "letter": "B",
        "text": "Change Everyone to Read and leave NTFS unchanged"
      },
      {
        "letter": "C",
        "text": "Add the departmental groups to the share with Full Control"
      },
      {
        "letter": "D",
        "text": "Remove Everyone and grant the departmental groups Change on the share"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Share permissions should grant only the access the departmental groups need, and Change is sufficient for normal read and write work. Removing Everyone closes the broad grant. Relying on the share alone discards the granular NTFS model, and granting Full Control on the share is broader than necessary even though NTFS would still restrict the effective access.\n\nExam tip: Tighten both layers: share Change for the group, NTFS Modify for the same group.",
    "source": "Manage Windows Server file servers — Configure SMB protocol",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 31,
    "domain": "security",
    "topic": "Security - Group Policy loopback processing mode",
    "stem": "A shared Remote Desktop Session Host must apply computer-linked restrictions to every user who signs in, but user settings from each user's own OU must still apply where the two do not conflict. Loopback processing is enabled on the session host's GPO. Which mode should you select?",
    "options": [
      {
        "letter": "A",
        "text": "Disabled"
      },
      {
        "letter": "B",
        "text": "Enforced"
      },
      {
        "letter": "C",
        "text": "Merge"
      },
      {
        "letter": "D",
        "text": "Replace"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Merge mode applies the user's normal GPOs first, then adds the loopback GPOs from the computer's OU; the computer's settings win only where they conflict. Replace mode discards the user's own GPO settings and applies only the loopback GPOs, which would lose department settings. Disabled turns loopback off, and Enforced is a link setting, not a loopback mode.\n\nExam tip: Merge keeps the user's own settings and adds computer policy; Replace uses the computer policy only.",
    "source": "Implement Group Policy Objects - Implement GPO scope and inheritance",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security"
    ]
  },
  {
    "id": 32,
    "domain": "security",
    "topic": "Security - Account lockout source investigation",
    "stem": "Several domain accounts lock out every morning at 08:00. The service desk unlocks the accounts, but the lockouts return the next day. Which event IDs should you correlate to find the source?",
    "options": [
      {
        "letter": "A",
        "text": "4625 and 4740"
      },
      {
        "letter": "B",
        "text": "4768 and 4769"
      },
      {
        "letter": "C",
        "text": "5136 and 5137"
      },
      {
        "letter": "D",
        "text": "4624 and 4634"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Event 4625 records a failed logon and includes the caller computer and logon type, while 4740 records an account lockout. Correlating them points to the device or service that is replaying an old credential. 4624 and 4634 are successful logon and logoff, 4768 and 4769 are Kerberos ticket events, and 5136 and 5137 are directory object change events.\n\nExam tip: 4740 tells you who locked out; 4625 on the source device tells you why.",
    "source": "Troubleshoot Active Directory — Troubleshoot hybrid authentication issues",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "security",
      "ad-ds",
      "troubleshooting"
    ]
  },
  {
    "id": 33,
    "domain": "security",
    "topic": "Security - Fine-grained password policy for administrators",
    "stem": "A domain password policy requires 12 characters and 90-day rotation. The security team wants domain administrator accounts to use 20 characters and rotate every 30 days, without changing the policy for standard users. What should you create?",
    "options": [
      {
        "letter": "A",
        "text": "A local security policy on each domain controller"
      },
      {
        "letter": "B",
        "text": "A new domain and trust"
      },
      {
        "letter": "C",
        "text": "A Group Policy Object linked to the Domain Controllers OU"
      },
      {
        "letter": "D",
        "text": "A password settings object applied to a global security group of administrators"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Fine-grained password policies are password settings objects that can be applied to a user or a global security group, overriding the domain password policy for those principals. A GPO linked to the Domain Controllers OU affects computer settings on the DCs, not the password policy of user accounts. A new domain is unnecessary, and local policy on a domain controller does not override domain account policy.\n\nExam tip: Password settings objects target users or global groups, not OUs.",
    "source": "Create and configure Group Policy Objects in Active Directory — Configure and apply a fine-grained password policy",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 34,
    "domain": "security",
    "topic": "Security - Read-only domain controller in an unsecured branch",
    "stem": "A branch office has no locked server room and only a low-bandwidth WAN link. The branch needs local authentication for file access, but the company does not want branch staff to be able to read the full directory database. What should you deploy?",
    "options": [
      {
        "letter": "A",
        "text": "A global catalog server with full replication"
      },
      {
        "letter": "B",
        "text": "A domain controller in a new child domain"
      },
      {
        "letter": "C",
        "text": "A member server running DNS only"
      },
      {
        "letter": "D",
        "text": "A read-only domain controller with a filtered attribute set and limited password caching"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A read-only domain controller holds a read-only copy of the directory, supports local authentication, and can limit which credentials are cached and which attributes are replicated. That reduces what a physical compromise exposes. A writable global catalog replicates the full database, a child domain adds administration without solving the physical risk, and a DNS-only member server cannot authenticate users against AD DS.\n\nExam tip: RODC is the branch-office answer when physical security is weak and WAN bandwidth is limited.",
    "source": "Deploy and manage Active Directory Domain Services domain controllers — Deploy Active Directory Domain Services domain controllers",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 35,
    "domain": "security",
    "topic": "Security - Tier 0 credential protection controls",
    "stem": "A security team wants to reduce the risk of tier 0 credential theft from administrative workstations. Which two controls should you implement? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "Dedicated privileged access workstations for tier 0 administration"
      },
      {
        "letter": "B",
        "text": "Windows Defender Credential Guard on administrative devices"
      },
      {
        "letter": "C",
        "text": "SMB 1.0 enabled for legacy tools"
      },
      {
        "letter": "D",
        "text": "A shared domain administrator account for the operations team"
      }
    ],
    "answers": [
      "A",
      "B"
    ],
    "explanation": "PAWs isolate tier 0 administration from email, browsing, and productivity software, and Credential Guard uses virtualization-based security to protect derived credentials on the device. Together they reduce both the exposure path and the value of a stolen secret. SMB 1.0 is obsolete and expands attack surface, and a shared administrator account removes accountability and makes credential rotation harder.\n\nExam tip: Pair a clean admin device with secret isolation; one control does not replace the other.",
    "source": "Hardening Windows Server — Configure Privileged Access Workstations",
    "level": "medium",
    "style": "multi",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 36,
    "domain": "security",
    "topic": "Security - Kerberoasting mitigation for service accounts",
    "stem": "A penetration test obtains service tickets for several SQL service accounts and cracks two of the passwords offline. The accounts are standard domain users with service principal names and RC4 encryption. Which change most directly reduces this risk?",
    "options": [
      {
        "letter": "A",
        "text": "Add the service accounts to Protected Users"
      },
      {
        "letter": "B",
        "text": "Increase the domain password minimum length to 14 characters"
      },
      {
        "letter": "C",
        "text": "Move the services to group managed service accounts and require AES"
      },
      {
        "letter": "D",
        "text": "Enable NTLM auditing on the domain controllers"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Kerberoasting requests service tickets and cracks them offline, so long, random machine-managed passwords and modern encryption remove the practical attack. A gMSA rotates a 240-character password automatically and supports AES. NTLM auditing is unrelated to Kerberos ticket encryption, Protected Users blocks NTLM but does not stop service ticket requests, and a 14-character minimum is weaker than a managed random secret.\n\nExam tip: Kerberoasting is defeated by gMSAs, AES, and monitoring for anomalous 4769 requests.",
    "source": "Understand Windows Server service accounts — Service account best practices",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 37,
    "domain": "security",
    "topic": "Security - AS-REP roasting preauthentication",
    "stem": "A penetration tester requests authentication service replies for several accounts without supplying a password, then cracks one response offline. Which account setting enabled this attack?",
    "options": [
      {
        "letter": "A",
        "text": "Account is trusted for unconstrained delegation"
      },
      {
        "letter": "B",
        "text": "Store password with reversible encryption"
      },
      {
        "letter": "C",
        "text": "Do not require Kerberos preauthentication"
      },
      {
        "letter": "D",
        "text": "Use DES encryption types for this account"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "When Kerberos preauthentication is not required, the domain controller returns an AS-REP encrypted with the account's key to anyone who asks, and an attacker can crack it offline. Reversible encryption and DES weaken storage or encryption but do not by themselves produce an unauthenticated AS-REP. Unconstrained delegation affects how a service can impersonate users, not whether an AS-REP is issued without preauthentication.\n\nExam tip: Find accounts with preauthentication disabled and enable it, then rotate their passwords.",
    "source": "Manage security in Active Directory — Locate problematic accounts",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 38,
    "domain": "security",
    "topic": "Security - Conditional forwarder requires recursion",
    "stem": "A DNS server that hosts only internal zones has recursion disabled for security. An administrator adds a conditional forwarder for a partner domain, but queries for partner names return Server Failure. Internal names still resolve. What is the most likely cause?",
    "options": [
      {
        "letter": "A",
        "text": "The server's root hints are stale"
      },
      {
        "letter": "B",
        "text": "The partner records have exceeded their TTL"
      },
      {
        "letter": "C",
        "text": "Recursion is disabled, so the server does not use forwarders"
      },
      {
        "letter": "D",
        "text": "The partner zone is signed with DNSSEC"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A DNS server uses forwarders and conditional forwarders only when recursion is enabled; with recursion disabled it answers from its own zones and returns failure for everything else. DNSSEC signing does not stop forwarding, root hints matter only for iterative resolution, and TTL expiry affects caching, not the ability to forward. Re-enable recursion or place the partner zone on a server that can resolve it.\n\nExam tip: No recursion, no forwarders.",
    "source": "Implement Windows Server DNS - Implement DNS forwarding",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 39,
    "domain": "security",
    "topic": "Security - DHCP failover mode selection",
    "stem": "Two DHCP servers in one datacentre must serve the same 20 scopes, both must answer client requests, and either server must keep leasing if the other fails. The team wants automatic replication of scope settings and leases. Which failover mode should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "Load balance mode"
      },
      {
        "letter": "B",
        "text": "Hot standby mode"
      },
      {
        "letter": "C",
        "text": "Split scope with exclusions on each server"
      },
      {
        "letter": "D",
        "text": "Two independent scopes with reservations"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Load balance mode makes both servers active for the same scopes and divides requests by a ratio, with leases replicated so either can take over. Hot standby keeps one server active and the other waiting, which suits a standby site rather than two active servers. Split scope and independent scopes require manual coordination and provide no automatic lease replication.\n\nExam tip: Both servers answering means load balance; one server waiting means hot standby.",
    "source": "Deploy and manage DHCP - Select DHCP high availability options",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "security"
    ]
  },
  {
    "id": 40,
    "domain": "security",
    "topic": "Security - Group Policy link precedence and enforcement",
    "stem": "A GPO linked to the domain sets the legal notice caption. A GPO linked to the Workstations OU sets a different caption, and workstations must always show the domain caption even if an administrator blocks inheritance on the OU. What should you do?",
    "options": [
      {
        "letter": "A",
        "text": "Set the OU GPO link to Block Inheritance"
      },
      {
        "letter": "B",
        "text": "Move the workstation accounts to a child OU"
      },
      {
        "letter": "C",
        "text": "Remove Authenticated Users from the OU GPO"
      },
      {
        "letter": "D",
        "text": "Set the domain GPO link to Enforced"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Links apply in local, site, domain, and OU order, so the closest link normally wins. Marking the domain link Enforced makes it take precedence over conflicting links at every lower level and over Block Inheritance. Blocking inheritance on the OU would not make the domain GPO win, moving accounts deeper still lets the closest link win, and changing security filtering on the OU GPO does not change link precedence.\n\nExam tip: Enforced overrides both link order and Block Inheritance.",
    "source": "Create and configure Group Policy Objects in Active Directory - Implement Group Policy Object scope and inheritance",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security"
    ]
  },
  {
    "id": 41,
    "domain": "security",
    "topic": "Security - Disable SMB1 protocol",
    "stem": "A vulnerability scan reports that SMB 1.0 is enabled on several Windows Server 2022 member servers. No legacy devices require it. Which command removes the feature?",
    "options": [
      {
        "letter": "A",
        "text": "Set-SmbServerConfiguration -EnableSMB2Protocol $false"
      },
      {
        "letter": "B",
        "text": "Set-NetFirewallProfile -Enabled False"
      },
      {
        "letter": "C",
        "text": "Disable-WindowsOptionalFeature -Online -FeatureName SMB1Protocol"
      },
      {
        "letter": "D",
        "text": "Remove-WindowsFeature -Name File-Services"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "SMB 1.0 is a Windows optional feature. Disabling SMB1Protocol removes the server and client components after a restart. Turning off the firewall weakens the host, removing File-Services removes the file server role rather than the protocol, and disabling SMB2 would make the server less compatible without addressing SMB1.\n\nExam tip: Disable the SMB1Protocol optional feature, then confirm with Get-WindowsOptionalFeature.",
    "source": "Hardening Windows Server — Secure SMB traffic",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 42,
    "domain": "security",
    "topic": "Security - Group Policy WMI filter for hardware targeting",
    "stem": "A power-management GPO must apply only to portable computers, which are identified by chassis type. The computers are spread across several OUs, and you do not want to move them or create a group for each model. What should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "Loopback processing in merge mode"
      },
      {
        "letter": "B",
        "text": "A WMI filter on the GPO"
      },
      {
        "letter": "C",
        "text": "Item-level targeting in a preference item"
      },
      {
        "letter": "D",
        "text": "A security filter containing Domain Computers"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A WMI filter is a query, usually against Win32_ComputerSystem in root\\cimv2, that the client evaluates before applying the GPO; filtering on ChassisTypes selects portables wherever they are. Item-level targeting applies only to Group Policy Preferences items, not to policy settings. Domain Computers includes every machine, and loopback changes how user settings are scoped, not which hardware receives computer policy.\n\nExam tip: WMI filters target hardware or operating-system attributes; security filters target AD principals.",
    "source": "Create and configure Group Policy Objects in Active Directory - Define domain-based Group Policy Objects",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security"
    ]
  },
  {
    "id": 43,
    "domain": "security",
    "topic": "Security - Service account logon rights",
    "stem": "A custom application runs under a dedicated domain service account on three servers. Administrators must prevent anyone who knows the password from signing in at the console or over Remote Desktop. Which user rights should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "Log on as a service, plus deny log on locally and deny log on through Remote Desktop Services"
      },
      {
        "letter": "B",
        "text": "Allow log on locally and allow log on through Remote Desktop Services"
      },
      {
        "letter": "C",
        "text": "Deny access to this computer from the network only"
      },
      {
        "letter": "D",
        "text": "Log on as a batch job only"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "The service needs the Log on as a service right to start, and the two Deny rights prevent interactive console and Remote Desktop sessions without blocking service operation. Granting local or Remote Desktop logon expands exposure. Denying network access can break the application's own remote connections, and batch logon is for scheduled tasks rather than a Windows service.\n\nExam tip: Give the service the service logon right and deny the human logon paths.",
    "source": "Secure Windows Server user accounts — Configure user rights",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security"
    ]
  },
  {
    "id": 44,
    "domain": "security",
    "topic": "Security - Defender onboarding package mismatch",
    "stem": "Windows Servers show as onboarded in local policy, but the Microsoft Defender portal reports them as inactive. The servers can reach the internet, and the Defender services are running. What should you check first?",
    "options": [
      {
        "letter": "A",
        "text": "That the onboarding package was generated for the same tenant and has not expired"
      },
      {
        "letter": "B",
        "text": "That tamper protection is disabled"
      },
      {
        "letter": "C",
        "text": "That the servers are removed from Intune"
      },
      {
        "letter": "D",
        "text": "That SMB 1.0 is enabled"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Defender for Endpoint onboarding packages are tenant-specific and can expire. A package from another tenant, or an old package, lets the local configuration appear present while the device cannot register with the correct workspace. Tamper protection should stay enabled, removing the device from Intune does not fix the Defender workspace identity, and SMB 1.0 is unrelated to Defender telemetry.\n\nExam tip: An onboarding blob is tied to one tenant; re-download it when the portal shows no heartbeat.",
    "source": "Manage Microsoft Defender for Endpoint — Explore Microsoft Defender for Endpoint",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 45,
    "domain": "security",
    "topic": "Security - Outbound update access with firewall enabled",
    "stem": "A hardened server has Windows Defender Firewall enabled with all inbound ports closed. The server must download updates from Microsoft, but outbound traffic is currently blocked. What should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "Disable the firewall profile"
      },
      {
        "letter": "B",
        "text": "Create an outbound allow rule for the update endpoints in the active profile"
      },
      {
        "letter": "C",
        "text": "Open inbound TCP 445"
      },
      {
        "letter": "D",
        "text": "Add a static route to the internet"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Outbound rules control traffic initiated by the server. An allow rule scoped to the update service endpoints and ports lets the server download updates while keeping inbound exposure closed. Disabling the firewall removes all protection, opening inbound SMB creates a new attack surface, and a static route does not override a firewall deny.\n\nExam tip: For server egress, allow the destination and port outbound; do not open inbound ports.",
    "source": "Manage Microsoft Defender in Windows client — Manage Windows Defender Firewall",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security"
    ]
  },
  {
    "id": 46,
    "domain": "security",
    "topic": "Security - Jump server for remote administration",
    "stem": "Administrators need to manage servers in a protected network from home. The company wants a single controlled entry point with MFA, session logging, and no direct RDP exposure. Which design should you recommend?",
    "options": [
      {
        "letter": "A",
        "text": "A hardened jump server in a management VLAN, protected by MFA and session recording"
      },
      {
        "letter": "B",
        "text": "A read-only domain controller in the perimeter network"
      },
      {
        "letter": "C",
        "text": "Publish RDP on each domain controller through the internet firewall"
      },
      {
        "letter": "D",
        "text": "Let administrators use their daily laptops with Credential Guard"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A jump server centralises administrative access in a hardened host on a management network, with MFA and session logging, and removes direct RDP exposure from individual servers. Publishing RDP on domain controllers is especially dangerous. A daily laptop remains an untrusted endpoint even with Credential Guard, and a read-only domain controller is a directory service, not an administrative gateway.\n\nExam tip: Centralise admin ingress on a hardened jump host; do not expose each server.",
    "source": "Perform Windows Server secure administration — Use jump servers",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "security"
    ]
  },
  {
    "id": 47,
    "domain": "security",
    "topic": "Security - SMB hardening controls",
    "stem": "A security baseline requires stronger SMB traffic on a new file server. Which two controls should you enable? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "Require SMB signing"
      },
      {
        "letter": "B",
        "text": "Require SMB encryption for the shares that hold sensitive data"
      },
      {
        "letter": "C",
        "text": "Enable SMB 1.0 for older scanners"
      },
      {
        "letter": "D",
        "text": "Allow guest access to the finance share"
      }
    ],
    "answers": [
      "A",
      "B"
    ],
    "explanation": "SMB signing protects packet integrity and helps prevent relay and tampering attacks, while SMB encryption protects the payload in transit for sensitive shares. Both are native SMB 3.x capabilities. Enabling SMB 1.0 reintroduces an obsolete protocol with known weaknesses, and guest access removes individual accountability and access control.\n\nExam tip: Signing for integrity, encryption for confidentiality, and no SMB 1.0 or guest access.",
    "source": "Hardening Windows Server — Secure SMB traffic",
    "level": "medium",
    "style": "multi",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 48,
    "domain": "security",
    "topic": "Security - KRBTGT reset after domain compromise",
    "stem": "A domain administrator account was compromised and the attacker may have obtained a Kerberos golden ticket. The incident team has removed the attacker's access. What must be done to invalidate existing golden tickets?",
    "options": [
      {
        "letter": "A",
        "text": "Reset the krbtgt password once and restart the domain controllers"
      },
      {
        "letter": "B",
        "text": "Disable the AD Recycle Bin"
      },
      {
        "letter": "C",
        "text": "Reboot every member server"
      },
      {
        "letter": "D",
        "text": "Reset the krbtgt password twice, allowing replication between resets"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A golden ticket is signed with the krbtgt key, so the key must change. Because AD DS keeps the previous krbtgt password for compatibility, a single reset leaves tickets signed with the old key valid. Resetting twice, with replication in between, removes both the current and previous keys. Rebooting servers or changing the recycle bin does not invalidate the ticket-signing key.\n\nExam tip: Golden ticket recovery requires two krbtgt resets separated by replication.",
    "source": "Troubleshoot Active Directory — Recover the AD DS database",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 49,
    "domain": "security",
    "topic": "Security - DCSync replication permission abuse",
    "stem": "A penetration test reports that a non-domain-controller service account can replicate directory changes, allowing it to extract password hashes with DCSync. Which action should you take?",
    "options": [
      {
        "letter": "A",
        "text": "Disable Kerberos preauthentication for all users"
      },
      {
        "letter": "B",
        "text": "Add the account to Protected Users"
      },
      {
        "letter": "C",
        "text": "Enable NTLM on the domain controllers"
      },
      {
        "letter": "D",
        "text": "Remove unnecessary DS-Replication-Get-Changes-All permissions and monitor event 4662"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "DCSync abuses the directory replication rights normally held by domain controllers. Removing those rights from ordinary accounts closes the path, and monitoring event 4662 for replication access helps detect future abuse. Disabling preauthentication weakens Kerberos, Protected Users does not remove replication permissions, and enabling NTLM adds another weak protocol rather than reducing the exposure.\n\nExam tip: Replication rights are tier 0 permissions; audit who holds DS-Replication-Get-Changes-All.",
    "source": "Manage security in Active Directory — Locate problematic accounts",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 50,
    "domain": "security",
    "topic": "Security - SYSVOL replication failure after GPO change",
    "stem": "A new Group Policy Object applies in the main office but not in a branch office. The branch domain controller shows SYSVOL as shared, but the policy folder is missing. DFS Replication health reports a backlog. What should you do?",
    "options": [
      {
        "letter": "A",
        "text": "Raise the domain functional level"
      },
      {
        "letter": "B",
        "text": "Restart the Netlogon service on every client"
      },
      {
        "letter": "C",
        "text": "Investigate DFS Replication health and event 2213, then resume or rebuild replication"
      },
      {
        "letter": "D",
        "text": "Delete and recreate the SYSVOL share"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "SYSVOL is replicated by DFS Replication in modern domains. A backlog and event 2213 indicate that replication is paused, waiting, or in an error state, so the policy folder has not arrived at the branch. Restarting clients does not move data, deleting the share damages the replicated content, and raising the functional level does not repair replication.\n\nExam tip: GPO content travels through SYSVOL replication; check DFSR before touching the GPO.",
    "source": "Troubleshoot Active Directory — Recover SYSVOL",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "ad-ds",
      "troubleshooting"
    ]
  },
  {
    "id": 51,
    "domain": "security",
    "topic": "Security - Administrative forest boundary",
    "stem": "A company wants a hard security boundary between its production user accounts and its tier 0 administrator accounts, with a separate set of domain controllers and a one-way trust. Which design meets the requirement?",
    "options": [
      {
        "letter": "A",
        "text": "Microsoft Entra Domain Services for the production domain"
      },
      {
        "letter": "B",
        "text": "A single forest with an organizational unit for administrators"
      },
      {
        "letter": "C",
        "text": "Multiple domains in one forest"
      },
      {
        "letter": "D",
        "text": "A separate administrative forest with a one-way trust and dedicated PAWs"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A separate forest creates a true AD DS security boundary, so compromise of the production forest does not automatically expose tier 0 credentials. A one-way trust lets the administrative forest manage production while production cannot reach back into the administrative forest. An OU or an additional domain in the same forest shares the forest boundary. Entra Domain Services is a managed application domain, not an administrative isolation boundary.\n\nExam tip: Forest equals security boundary; OU and domain do not.",
    "source": "Manage advanced features of AD DS — Implement ESAE forests",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 52,
    "domain": "security",
    "topic": "Security - Password spray defence",
    "stem": "An attacker tries one common password against thousands of accounts, staying below the account lockout threshold. The company uses on-premises AD DS and Microsoft 365. Which control most directly blocks the use of common passwords in this pattern?",
    "options": [
      {
        "letter": "A",
        "text": "Raise the lockout threshold to 50 attempts"
      },
      {
        "letter": "B",
        "text": "Disable password expiration for all users"
      },
      {
        "letter": "C",
        "text": "Enable NTLM authentication"
      },
      {
        "letter": "D",
        "text": "Deploy Microsoft Entra Password Protection with a custom banned password list"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Password spray succeeds by trying a few common passwords across many accounts, so lockout thresholds alone are a poor defence. Microsoft Entra Password Protection can evaluate passwords against the global and custom banned lists on-premises, preventing users from setting the passwords the attacker is spraying. Raising the threshold makes spraying easier, removing expiration does not block common passwords, and enabling NTLM adds a weak authentication path.\n\nExam tip: Spray defence is about banning weak passwords and adding MFA, not just lockout counts.",
    "source": "Manage security controls for identity and access — Implement password protection",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security"
    ]
  },
  {
    "id": 53,
    "domain": "security",
    "topic": "Security - DHCP reservation versus exclusion",
    "stem": "A label printer must always receive the same IPv4 address from DHCP. The address is inside an active scope range, is not in use, and must not be leased to any other device. What should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "A longer lease duration for the scope"
      },
      {
        "letter": "B",
        "text": "A reservation that binds the address to the printer's MAC address"
      },
      {
        "letter": "C",
        "text": "An exclusion range that contains the address"
      },
      {
        "letter": "D",
        "text": "A DHCP policy filtered by vendor class"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A reservation ties a specific address to a client identifier, normally the MAC address, so the printer always receives that address and the server does not offer it to another client. An exclusion removes the address from the pool but never delivers it to the printer. A vendor-class policy changes settings for matching clients, and lease duration affects renewal, not address ownership.\n\nExam tip: A reservation assigns the address; an exclusion only withholds it.",
    "source": "Deploy and manage DHCP - Configure DHCP scopes",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security"
    ]
  },
  {
    "id": 54,
    "domain": "security",
    "topic": "Security - On-premises Entra Password Protection deployment",
    "stem": "A company wants Microsoft Entra Password Protection to block weak passwords in on-premises AD DS, not only in the cloud. Which components must be deployed?",
    "options": [
      {
        "letter": "A",
        "text": "The Password Protection proxy service and a domain controller agent in each forest"
      },
      {
        "letter": "B",
        "text": "A read-only domain controller in every site"
      },
      {
        "letter": "C",
        "text": "The Azure Arc connected machine agent on each domain controller"
      },
      {
        "letter": "D",
        "text": "Only the Microsoft Entra Connect sync client"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "On-premises password protection uses a proxy service that communicates with Microsoft and a domain controller agent that enforces the policy during password changes. The forest must also be registered with Entra ID. Entra Connect synchronises identities but does not enforce the banned-password policy on-premises. A read-only domain controller and the Arc agent do not provide the password filter.\n\nExam tip: Proxy for connectivity, DC agent for enforcement, forest registration for the policy.",
    "source": "Manage security controls for identity and access — Implement password protection",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "hybrid"
    ]
  },
  {
    "id": 55,
    "domain": "security",
    "topic": "Security - Firewall dropped packet logging",
    "stem": "An administrator suspects that Windows Defender Firewall is silently dropping traffic to a new application. The application vendor needs evidence of the dropped packets. What should you enable?",
    "options": [
      {
        "letter": "A",
        "text": "Audit logon events"
      },
      {
        "letter": "B",
        "text": "Windows Defender Firewall default inbound action to Allow"
      },
      {
        "letter": "C",
        "text": "SMB signing on the server"
      },
      {
        "letter": "D",
        "text": "Dropped packet logging for the active firewall profile"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Windows Defender Firewall can write dropped and allowed packets to a log file for the active profile. The log shows the source, destination, port, and action, which is the evidence the vendor needs. Changing the default inbound action to Allow disables the protection, SMB signing is unrelated, and logon auditing records authentication rather than network drops.\n\nExam tip: Turn on dropped packet logging, reproduce the failure, then read the firewall log.",
    "source": "Manage Microsoft Defender in Windows client — Manage Windows Defender Firewall",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 56,
    "domain": "security",
    "topic": "Security - BitLocker network unlock failure",
    "stem": "A server configured for BitLocker network unlock prompts for the recovery password after every reboot. The certificate was issued, but the server cannot unlock automatically. What should you verify?",
    "options": [
      {
        "letter": "A",
        "text": "That SMB 1.0 is enabled"
      },
      {
        "letter": "B",
        "text": "That the recovery password is disabled"
      },
      {
        "letter": "C",
        "text": "That the network unlock certificate is deployed to the clients and the domain controllers, with the correct OIDs and trust"
      },
      {
        "letter": "D",
        "text": "That the TPM is cleared"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Network unlock uses a certificate-based protector and a DNS record so the client can find a domain controller that holds the unlock key. The certificate must include the BitLocker network unlock OIDs and be trusted by both sides. Clearing the TPM removes the protector, SMB 1.0 is unrelated, and disabling the recovery password removes a fallback rather than enabling unlock.\n\nExam tip: Network unlock needs the certificate on the client and DCs plus working DNS.",
    "source": "Hardening Windows Server — Secure domain controllers",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 57,
    "domain": "security",
    "topic": "Security - DNS split-horizon design",
    "stem": "Contoso uses contoso.com for internal AD-integrated DNS and for public web services. Internal clients must resolve internal host records, internet clients must see only public records, and Azure IaaS VMs must use the same internal namespace. Which design should you implement?",
    "options": [
      {
        "letter": "A",
        "text": "Split-horizon DNS with separate internal and public zones"
      },
      {
        "letter": "B",
        "text": "A stub zone on the internal servers for contoso.com"
      },
      {
        "letter": "C",
        "text": "Conditional forwarders from the public provider to the internal servers"
      },
      {
        "letter": "D",
        "text": "One zone hosted by the public provider and replicated to domain controllers"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Split-horizon DNS keeps two authoritative copies of the same name: an internal zone with private records and an external zone with public records only. Internal resolvers query the internal copy, and internet resolvers query the public copy, so private names never leak. A stub zone only delegates to another server, public-to-internal forwarding would expose internal records, and a single shared zone publishes private data.\n\nExam tip: Same name, two views: an internal zone for staff and a public zone for the internet.",
    "source": "Implement DNS for Windows Server IaaS VMs - Implement split-horizon DNS in Azure",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "security",
      "hybrid"
    ]
  },
  {
    "id": 58,
    "domain": "security",
    "topic": "Security - Privileged access controls",
    "stem": "A company wants to reduce standing administrative access to Microsoft 365 and Azure. Which two controls should you implement? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "Privileged Identity Management with time-bound activation and approval"
      },
      {
        "letter": "B",
        "text": "Dedicated privileged access workstations for administrative tasks"
      },
      {
        "letter": "C",
        "text": "A shared global administrator account for the operations team"
      },
      {
        "letter": "D",
        "text": "Permanent assignment of the Global Administrator role to every administrator"
      }
    ],
    "answers": [
      "A",
      "B"
    ],
    "explanation": "PIM removes standing assignments by requiring eligible users to activate a role for a limited time, with approval, MFA, and justification. PAWs keep administrative sessions on hardened devices separated from email and browsing. A shared account removes accountability, and permanent Global Administrator assignments create exactly the standing access the programme is trying to eliminate.\n\nExam tip: Just-in-time activation plus a clean admin device addresses both standing rights and credential exposure.",
    "source": "Manage security controls for identity and access — Configure Privileged Identity Management",
    "level": "medium",
    "style": "multi",
    "tags": [
      "security"
    ]
  },
  {
    "id": 59,
    "domain": "security",
    "topic": "Security - Entra Connect AD DS connector account rights",
    "stem": "A security review finds that the Microsoft Entra Connect sync account is a member of Domain Admins. The team wants the sync service to keep working with the least privilege. What should you do?",
    "options": [
      {
        "letter": "A",
        "text": "Replace it with the built-in Administrator account"
      },
      {
        "letter": "B",
        "text": "Use a dedicated AD DS connector account with only the directory replication and password reset rights that sync requires"
      },
      {
        "letter": "C",
        "text": "Disable the account and switch to Cloud Sync without planning"
      },
      {
        "letter": "D",
        "text": "Leave the account in Domain Admins and enable MFA for it"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Entra Connect needs an AD DS connector account with narrowly scoped rights, such as directory replication and password reset for password writeback, rather than domain-wide administrative membership. A dedicated account limits the blast radius if the sync server is compromised. Domain Admins and the built-in Administrator are far broader, and disabling sync without a migration plan breaks hybrid identity.\n\nExam tip: The sync connector account should be powerful over replication, not a Domain Admin.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 60,
    "domain": "security",
    "topic": "Security - Conditional Access for hybrid joined devices",
    "stem": "A company wants only corporate Windows PCs that are joined to both AD DS and Microsoft Entra ID to reach Microsoft 365, while personal devices are blocked. Which Conditional Access grant should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "Block all Windows devices"
      },
      {
        "letter": "B",
        "text": "Require a hybrid Microsoft Entra joined device"
      },
      {
        "letter": "C",
        "text": "Require multifactor authentication only"
      },
      {
        "letter": "D",
        "text": "Require a compliant device only"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "The hybrid Microsoft Entra joined device grant evaluates the device's join state and allows only devices registered through the hybrid join process. MFA alone does not distinguish corporate from personal hardware, and compliance can be achieved by a personal device that meets the policy. Blocking all Windows devices would also block the corporate estate.\n\nExam tip: To require domain plus cloud join, use the hybrid join grant, not just compliance.",
    "source": "Implement hybrid identity with Windows Server — Plan for Microsoft Entra integration",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "hybrid"
    ]
  },
  {
    "id": 61,
    "domain": "security",
    "topic": "Security - DNSSEC trust anchor mismatch",
    "stem": "You sign an internal zone with DNSSEC and distribute a trust anchor to the domain controllers. Clients now receive SERVFAIL for every name in the zone, although the zone loads and answers queries that carry the DO bit. What should you check first?",
    "options": [
      {
        "letter": "A",
        "text": "That the SOA minimum TTL is increased"
      },
      {
        "letter": "B",
        "text": "That recursion is disabled on the clients"
      },
      {
        "letter": "C",
        "text": "That the trust anchor matches the zone's key-signing key"
      },
      {
        "letter": "D",
        "text": "That zone transfers are allowed to all servers"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A validating resolver marks a signed answer bogus when it cannot build a chain from a trust anchor or DS record to the zone's key-signing key, and it returns SERVFAIL. A stale or mismatched trust anchor therefore breaks every name in the zone while the zone itself remains healthy. Zone transfer permissions affect secondaries, the SOA TTL affects caching, and client recursion is not the validator's trust decision.\n\nExam tip: SERVFAIL on a signed zone usually means the trust anchor or DS chain is wrong, not the records.",
    "source": "Secure Windows Server DNS - Implement DNSSEC",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "security",
      "ad-ds",
      "troubleshooting"
    ]
  },
  {
    "id": 62,
    "domain": "security",
    "topic": "Security - Defender live response containment",
    "stem": "An analyst suspects a server is communicating with a command-and-control host, but the business needs the server to remain powered on for memory capture. Which Defender for Endpoint action should the analyst take?",
    "options": [
      {
        "letter": "A",
        "text": "Remove the device from the tenant"
      },
      {
        "letter": "B",
        "text": "Run a full antivirus scan and wait"
      },
      {
        "letter": "C",
        "text": "Isolate the device through live response, then collect the investigation package"
      },
      {
        "letter": "D",
        "text": "Wipe the device immediately"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Live response can isolate a device from the network while leaving it powered on and manageable, and the investigation package collects volatile evidence such as memory and running processes. A full scan may take too long and does not contain the host, wiping destroys the evidence, and offboarding removes the management channel and telemetry.\n\nExam tip: Contain first with network isolation, then collect volatile evidence before remediation.",
    "source": "Manage Microsoft Defender for Endpoint — Examine key capabilities of Microsoft Defender for Endpoint",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 63,
    "domain": "security",
    "topic": "Security - Windows Hello cloud Kerberos trust",
    "stem": "Contoso has Microsoft Entra hybrid joined Windows 11 devices and on-premises AD DS. The company wants Windows Hello for Business to sign users in to on-premises resources without AD FS, without an enterprise PKI, and without inbound firewall ports. Which trust model should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Certificate trust"
      },
      {
        "letter": "B",
        "text": "Key trust with AD FS"
      },
      {
        "letter": "C",
        "text": "Password hash synchronization"
      },
      {
        "letter": "D",
        "text": "Cloud Kerberos trust"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Cloud Kerberos trust uses Microsoft Entra ID to issue a partial Kerberos ticket-granting ticket for Windows Hello for Business, so devices can obtain on-premises tickets without line of sight to a domain controller and without PKI or AD FS. Certificate trust needs an enterprise CA, key trust with AD FS needs federation infrastructure, and password hash synchronization is a sign-in method, not a Windows Hello trust model.\n\nExam tip: No PKI, no AD FS, no inbound ports points to cloud Kerberos trust.",
    "source": "Manage security controls for identity and access - Passwordless authentication options for Microsoft Entra ID",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "hybrid"
    ]
  },
  {
    "id": 64,
    "domain": "security",
    "topic": "Security - Windows LAPS encrypted password retrieval",
    "stem": "Windows LAPS is configured to store an encrypted password in AD DS. A technician can read the password attribute but receives a decryption error. What should you check?",
    "options": [
      {
        "letter": "A",
        "text": "That the device is Entra joined"
      },
      {
        "letter": "B",
        "text": "That the technician has the Read password permission and access to the LAPS encryption key"
      },
      {
        "letter": "C",
        "text": "That the technician is a domain administrator"
      },
      {
        "letter": "D",
        "text": "That SMB 1.0 is enabled on the domain controller"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "An encrypted Windows LAPS password in AD DS requires the reader to have both the right to read the password attribute and the right to access the encryption key stored in the directory. Domain Admin membership is broader than needed but may still lack the explicit key permission if it was customised. SMB 1.0 and the device's join type do not decrypt the stored secret.\n\nExam tip: Encrypted LAPS needs two permissions: read the password and read the key.",
    "source": "Hardening Windows Server — Describe Local Password Administrator Solution",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "security",
      "ad-ds",
      "troubleshooting"
    ]
  },
  {
    "id": 65,
    "domain": "security",
    "topic": "Security - Just-in-time VM access",
    "stem": "A Windows Server VM in Azure has RDP open to the internet so contractors can connect. The security team wants to close the port except during approved support windows. Which approach should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Disable Windows Defender Firewall inside the VM"
      },
      {
        "letter": "B",
        "text": "Enable just-in-time VM access and request time-bound access for the support window"
      },
      {
        "letter": "C",
        "text": "Assign a public IP address to every contractor"
      },
      {
        "letter": "D",
        "text": "Leave RDP open and rely on a strong password"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Just-in-time VM access in Microsoft Defender for Cloud keeps the management port closed by default and opens it only for an approved request, for a limited time and from an approved source. That removes persistent internet exposure. A strong password does not close the port, disabling the guest firewall weakens the VM, and giving every contractor a public IP increases exposure.\n\nExam tip: JIT replaces always-open management ports with time-bound, audited access.",
    "source": "Administer and manage Windows Server IaaS Virtual Machine remotely — Configure just-in-time administration",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "security",
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 66,
    "domain": "identity",
    "topic": "Identity - AD DS forest security boundary",
    "stem": "A company plans to delegate administration of different business units while keeping a single set of user accounts. An architect asks which Active Directory Domain Services boundary provides the strongest security isolation. Which boundary should the architect choose?",
    "options": [
      {
        "letter": "A",
        "text": "The site"
      },
      {
        "letter": "B",
        "text": "The forest"
      },
      {
        "letter": "C",
        "text": "The domain"
      },
      {
        "letter": "D",
        "text": "The organizational unit"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "The forest is the AD DS security boundary: every domain in a forest shares the same schema, configuration, and global catalog, and a forest-wide compromise can affect all domains. A domain is an administrative and replication boundary, not a hard security boundary. Organizational units delegate permissions within a domain, and sites map to network topology for replication and authentication, not security isolation.\n\nExam tip: Forest equals security boundary; domain and OU are administrative boundaries.",
    "source": "Deploy and manage Active Directory Domain Services domain controllers — Define Active Directory Domain Services forests and domains",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "ad-ds",
      "security"
    ]
  },
  {
    "id": 67,
    "domain": "identity",
    "topic": "Identity - Domain Naming Master for new domain",
    "stem": "An administrator must add a new child domain to an existing forest. The operation fails because the required operations master is offline. Which FSMO role must be available?",
    "options": [
      {
        "letter": "A",
        "text": "PDC Emulator"
      },
      {
        "letter": "B",
        "text": "RID Master"
      },
      {
        "letter": "C",
        "text": "Domain Naming Master"
      },
      {
        "letter": "D",
        "text": "Infrastructure Master"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "The Domain Naming Master, which is forest-wide, controls the addition and removal of domains and application partitions. If it is unavailable, the wizard cannot create the child domain. The RID Master allocates relative identifiers for new security principals, the Infrastructure Master updates cross-domain references, and the PDC Emulator handles time and password replication priorities.\n\nExam tip: Adding or removing a domain is a Domain Naming Master operation.",
    "source": "Manage AD DS domain controllers and FSMO roles — Manage AD DS operations masters",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "ad-ds"
    ]
  },
  {
    "id": 68,
    "domain": "identity",
    "topic": "Identity - RID Master pool exhaustion",
    "stem": "Administrators cannot create new user accounts in one domain. Event 16645 reports that the RID pool is exhausted, and the domain controller holding the RID Master role is unreachable. What should you do?",
    "options": [
      {
        "letter": "A",
        "text": "Raise the domain functional level"
      },
      {
        "letter": "B",
        "text": "Seize the Schema Master role"
      },
      {
        "letter": "C",
        "text": "Restart the global catalog"
      },
      {
        "letter": "D",
        "text": "Restore the RID Master or seize the role to a healthy domain controller"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "The RID Master issues blocks of relative identifiers to each domain controller. When its pool is exhausted and the role holder cannot be reached, new security principals cannot be created. Restoring the role holder or seizing the role to a healthy DC restores allocation. The Schema Master controls schema changes, the global catalog affects searches and logon, and the functional level does not create RIDs.\n\nExam tip: RID pool exhaustion blocks new accounts; repair or seize the RID Master.",
    "source": "Manage AD DS domain controllers and FSMO roles — Manage AD DS operations masters",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "ad-ds",
      "troubleshooting"
    ]
  },
  {
    "id": 69,
    "domain": "identity",
    "topic": "Identity - Infrastructure Master placement",
    "stem": "A forest has multiple domains. The Infrastructure Master is hosted on a domain controller that is also a global catalog server, and administrators report stale cross-domain group membership. What should you do?",
    "options": [
      {
        "letter": "A",
        "text": "Seize the Schema Master role"
      },
      {
        "letter": "B",
        "text": "Move the Infrastructure Master to a domain controller that is not a global catalog server"
      },
      {
        "letter": "C",
        "text": "Move the PDC Emulator to the same server"
      },
      {
        "letter": "D",
        "text": "Disable the global catalog on every domain controller"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "The Infrastructure Master updates references to objects in other domains. When it runs on a global catalog server, it does not perform those updates because the global catalog already holds a partial copy of every object. Moving the role to a non-global-catalog DC restores the update behaviour, unless every DC in the domain is a global catalog server, in which case the placement does not matter.\n\nExam tip: Infrastructure Master and global catalog should not share a DC unless all DCs are GCs.",
    "source": "Manage AD DS domain controllers and FSMO roles — Manage the AD DS Global Catalog role",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "ad-ds"
    ]
  },
  {
    "id": 70,
    "domain": "identity",
    "topic": "Identity - AD replication error 1311",
    "stem": "A branch domain controller has not received directory changes for two days. The repadmin output reports error 1311, \"the replication configuration information does not exist.\" What should you check first?",
    "options": [
      {
        "letter": "A",
        "text": "The site links, connection objects, and whether the KCC can build a topology"
      },
      {
        "letter": "B",
        "text": "The password of the krbtgt account"
      },
      {
        "letter": "C",
        "text": "The NTFS permissions on the SYSVOL share"
      },
      {
        "letter": "D",
        "text": "The DNS forwarders on a client workstation"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Error 1311 means the replication topology is missing or invalid, so the domain controller has no connection object that describes where to replicate from. Checking site links, subnet-to-site mappings, and connection objects, then running the Knowledge Consistency Checker, rebuilds the topology. A krbtgt password, SYSVOL permissions, and client DNS forwarders do not create a replication connection.\n\nExam tip: 1311 is a topology problem before it is a network problem.",
    "source": "Troubleshoot Active Directory — Troubleshoot AD DS replication",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "ad-ds",
      "troubleshooting"
    ]
  },
  {
    "id": 71,
    "domain": "identity",
    "topic": "Identity - Inter-site replication bridgehead design",
    "stem": "A company has three sites connected by a hub-and-spoke WAN. The branch sites must replicate with the hub but should not replicate directly with each other. How should you configure AD DS sites and links?",
    "options": [
      {
        "letter": "A",
        "text": "Put all domain controllers in one site and disable replication"
      },
      {
        "letter": "B",
        "text": "Create site links from each branch to the hub and disable bridging of all site links if a full mesh is not wanted"
      },
      {
        "letter": "C",
        "text": "Create a site link between every branch pair and ignore the hub"
      },
      {
        "letter": "D",
        "text": "Place a global catalog server only in the branch sites"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Site links define which sites can replicate and the schedule and cost of that replication. Connecting each branch to the hub creates the intended hub-and-spoke topology, and controlling site link bridging prevents AD DS from transparently creating a full mesh. Putting everything in one site ignores WAN boundaries, a branch full mesh contradicts the requirement, and global catalog placement does not define replication paths.\n\nExam tip: Site links and bridgehead servers shape replication; sites alone do not.",
    "source": "Deploy and manage Active Directory Domain Services domain controllers — Migrate a domain controller to a new site",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "ad-ds"
    ]
  },
  {
    "id": 72,
    "domain": "identity",
    "topic": "Identity - Global catalog placement for logon",
    "stem": "A new branch office has 200 users and a slow WAN link. Users must be able to sign in and use Exchange address lookup even when the WAN is unavailable. What should you deploy in the branch?",
    "options": [
      {
        "letter": "A",
        "text": "A domain controller that hosts the global catalog"
      },
      {
        "letter": "B",
        "text": "A standalone server with a local user database"
      },
      {
        "letter": "C",
        "text": "A read-write domain controller without the global catalog"
      },
      {
        "letter": "D",
        "text": "A member server running DNS only"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A global catalog server holds a partial, read-only copy of every object in the forest, which supports UPN-based logon and Exchange address book lookups when the WAN is down. A domain controller without the global catalog may still authenticate users in its own domain but cannot satisfy cross-domain lookups. A DNS-only member server and a standalone local database do not provide AD DS authentication.\n\nExam tip: Branch resilience for logon and Exchange usually means a local global catalog.",
    "source": "Manage AD DS domain controllers and FSMO roles — Manage the AD DS Global Catalog role",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "ad-ds"
    ]
  },
  {
    "id": 73,
    "domain": "identity",
    "topic": "Identity - Password hash sync for WAN resilience",
    "stem": "Review the diagram. A company uses Microsoft Entra Connect and wants users to keep signing in to Microsoft 365 if the on-premises WAN link fails. The security team accepts cloud validation of passwords but wants no federation servers. Which authentication method should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "Pass-through authentication with a single agent"
      },
      {
        "letter": "B",
        "text": "Certificate-based authentication only"
      },
      {
        "letter": "C",
        "text": "Password hash synchronization"
      },
      {
        "letter": "D",
        "text": "Federation with AD FS"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Password hash synchronization stores a hash of the on-premises password hash in Microsoft Entra ID, so the cloud service can validate sign-ins without contacting the on-premises network. That survives a WAN outage and needs no federation infrastructure. Federation depends on AD FS availability, a single PTA agent is a dependency and a single point of failure, and certificate-based authentication alone does not replace password validation for all users.\n\nExam tip: If cloud sign-in must survive an on-premises outage and federation is out of scope, choose PHS.",
    "source": "Implement hybrid identity with Windows Server — Select a Microsoft Entra integration model",
    "diagram": "hybrid-identity-architecture",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 74,
    "domain": "identity",
    "topic": "Identity - Entra Connect server prerequisites",
    "stem": "A team is preparing a Windows Server 2022 host for Microsoft Entra Connect Sync. Which two requirements must be met? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "The server can reach the required Microsoft 365 and Entra endpoints over outbound HTTPS"
      },
      {
        "letter": "B",
        "text": "The server is domain joined and has a supported .NET and TLS configuration"
      },
      {
        "letter": "C",
        "text": "The server must be a domain controller"
      },
      {
        "letter": "D",
        "text": "The server must have the AD DS role installed"
      }
    ],
    "answers": [
      "A",
      "B"
    ],
    "explanation": "Entra Connect needs outbound connectivity to Microsoft identity endpoints, and it runs on a domain-joined Windows Server with a supported .NET version and TLS 1.2 or later. It must not be a domain controller, and it does not need the AD DS role; it reads and writes directory data through its connector account. Installing it on a DC is explicitly unsupported.\n\nExam tip: Entra Connect is a member server, never a domain controller.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "hard",
    "style": "multi",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 75,
    "domain": "identity",
    "topic": "Identity - Entra Connect staging mode",
    "stem": "A company wants a standby Microsoft Entra Connect server that imports and synchronises data but does not export changes to Entra ID or AD DS until it is promoted. Which configuration should you use?",
    "options": [
      {
        "letter": "A",
        "text": "A second production server with the same connector account"
      },
      {
        "letter": "B",
        "text": "Cloud Sync on the standby server with the same scope"
      },
      {
        "letter": "C",
        "text": "A read-only domain controller"
      },
      {
        "letter": "D",
        "text": "Staging mode on the standby server"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Staging mode lets Entra Connect run full import and synchronisation cycles while disabling exports, so the standby server stays current without competing with the active server. Promoting it after a failure requires disabling staging mode and confirming the connector configuration. Two active servers exporting the same objects create conflicts, Cloud Sync is a different engine, and a read-only domain controller is unrelated to the sync service.\n\nExam tip: Staging mode is the supported warm standby for Entra Connect Sync.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 76,
    "domain": "identity",
    "topic": "Identity - Pass-through authentication agent redundancy",
    "stem": "A company uses pass-through authentication. All users fail to sign in to Microsoft 365, and the on-premises network is healthy. The Entra Connect server is running. What is the most likely cause?",
    "options": [
      {
        "letter": "A",
        "text": "The domain functional level is too low"
      },
      {
        "letter": "B",
        "text": "The password hash synchronization interval is too long"
      },
      {
        "letter": "C",
        "text": "All PTA agents are offline or unable to reach Microsoft Entra ID"
      },
      {
        "letter": "D",
        "text": "The AD Recycle Bin is disabled"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "PTA validates passwords through agents installed on on-premises servers. If every registered agent is stopped, disconnected, or unable to reach the cloud service, no authentication request can be completed, even though directory synchronisation is healthy. PHS is not in use in this design, the recycle bin affects deleted objects, and the functional level does not control agent connectivity.\n\nExam tip: PTA needs at least two healthy agents; one agent is a single point of failure.",
    "source": "Implement hybrid identity with Windows Server — Select a Microsoft Entra integration model",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 77,
    "domain": "identity",
    "topic": "Identity - Cloud Sync for a simple subsidiary forest",
    "stem": "A subsidiary has its own AD DS forest and needs identities synchronized to Microsoft Entra ID. The company uses no custom synchronization rules, no device writeback, and wants a lightweight, highly available agent. Which synchronization option should you choose?",
    "options": [
      {
        "letter": "A",
        "text": "Microsoft Entra Domain Services"
      },
      {
        "letter": "B",
        "text": "Microsoft Entra Cloud Sync"
      },
      {
        "letter": "C",
        "text": "Microsoft Entra Connect Sync with custom rules"
      },
      {
        "letter": "D",
        "text": "Active Directory Federation Services"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Cloud Sync is a lightweight agent-based service designed for simple multi-forest synchronization, including password hash synchronization and password writeback, with multiple agents for availability. Connect Sync is the better choice when you need complex attribute transformations or features Cloud Sync does not support. AD FS is an authentication service, and Entra Domain Services is a managed domain, not a directory synchronization engine.\n\nExam tip: Simple, multi-forest, lightweight, and HA points to Cloud Sync; complex rules point to Connect Sync.",
    "source": "Implement hybrid identity with Windows Server — Select a Microsoft Entra integration model",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 78,
    "domain": "identity",
    "topic": "Identity - UPN suffix for cloud sign-in",
    "stem": "Users currently sign in with an on-premises UPN that uses a non-routable domain suffix. After synchronization, Microsoft 365 sign-in fails or shows the onmicrosoft.com address. What should you do?",
    "options": [
      {
        "letter": "A",
        "text": "Disable directory synchronization"
      },
      {
        "letter": "B",
        "text": "Create cloud-only accounts for every user"
      },
      {
        "letter": "C",
        "text": "Keep the non-routable suffix and rely on the onmicrosoft.com address"
      },
      {
        "letter": "D",
        "text": "Add and verify the routable domain in Entra ID, then set the matching UPN suffix on user accounts"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Entra ID sign-in uses the UPN, so the suffix must be a verified domain in the tenant and must match the on-premises UPN for a seamless experience. Adding the custom domain, verifying it, and assigning the suffix to users corrects the mismatch. Keeping a non-routable suffix forces the fallback address, disabling sync breaks hybrid identity, and duplicating every user as cloud-only creates two identities to manage.\n\nExam tip: The UPN suffix is part of the sign-in name; verify it in Entra ID before cutover.",
    "source": "Implement hybrid identity with Windows Server — Prepare on-premises Active Directory for directory synchronization",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 79,
    "domain": "identity",
    "topic": "Identity - OU filtering scope in Connect Sync",
    "stem": "A company wants to synchronize only users in the Staff and Contractors organizational units. Service accounts and test objects must remain on-premises only. What should you configure in Microsoft Entra Connect?",
    "options": [
      {
        "letter": "A",
        "text": "A WMI filter on the Entra Connect server"
      },
      {
        "letter": "B",
        "text": "A group-based filter in Cloud Sync"
      },
      {
        "letter": "C",
        "text": "Synchronize all objects, then delete the unwanted cloud accounts"
      },
      {
        "letter": "D",
        "text": "Domain and OU filtering for the selected organizational units"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Connect Sync supports domain and OU filtering, which limits which directory objects are imported and synchronized. Selecting only the Staff and Contractors OUs keeps service and test objects out of Entra ID from the start. Synchronizing everything and deleting afterwards creates churn and can leave residual cloud objects, group-based filtering is a different feature, and a WMI filter applies to Group Policy, not directory synchronization.\n\nExam tip: Scope synchronization at the OU before objects ever reach the cloud.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 80,
    "domain": "identity",
    "topic": "Identity - Password writeback for SSPR",
    "stem": "Users must be able to reset their passwords in Microsoft Entra self-service password reset and have the new password work on-premises immediately. What must you enable?",
    "options": [
      {
        "letter": "A",
        "text": "Seamless single sign-on"
      },
      {
        "letter": "B",
        "text": "Password hash synchronization only"
      },
      {
        "letter": "C",
        "text": "Device writeback"
      },
      {
        "letter": "D",
        "text": "Password writeback"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Password writeback sends a cloud password change back to AD DS, so the on-premises account and the cloud account stay in step. Password hash synchronization alone only flows the on-premises hash to the cloud; it does not accept a cloud reset back into AD DS. Seamless SSO affects the sign-in experience, and device writeback is for registered devices, not passwords.\n\nExam tip: SSPR that changes the on-premises password requires password writeback, not just PHS.",
    "source": "Implement hybrid identity with Windows Server — Implement Seamless Single Sign-On",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 81,
    "domain": "identity",
    "topic": "Identity - Seamless SSO Kerberos ticket failure",
    "stem": "Seamless single sign-on is enabled, but domain-joined users are still prompted for a password when they open Microsoft 365 applications. The Entra Connect server is healthy. What should you check first?",
    "options": [
      {
        "letter": "A",
        "text": "The domain functional level"
      },
      {
        "letter": "B",
        "text": "The DNS forwarders on the client"
      },
      {
        "letter": "C",
        "text": "The AZUREADSSOACC computer account and the Kerberos decryption key rollover status"
      },
      {
        "letter": "D",
        "text": "The AD Recycle Bin state"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Seamless SSO relies on the AZUREADSSOACC computer account in AD DS and a Kerberos decryption key that Entra ID uses to decrypt service tickets. If the account is missing, disabled, or the key was rolled over without updating Entra ID, clients fall back to a password prompt. The recycle bin, functional level, and client DNS forwarders do not provide the Kerberos ticket that seamless SSO needs.\n\nExam tip: Seamless SSO failures usually live in the AZUREADSSOACC account or its key.",
    "source": "Implement hybrid identity with Windows Server — Implement Seamless Single Sign-On",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 82,
    "domain": "identity",
    "topic": "Identity - Entra Domain Services architecture",
    "stem": "A company needs LDAP and Kerberos for legacy applications in Azure but does not want to deploy or patch domain controllers. Which service provides a managed domain with a one-way synchronization from Entra ID?",
    "options": [
      {
        "letter": "A",
        "text": "Microsoft Entra Connect Cloud Sync"
      },
      {
        "letter": "B",
        "text": "Two writable domain controllers managed by the company"
      },
      {
        "letter": "C",
        "text": "Microsoft Entra Domain Services"
      },
      {
        "letter": "D",
        "text": "Active Directory Federation Services"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Entra Domain Services provides a managed domain with LDAP, Kerberos, NTLM, and domain join, hosted and patched by Microsoft. It synchronizes users and groups one way from Entra ID, and administrators do not receive domain administrator or schema administrator rights. Self-managed DCs require patching and operations, AD FS provides federation, and Cloud Sync only synchronizes identities.\n\nExam tip: Entra DS is managed AD DS for lift-and-shift apps; you do not get domain admin.",
    "source": "Implement hybrid identity with Windows Server — Describe Microsoft Entra Domain Services",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 83,
    "domain": "identity",
    "topic": "Identity - Entra DS versus self-managed domain controllers",
    "stem": "An application in Azure requires a custom schema extension, domain administrator rights, and a specific Group Policy setting on domain controllers. Which identity option should you choose?",
    "options": [
      {
        "letter": "A",
        "text": "Self-managed domain controllers on Azure VMs"
      },
      {
        "letter": "B",
        "text": "Microsoft Entra Connect password hash synchronization"
      },
      {
        "letter": "C",
        "text": "Microsoft Entra Domain Services"
      },
      {
        "letter": "D",
        "text": "Microsoft Entra Cloud Sync"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Entra Domain Services is a managed service and does not grant domain administrator or schema administrator rights, so custom schema changes and DC-level Group Policy are not available. Self-managed domain controllers on Azure VMs provide full AD DS control. Cloud Sync and password hash synchronization are identity synchronization features, not directory service platforms.\n\nExam tip: Custom schema or domain admin means self-managed DCs, not Entra DS.",
    "source": "Implement hybrid identity with Windows Server — Implement and configure Microsoft Entra Domain Services",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 84,
    "domain": "identity",
    "topic": "Identity - Federation with AD FS and Web Application Proxy",
    "stem": "Review the diagram. A company must keep authentication on-premises for regulatory reasons and cannot use password hash synchronization or pass-through authentication. Remote users must sign in without a VPN. Which architecture should you deploy?",
    "options": [
      {
        "letter": "A",
        "text": "Cloud Sync with password writeback"
      },
      {
        "letter": "B",
        "text": "An AD FS farm with Web Application Proxy and a valid token-signing certificate"
      },
      {
        "letter": "C",
        "text": "Password hash synchronization with seamless SSO"
      },
      {
        "letter": "D",
        "text": "Pass-through authentication with three agents"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Federation moves authentication to AD FS, which issues tokens based on on-premises credentials, and Web Application Proxy publishes the federation service to remote users without requiring a VPN. A valid token-signing certificate and trust with Entra ID complete the setup. PHS and PTA move or proxy password validation to the cloud path, and Cloud Sync is a synchronization engine rather than a federation service.\n\nExam tip: On-premises authentication plus remote access without VPN is the AD FS and WAP pattern.",
    "source": "Implement hybrid identity with Windows Server — Select a Microsoft Entra integration model",
    "diagram": "hybrid-identity-architecture",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 85,
    "domain": "identity",
    "topic": "Identity - Cloud Sync capabilities and limits",
    "stem": "A team is comparing Cloud Sync with Connect Sync. Which two statements about Cloud Sync are correct? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "It uses a lightweight agent and supports multiple agents for availability"
      },
      {
        "letter": "B",
        "text": "It does not provide the full set of complex attribute transformations available in Connect Sync"
      },
      {
        "letter": "C",
        "text": "It requires an AD FS farm for authentication"
      },
      {
        "letter": "D",
        "text": "It requires the sync account to be a domain administrator"
      }
    ],
    "answers": [
      "A",
      "B"
    ],
    "explanation": "Cloud Sync is designed around a lightweight agent that can be installed on multiple servers for resilience, and it intentionally supports a narrower set of synchronization scenarios than Connect Sync. Complex declarative provisioning and advanced transformations remain a Connect Sync strength. Cloud Sync does not require AD FS, and the sync account needs narrowly scoped directory permissions rather than domain administrator rights.\n\nExam tip: Cloud Sync is simple and resilient; Connect Sync is deep and customisable.",
    "source": "Implement hybrid identity with Windows Server — Select a Microsoft Entra integration model",
    "level": "hard",
    "style": "multi",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 86,
    "domain": "identity",
    "topic": "Identity - Entra Connect disaster recovery plan",
    "stem": "A company wants to recover quickly if its Microsoft Entra Connect server is lost. The team already runs a second server in staging mode. What else should the recovery plan include?",
    "options": [
      {
        "letter": "A",
        "text": "A copy of the connector account passwords and a documented export of the sync configuration"
      },
      {
        "letter": "B",
        "text": "A second Entra tenant"
      },
      {
        "letter": "C",
        "text": "Disabling password hash synchronization permanently"
      },
      {
        "letter": "D",
        "text": "Rebuilding every domain controller"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Recovery depends on rebuilding or promoting the sync server with the same connector accounts, rules, and scope. Documenting the configuration and storing the connector credentials securely lets the team promote the staging server or rebuild quickly. A second tenant would create a separate identity plane, disabling PHS changes the authentication model, and rebuilding domain controllers is unrelated to the sync service.\n\nExam tip: Back up the sync configuration and connector secrets, not just the server.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 87,
    "domain": "identity",
    "topic": "Identity - Entra Connect export permission error",
    "stem": "Microsoft Entra Connect reports a persistent export error when writing changes to AD DS. The service was working until a security team tightened permissions on the domain. What is the most likely cause?",
    "options": [
      {
        "letter": "A",
        "text": "The Entra tenant has too many users"
      },
      {
        "letter": "B",
        "text": "The AD DS connector account lost the directory permissions it needs"
      },
      {
        "letter": "C",
        "text": "The server has the wrong time zone"
      },
      {
        "letter": "D",
        "text": "The staging mode setting was enabled"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "The AD DS connector account needs specific permissions, such as replicating directory changes and resetting passwords for writeback, depending on the configured features. If a security change removes or narrows those rights, imports may still work while exports fail. Tenant size, time zone, and staging mode do not selectively break AD DS exports; staging mode disables all exports by design.\n\nExam tip: Import works but export fails? Check the connector account's AD DS permissions.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 88,
    "domain": "identity",
    "topic": "Identity - Group writeback for Microsoft 365 groups",
    "stem": "A company creates Microsoft 365 groups in the cloud, but a legacy on-premises application can only read distribution lists from Active Directory. The groups must appear in AD DS without manual duplication. What should you enable in Microsoft Entra Connect?",
    "options": [
      {
        "letter": "A",
        "text": "Group writeback"
      },
      {
        "letter": "B",
        "text": "Password writeback"
      },
      {
        "letter": "C",
        "text": "Device writeback"
      },
      {
        "letter": "D",
        "text": "Directory extensions"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Group writeback creates an on-premises representation of cloud Microsoft 365 groups so directory-aware applications and Exchange hybrid can consume them. Directory extensions flow additional attributes from AD DS to Entra ID, not group objects in the other direction. Password writeback returns credentials to AD DS, and device writeback registers devices for AD FS scenarios; neither creates group objects.\n\nExam tip: Cloud group that must be visible on-premises equals group writeback.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 89,
    "domain": "identity",
    "topic": "Identity - Device writeback for AD FS claims",
    "stem": "A company uses AD FS and wants its conditional access claims rules to read the device registration state from AD DS. Devices are registered in Microsoft Entra ID. What should you enable?",
    "options": [
      {
        "letter": "A",
        "text": "Group writeback"
      },
      {
        "letter": "B",
        "text": "Device writeback"
      },
      {
        "letter": "C",
        "text": "Seamless single sign-on"
      },
      {
        "letter": "D",
        "text": "Password hash synchronization"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Device writeback writes Microsoft Entra registered device objects into AD DS so AD FS claims rules and on-premises applications can evaluate device state. It is a distinct option from group and password writeback. Seamless SSO provides Kerberos-based sign-in without a prompt, and password hash synchronization flows credentials to the cloud; neither puts device objects into the directory.\n\nExam tip: AD FS needs device state from AD DS, so enable device writeback.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 90,
    "domain": "identity",
    "topic": "Identity - Authentication method selection for no inbound ports",
    "stem": "A company must validate passwords against on-premises AD DS, cannot open any inbound firewall ports, and needs resilience if one agent fails. Which authentication method best fits?",
    "options": [
      {
        "letter": "A",
        "text": "Pass-through authentication with multiple agents"
      },
      {
        "letter": "B",
        "text": "Password hash synchronization with no agents"
      },
      {
        "letter": "C",
        "text": "Certificate-based authentication only"
      },
      {
        "letter": "D",
        "text": "AD FS with Web Application Proxy"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Pass-through authentication agents make outbound connections to Microsoft Entra ID, so no inbound port is required, and multiple agents provide availability if one host fails. AD FS with Web Application Proxy requires publishing the proxy service inbound. Password hash synchronization does not validate against AD DS in real time, and certificate-based authentication alone does not cover password sign-in for all users.\n\nExam tip: Outbound-only plus on-premises password validation equals PTA with at least two agents.",
    "source": "Implement hybrid identity with Windows Server — Select a Microsoft Entra integration model",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 91,
    "domain": "identity",
    "topic": "Identity - OU filter change requires initial sync",
    "stem": "An administrator removes an organizational unit from the Microsoft Entra Connect scope. The next delta cycles run, but the objects from that OU remain in Microsoft Entra ID. What should the administrator do?",
    "options": [
      {
        "letter": "A",
        "text": "Disable password hash synchronization"
      },
      {
        "letter": "B",
        "text": "Run a full import and synchronization cycle with the Initial policy type"
      },
      {
        "letter": "C",
        "text": "Restart the Entra Connect service and wait 24 hours"
      },
      {
        "letter": "D",
        "text": "Delete the connector space and reinstall Entra Connect"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A scope change is a configuration change, and delta cycles do not re-evaluate objects that were already imported. Running a full import and synchronization cycle with the Initial policy type re-evaluates the filter, marks out-of-scope objects as deleted in the connector space, and exports the change to Entra ID. Restarting the service, reinstalling, or disabling PHS does not re-evaluate the filter.\n\nExam tip: After changing OU or attribute filters, run Start-ADSyncSyncCycle -PolicyType Initial.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 92,
    "domain": "identity",
    "topic": "Identity - Windows Hello for Business prerequisites",
    "stem": "A company is preparing Windows Hello for Business for hybrid joined Windows 11 devices. Users will sign in with a PIN and reach Microsoft 365 and on-premises file shares. Which prerequisite must be in place before users can enrol?",
    "options": [
      {
        "letter": "A",
        "text": "Every device must have a smart card reader"
      },
      {
        "letter": "B",
        "text": "An AD FS farm must be deployed"
      },
      {
        "letter": "C",
        "text": "A certificate revocation list must be published"
      },
      {
        "letter": "D",
        "text": "Devices must be registered or joined to Microsoft Entra ID"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Windows Hello for Business enrols against Microsoft Entra ID, so each device needs an Entra ID registration or join, which hybrid join provides, and users complete MFA during enrolment. A TPM 2.0 chip is recommended but not mandatory. Smart card readers belong to certificate-based smart card logon, AD FS is needed only for some federation and certificate-trust designs, and a CRL is needed only when certificates are used.\n\nExam tip: Entra ID registration or join plus MFA is the baseline; PKI is optional.",
    "source": "Manage security controls for identity and access - Implement passwordless authentication",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 93,
    "domain": "identity",
    "topic": "Identity - Seamless SSO browser allowlist",
    "stem": "Seamless single sign-on works in Microsoft Edge and Internet Explorer, but users of Google Chrome and Mozilla Firefox are still prompted for credentials. What should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "Add the Microsoft Entra URLs to the browser's authentication negotiation allowlist"
      },
      {
        "letter": "B",
        "text": "Roll over the Kerberos decryption key"
      },
      {
        "letter": "C",
        "text": "Disable password hash synchronization"
      },
      {
        "letter": "D",
        "text": "Move the AZUREADSSOACC account to another organizational unit"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Non-Microsoft browsers do not automatically send Kerberos tickets to the Microsoft Entra endpoints. They need the tenant URLs added to their integrated authentication allowlist so the browser presents the ticket that seamless SSO relies on. Key rollover, disabling PHS, and moving the computer account do not change browser behaviour, and the Edge and Internet Explorer results show that the underlying SSO configuration is working.\n\nExam tip: If only non-Microsoft browsers prompt, it is a browser allowlist issue, not a sync issue.",
    "source": "Implement hybrid identity with Windows Server — Implement Seamless Single Sign-On",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 94,
    "domain": "identity",
    "topic": "Identity - Multi-forest synchronization without a trust",
    "stem": "A company has two AD DS forests with no trust between them and a single Microsoft Entra tenant. Users in both forests must sign in with the same UPN suffix, and duplicate accounts exist for some staff. Which approach should you design?",
    "options": [
      {
        "letter": "A",
        "text": "A single connector that reads only the first forest"
      },
      {
        "letter": "B",
        "text": "Microsoft Entra Domain Services for both forests"
      },
      {
        "letter": "C",
        "text": "One Entra Connect server with two AD DS connectors, a metaverse join on a common attribute, and attribute precedence rules"
      },
      {
        "letter": "D",
        "text": "Two separate Entra tenants, one per forest"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Entra Connect Sync can hold multiple AD DS connectors in one sync engine, join objects from different forests in the metaverse, and use attribute precedence to resolve duplicates before export. That produces one cloud identity per person across both forests. Two tenants split the identity plane, one connector ignores half the users, and Entra Domain Services is a managed domain rather than a multi-forest sync engine.\n\nExam tip: Multiple forests, one tenant means multiple connectors and a metaverse join.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 95,
    "domain": "identity",
    "topic": "Identity - Pass-through authentication request flow",
    "stem": "Review the diagram. A user signs in to Microsoft 365 while the tenant is configured for pass-through authentication. Which component validates the password against Active Directory?",
    "options": [
      {
        "letter": "A",
        "text": "The global catalog server in the branch office"
      },
      {
        "letter": "B",
        "text": "The Microsoft Entra Connect sync service on the member server"
      },
      {
        "letter": "C",
        "text": "A PTA agent on an on-premises server, which contacts a domain controller"
      },
      {
        "letter": "D",
        "text": "The Web Application Proxy in the perimeter network"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "With PTA, Microsoft Entra ID queues the sign-in request and an outbound connection from a registered PTA agent picks it up. The agent validates the credential against AD DS through a domain controller and returns only the result, never the password. The sync service moves directory objects, the Web Application Proxy is used with AD FS, and a global catalog is a directory server rather than the authentication broker.\n\nExam tip: In PTA the agent is outbound-only and the password never leaves the network.",
    "source": "Implement hybrid identity with Windows Server — Select a Microsoft Entra integration model",
    "diagram": "hybrid-identity-architecture",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 96,
    "domain": "identity",
    "topic": "Identity - Windows Hello versus FIDO2 for shared devices",
    "stem": "Contoso needs phishing-resistant passwordless sign-in for shared frontline kiosks. The kiosks are used by many employees, the company will not issue laptops, and a PIN must not remain associated with a device after a user leaves. Which method should you recommend?",
    "options": [
      {
        "letter": "A",
        "text": "Security questions"
      },
      {
        "letter": "B",
        "text": "FIDO2 security keys"
      },
      {
        "letter": "C",
        "text": "Windows Hello for Business with a PIN"
      },
      {
        "letter": "D",
        "text": "SMS one-time passcodes"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "FIDO2 security keys are portable, phishing-resistant credentials that a user carries and inserts only while signed in, which suits shared kiosks and avoids binding a PIN to the device. Windows Hello for Business is device-bound and its PIN persists on that device until removed. SMS codes can be phished or intercepted, and security questions are knowledge-based, not phishing-resistant.\n\nExam tip: A shared device plus a portable credential points to FIDO2 keys.",
    "source": "Manage security controls for identity and access - Passwordless authentication options for Microsoft Entra ID",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 97,
    "domain": "identity",
    "topic": "Identity - PHS and PTA characteristics",
    "stem": "A team is choosing between password hash synchronization and pass-through authentication. Which two statements are correct? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "PHS lets Microsoft Entra ID validate sign-in without contacting the on-premises network"
      },
      {
        "letter": "B",
        "text": "PTA validates the password against AD DS at sign-in time and does not store the password hash in the cloud"
      },
      {
        "letter": "C",
        "text": "PTA requires an inbound firewall port to each agent"
      },
      {
        "letter": "D",
        "text": "PHS requires an AD FS farm"
      }
    ],
    "answers": [
      "A",
      "B"
    ],
    "explanation": "PHS stores a hash of the on-premises password hash so the cloud service can validate sign-ins during a WAN outage. PTA forwards the authentication request to an agent that checks AD DS in real time, so the password and its hash stay on-premises. PTA agents make outbound connections only, and neither method needs AD FS, which belongs to the federation model.\n\nExam tip: PHS equals cloud validation and outage resilience; PTA equals real-time on-premises validation.",
    "source": "Implement hybrid identity with Windows Server — Select a Microsoft Entra integration model",
    "level": "hard",
    "style": "multi",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 98,
    "domain": "identity",
    "topic": "Identity - Windows Hello certificate trust",
    "stem": "Tailwind Financial wants Windows Hello for Business to use certificates from its enterprise PKI so that access to on-premises resources can be revoked through certificate revocation. Which trust model fits this requirement?",
    "options": [
      {
        "letter": "A",
        "text": "Certificate trust"
      },
      {
        "letter": "B",
        "text": "Key trust"
      },
      {
        "letter": "C",
        "text": "Cloud Kerberos trust"
      },
      {
        "letter": "D",
        "text": "Password hash synchronization"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Certificate trust issues a certificate to the Windows Hello container from an enterprise CA, so revocation lists and certificate lifetime control access to on-premises resources. Key trust relies on the Hello key pair without client certificates, and cloud Kerberos trust uses Entra ID-issued partial tickets; neither gives the PKI revocation model. Password hash synchronization is unrelated to Windows Hello trust.\n\nExam tip: Revocation through CRLs means certificate trust and an enterprise CA.",
    "source": "Manage security controls for identity and access - Implement passwordless authentication",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 99,
    "domain": "identity",
    "topic": "Identity - Cloud Sync password writeback prerequisites",
    "stem": "A company plans to use Microsoft Entra Cloud Sync with password writeback so users can reset passwords in the cloud. Which on-premises prerequisite must be satisfied?",
    "options": [
      {
        "letter": "A",
        "text": "SMB 1.0 must be enabled on the agents"
      },
      {
        "letter": "B",
        "text": "The AD DS Recycle Bin must be enabled for the forest"
      },
      {
        "letter": "C",
        "text": "Every domain controller must run Server Core"
      },
      {
        "letter": "D",
        "text": "The forest must contain an AD FS farm"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Cloud Sync password writeback requires the AD DS Recycle Bin to be enabled so that a deleted or restored account can be handled correctly during the writeback operation. Server Core, AD FS, and SMB 1.0 are unrelated to the feature. The agent servers also need outbound connectivity and a supported .NET version, but the recycle bin is the directory-side prerequisite that is easy to miss.\n\nExam tip: Enable the AD Recycle Bin before you configure Cloud Sync password writeback.",
    "source": "Implement hybrid identity with Windows Server — Implement Microsoft Entra Cloud Sync",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 100,
    "domain": "identity",
    "topic": "Identity - Synchronization Service Manager for object troubleshooting",
    "stem": "A user account exists in AD DS but never appears in Microsoft Entra ID. Synchronization runs without errors. Which tool should an administrator use to trace the object through the connector space and metaverse?",
    "options": [
      {
        "letter": "A",
        "text": "Synchronization Service Manager"
      },
      {
        "letter": "B",
        "text": "Active Directory Sites and Services"
      },
      {
        "letter": "C",
        "text": "DNS Manager"
      },
      {
        "letter": "D",
        "text": "Windows Server Backup"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Synchronization Service Manager, also known as the MIIS client, shows connector spaces, metaverse objects, and the run history of each synchronization step. Searching for the object there reveals whether it was imported, filtered out, joined, or failed during export. Sites and Services manages replication topology, DNS Manager resolves names, and Windows Server Backup protects data.\n\nExam tip: When one object will not sync, trace it in Synchronization Service Manager before changing configuration.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 101,
    "domain": "identity",
    "topic": "Identity - Custom domain verification in Entra ID",
    "stem": "An administrator adds the company's public domain to Microsoft Entra ID but cannot assign it to synchronized users until it is verified. What does the administrator need to add at the public DNS provider?",
    "options": [
      {
        "letter": "A",
        "text": "A CNAME record for the Entra Connect server"
      },
      {
        "letter": "B",
        "text": "An SRV record for Kerberos"
      },
      {
        "letter": "C",
        "text": "A TXT record containing the verification value provided by Microsoft Entra ID"
      },
      {
        "letter": "D",
        "text": "An A record pointing to a domain controller"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Microsoft Entra ID verifies domain ownership with a DNS record, normally a TXT record whose value the portal generates for the tenant. Once the record is visible in public DNS, verification succeeds and the domain can be used as a UPN suffix. An A record, a CNAME for the sync server, and a Kerberos SRV record do not prove ownership of the domain.\n\nExam tip: Domain verification is a public DNS TXT record, not an on-premises change.",
    "source": "Implement hybrid identity with Windows Server — Prepare on-premises Active Directory for directory synchronization",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 102,
    "domain": "identity",
    "topic": "Identity - Attribute-based synchronization filtering",
    "stem": "A company must synchronize only accounts whose employeeType attribute equals Employee, while all accounts remain in the same organizational unit. Which filtering approach should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Domain and OU filtering"
      },
      {
        "letter": "B",
        "text": "Group-based filtering in Connect Sync"
      },
      {
        "letter": "C",
        "text": "A synchronization rule with an attribute-based scope filter"
      },
      {
        "letter": "D",
        "text": "A Conditional Access policy"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Connect Sync filters on attributes through synchronization rules that define a scope filter, such as employeeType equals Employee. That keeps contractors and service accounts out of the cloud even though they share an OU with staff. OU filtering cannot separate accounts inside one OU, group-based filtering is a Cloud Sync capability, and Conditional Access controls access to applications rather than what is synchronized.\n\nExam tip: OU filtering is coarse; attribute scope filters handle mixed content in one OU.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 103,
    "domain": "identity",
    "topic": "Identity - Entra Connect swing migration",
    "stem": "A company must move Microsoft Entra Connect from Windows Server 2016 to Windows Server 2022 with minimal risk and a tested rollback. Which approach should you use?",
    "options": [
      {
        "letter": "A",
        "text": "An in-place upgrade of the operating system"
      },
      {
        "letter": "B",
        "text": "A swing migration to a new server with exported and imported configuration, validated in staging mode"
      },
      {
        "letter": "C",
        "text": "Deleting the existing connector space and reinstalling"
      },
      {
        "letter": "D",
        "text": "Moving the ADSync database to a domain controller"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A swing migration builds a new server, exports the existing synchronization configuration, imports it into the new installation, and validates the result in staging mode before cutover. The old server remains available for rollback. In-place operating system upgrades are not a supported path for the sync server, deleting the connector space loses state, and hosting the database on a domain controller is unsupported.\n\nExam tip: Export, import, validate in staging mode, then cut over and keep the old server.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 104,
    "domain": "identity",
    "topic": "Identity - Windows Hello PIN reset container",
    "stem": "A user forgets the Windows Hello for Business PIN on a hybrid joined laptop and completes the I forgot my PIN flow. The device is still Entra hybrid joined and the user's AD password is unchanged. What happens to the existing Hello keys?",
    "options": [
      {
        "letter": "A",
        "text": "The existing keys are kept and only the PIN value changes"
      },
      {
        "letter": "B",
        "text": "The device registration is removed from Entra ID"
      },
      {
        "letter": "C",
        "text": "The user's AD password is reset automatically"
      },
      {
        "letter": "D",
        "text": "A new Hello container and key pair are created, and the old keys are invalidated"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "The PIN is a local gesture that unlocks the Hello container; resetting it creates a new container with new keys and discards the old ones. The device registration and the AD password are not changed by the PIN reset, although the user may need to re-enrol and re-obtain tickets for on-premises resources. Keeping the old keys would defeat the purpose of a forgotten-PIN recovery.\n\nExam tip: A PIN reset replaces the Hello container, not just the digits.",
    "source": "Manage security controls for identity and access - Implement passwordless authentication",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 105,
    "domain": "identity",
    "topic": "Identity - Staged rollout of cloud authentication",
    "stem": "A company uses federation and wants to test pass-through authentication for a pilot group before moving all users, without changing the tenant-wide setting. Which feature should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Staged rollout of cloud authentication"
      },
      {
        "letter": "B",
        "text": "Conditional Access authentication strength"
      },
      {
        "letter": "C",
        "text": "Password writeback"
      },
      {
        "letter": "D",
        "text": "Entra Connect staging mode"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Staged rollout lets you move selected security groups from federation to cloud authentication, either PHS or PTA, while other users continue to use AD FS. That provides a controlled pilot with a simple rollback by removing the group. Conditional Access controls access rather than the authentication mechanism, password writeback is unrelated, and Connect staging mode affects the sync server, not the tenant authentication method.\n\nExam tip: Staged rollout is the supported way to pilot PHS or PTA beside federation.",
    "source": "Implement hybrid identity with Windows Server — Select a Microsoft Entra integration model",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 106,
    "domain": "identity",
    "topic": "Identity - Source anchor immutability",
    "stem": "An administrator plans to re-create user accounts in a new organizational unit and expects the same cloud objects to be reused. Why is the source anchor attribute critical to this plan?",
    "options": [
      {
        "letter": "A",
        "text": "It defines the user's licence assignment"
      },
      {
        "letter": "B",
        "text": "It controls the synchronization schedule"
      },
      {
        "letter": "C",
        "text": "It is the immutable link between the on-premises object and the cloud object"
      },
      {
        "letter": "D",
        "text": "It stores the user's password hash"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "The source anchor, by default ms-DS-ConsistencyGuid, is written once and must never change for the life of the object because it is how the sync engine matches an on-premises object to its cloud counterpart. Re-creating an account produces a new anchor and therefore a new cloud object. The password hash, licences, and schedule are separate concerns.\n\nExam tip: Never change the source anchor attribute; it defines object identity across the boundary.",
    "source": "Implement hybrid identity with Windows Server — Prepare on-premises Active Directory for directory synchronization",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 107,
    "domain": "identity",
    "topic": "Identity - Dedicated server for the sync service",
    "stem": "A design review asks where the Microsoft Entra Connect service should be installed in a large environment. Which placement should you recommend?",
    "options": [
      {
        "letter": "A",
        "text": "On the AD FS federation server"
      },
      {
        "letter": "B",
        "text": "On a dedicated domain-joined member server with no other roles"
      },
      {
        "letter": "C",
        "text": "On an administrator's daily-use workstation"
      },
      {
        "letter": "D",
        "text": "On a domain controller to reduce latency"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Entra Connect performs privileged directory reads and writes, so it belongs on a dedicated, hardened member server with no other roles, restricted administrative access, and monitored outbound connectivity. Installing it on a domain controller is unsupported. Co-hosting with AD FS couples two critical services and complicates recovery, and a daily-use workstation is an untrusted endpoint.\n\nExam tip: Dedicated member server, hardened, no other roles, and never a domain controller.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 108,
    "domain": "identity",
    "topic": "Identity - Soft match during synchronization",
    "stem": "A company has existing cloud-only accounts that must be linked to newly synchronized on-premises accounts instead of creating duplicates. Which mechanism performs this link?",
    "options": [
      {
        "letter": "A",
        "text": "Soft match using a common attribute such as the primary SMTP address"
      },
      {
        "letter": "B",
        "text": "Group writeback"
      },
      {
        "letter": "C",
        "text": "A Conditional Access policy"
      },
      {
        "letter": "D",
        "text": "Hard match using the source anchor"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Soft match compares an attribute such as proxyAddresses or the primary SMTP address between the cloud object and the incoming on-premises object and joins them when they agree. Hard match relies on the source anchor already being present. Group writeback creates cloud groups on-premises, and Conditional Access does not affect synchronization.\n\nExam tip: Existing cloud accounts plus new sync equals a planned soft match, not duplicates.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 109,
    "domain": "identity",
    "topic": "Identity - Duplicate attribute blocks export",
    "stem": "Microsoft Entra Connect reports an export error stating that an attribute value is already in use, and one user never appears in the cloud. What should the administrator do?",
    "options": [
      {
        "letter": "A",
        "text": "Identify the conflicting object with the same proxy address or UPN, correct the duplicate, and run a delta cycle"
      },
      {
        "letter": "B",
        "text": "Disable the synchronization scheduler permanently"
      },
      {
        "letter": "C",
        "text": "Delete the entire connector space"
      },
      {
        "letter": "D",
        "text": "Enable staging mode"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Entra ID enforces uniqueness for attributes such as userPrincipalName and proxyAddresses. When an on-premises value collides with another object, the export fails for that object only. Finding the conflict, correcting it on the source object, and running a delta cycle resolves the error. Disabling the scheduler, deleting the connector space, or enabling staging mode stops or blocks synchronization without fixing the duplicate.\n\nExam tip: One object failing export usually means an attribute collision, not a service outage.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 110,
    "domain": "identity",
    "topic": "Identity - Password hash sync delay after reset",
    "stem": "After a bulk password reset on-premises, some users cannot sign in to Microsoft 365 with their new password, although the old password no longer works on-premises. Which explanation is most likely?",
    "options": [
      {
        "letter": "A",
        "text": "The domain functional level was raised"
      },
      {
        "letter": "B",
        "text": "SMB signing was enabled on the domain controllers"
      },
      {
        "letter": "C",
        "text": "The new password hash has not yet been synchronized to Microsoft Entra ID"
      },
      {
        "letter": "D",
        "text": "The users have been removed from the Protected Users group"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Password hash synchronization runs on the sync cycle, so a reset creates a short window where the cloud still holds the previous hash. A delta cycle or on-demand sync closes the gap. Protected Users membership, functional level changes, and SMB signing do not delay hash replication, and the old password failing on-premises confirms that the reset itself succeeded.\n\nExam tip: Expect a sync-cycle delay between an on-premises reset and cloud sign-in with PHS.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 111,
    "domain": "identity",
    "topic": "Identity - ADSync service account type",
    "stem": "An auditor asks how the Microsoft Entra Connect Windows service authenticates locally. Which account does the service use by default?",
    "options": [
      {
        "letter": "A",
        "text": "The domain Administrator account"
      },
      {
        "letter": "B",
        "text": "A local user account with a static password"
      },
      {
        "letter": "C",
        "text": "The built-in Local System account"
      },
      {
        "letter": "D",
        "text": "A group managed service account created during installation"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Setup creates a group managed service account, ADSyncMSA, and runs the sync service under it so the password is rotated automatically by AD DS. That avoids a static credential on the server. Local System lacks the directory access the service needs, and using the domain Administrator or a local account with a fixed password would be a weaker and unsupported configuration.\n\nExam tip: The sync service runs as ADSyncMSA, a gMSA with automatic rotation.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 112,
    "domain": "identity",
    "topic": "Identity - Promoting a staging server to production",
    "stem": "The active Microsoft Entra Connect server has failed, and a second server has been running in staging mode for months. What is the correct sequence to bring the standby into service?",
    "options": [
      {
        "letter": "A",
        "text": "Install a third server and leave the standby in staging mode"
      },
      {
        "letter": "B",
        "text": "Enable staging mode on both servers and wait for automatic promotion"
      },
      {
        "letter": "C",
        "text": "Delete the connector space on the standby and reinstall"
      },
      {
        "letter": "D",
        "text": "Uninstall the failed server, disable staging mode on the standby, start the service, and verify the next export"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Only one server may export at a time, so the failed server must be removed from service first. Disabling staging mode on the standby enables exports, and the service then writes pending changes to Entra ID and AD DS. A third server adds delay, two staging servers never export, and deleting the connector space discards the state that makes promotion fast.\n\nExam tip: One exporter only: retire the failed server, then disable staging mode on the standby.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 113,
    "domain": "identity",
    "topic": "Identity - PTA agent registration consent",
    "stem": "An administrator installs the pass-through authentication agent but the agent never registers with the tenant. The server has outbound HTTPS access. What is the most likely missing step?",
    "options": [
      {
        "letter": "A",
        "text": "SMB 1.0 must be enabled"
      },
      {
        "letter": "B",
        "text": "The agent must be installed on the Entra Connect server only"
      },
      {
        "letter": "C",
        "text": "A Global Administrator or Hybrid Identity Administrator must complete the registration in the wizard"
      },
      {
        "letter": "D",
        "text": "The server must be promoted to a domain controller"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Registering a PTA agent requires an account with sufficient directory rights, such as Global Administrator or Hybrid Identity Administrator, to authorise the agent in the tenant during the wizard. Without that consent the agent installs but cannot activate. Domain controller promotion, SMB 1.0, and installing only on the sync server are not requirements; agents can run on separate servers for resilience.\n\nExam tip: The PTA agent needs a privileged account to consent during registration, then runs as a service.",
    "source": "Implement hybrid identity with Windows Server — Select a Microsoft Entra integration model",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 114,
    "domain": "identity",
    "topic": "Identity - Seamless SSO Kerberos key rollover",
    "stem": "A security team requires the Kerberos decryption key used by seamless single sign-on to be rotated. What must the administrator do to keep sign-in working?",
    "options": [
      {
        "letter": "A",
        "text": "Reset the krbtgt password twice"
      },
      {
        "letter": "B",
        "text": "Update-AzureADSignedInUserOnlyCredential followed by the Entra Connect rollover option to update the cloud side"
      },
      {
        "letter": "C",
        "text": "Delete the AZUREADSSOACC computer account"
      },
      {
        "letter": "D",
        "text": "Disable password hash synchronization"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Seamless SSO uses the AZUREADSSOACC computer account and a Kerberos decryption key that Entra ID also holds. Rolling the key on-premises with Update-AzureADSignedInUserOnlyCredential must be followed by the Entra Connect rollover task so the cloud service receives the new key. Resetting krbtgt affects ticket-granting tickets, deleting the account breaks SSO, and disabling PHS does not rotate the key.\n\nExam tip: Roll the key on both sides in the same window or seamless SSO breaks.",
    "source": "Implement hybrid identity with Windows Server — Implement Seamless Single Sign-On",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 115,
    "domain": "identity",
    "topic": "Identity - Web Application Proxy placement",
    "stem": "A company publishes AD FS to remote users. The security team requires that the federation servers never be directly reachable from the internet. Which design meets the requirement?",
    "options": [
      {
        "letter": "A",
        "text": "Put the AD FS servers in the perimeter network and open all ports"
      },
      {
        "letter": "B",
        "text": "Replace AD FS with password hash synchronization"
      },
      {
        "letter": "C",
        "text": "Publish AD FS directly with a public IP address"
      },
      {
        "letter": "D",
        "text": "Place Web Application Proxy servers in a perimeter network and keep AD FS in the internal network"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Web Application Proxy sits in the perimeter network, accepts external requests, and forwards authenticated traffic to the internal AD FS farm. The federation servers stay internal and are never exposed directly. Publishing AD FS with a public address or placing the farm in the perimeter defeats the isolation, and replacing AD FS changes the authentication model rather than the network design.\n\nExam tip: WAP in the DMZ, AD FS internal; never expose the federation farm.",
    "source": "Implement hybrid identity with Windows Server — Select a Microsoft Entra integration model",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 116,
    "domain": "identity",
    "topic": "Identity - Export error after attribute schema change",
    "stem": "After a directory schema extension, Microsoft Entra Connect fails to export a new attribute and logs an error that the attribute is not permitted. Synchronization for other attributes continues. What should the administrator do?",
    "options": [
      {
        "letter": "A",
        "text": "Reinstall the operating system on the sync server"
      },
      {
        "letter": "B",
        "text": "Disable the export run profile"
      },
      {
        "letter": "C",
        "text": "Delete the affected users from Entra ID"
      },
      {
        "letter": "D",
        "text": "Refresh the directory schema in Entra Connect and confirm the attribute is selected in the synchronization rules"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Entra Connect caches the AD DS schema and only exports attributes that are included in the connector's attribute list and the synchronization rules. Refreshing the schema and adding the attribute to the rules makes it available. Reinstalling the server, disabling exports, or deleting users does not update the cached schema and would create additional outages.\n\nExam tip: New directory attribute not flowing means refresh the schema, then update the sync rule.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 117,
    "domain": "identity",
    "topic": "Identity - Password writeback permission failure",
    "stem": "Self-service password reset works for cloud-only users but fails for synchronized users with a writeback error. Password writeback is enabled and the agents are healthy. What should you check?",
    "options": [
      {
        "letter": "A",
        "text": "That the sync connector account has the password reset permissions required for writeback on the affected objects"
      },
      {
        "letter": "B",
        "text": "That the users are members of Protected Users"
      },
      {
        "letter": "C",
        "text": "That SMB signing is enabled on the domain controllers"
      },
      {
        "letter": "D",
        "text": "That the tenant has more than one verified domain"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Password writeback is performed by the sync service using its connector account, so the account must be able to reset passwords on the target users and organizational units. If permissions were delegated away or the users were moved to a protected OU, the reset fails only for those objects. Protected Users, SMB signing, and domain count do not control writeback authorisation.\n\nExam tip: Writeback failures are usually a delegation problem on the OU that holds the users.",
    "source": "Implement hybrid identity with Windows Server — Implement Seamless Single Sign-On",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 118,
    "domain": "identity",
    "topic": "Identity - Hybrid join device registration path",
    "stem": "Review the diagram. A Windows Server or Windows client must become Microsoft Entra hybrid joined. Which service principal and endpoint pair performs the device registration?",
    "options": [
      {
        "letter": "A",
        "text": "The Windows LAPS schema extension and the Intune endpoint"
      },
      {
        "letter": "B",
        "text": "The DHCP authorisation record and the DNS zone"
      },
      {
        "letter": "C",
        "text": "The AD FS token-signing certificate and the federation endpoint"
      },
      {
        "letter": "D",
        "text": "The Device Registration Service configuration in AD DS and the enterprise registration endpoint"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Hybrid join uses a service connection point published in AD DS that points the device to the Device Registration Service, and the device registers with the Microsoft Entra enterprise registration endpoint. That produces a device object that Conditional Access can evaluate. AD FS certificates, LAPS schema, and DHCP or DNS records do not register a device with Entra ID.\n\nExam tip: Hybrid join needs the SCP in AD DS plus the device registration endpoint.",
    "source": "Implement hybrid identity with Windows Server — Plan for Microsoft Entra integration",
    "diagram": "hybrid-identity-architecture",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 119,
    "domain": "identity",
    "topic": "Identity - Connector space versus metaverse",
    "stem": "Review the diagram. An object moves through the synchronization engine. Which statement correctly describes the relationship between the connector space and the metaverse?",
    "options": [
      {
        "letter": "A",
        "text": "The connector space holds the joined, consolidated object, and the metaverse holds a raw copy per connected directory"
      },
      {
        "letter": "B",
        "text": "The metaverse holds a raw copy per connected directory, and the connector space holds the joined object"
      },
      {
        "letter": "C",
        "text": "Each connected directory has its own connector space, and joined objects are consolidated into a single metaverse object"
      },
      {
        "letter": "D",
        "text": "The metaverse is a SQL backup of the connector space"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Each connected directory, such as AD DS or Microsoft Entra ID, has its own connector space holding the objects as they appear in that directory. Rules join those objects into one metaverse object, and attribute flow determines what each connector space exports. The other options reverse the roles or describe the metaverse as a backup, which it is not.\n\nExam tip: Connector space equals per-directory view; metaverse equals the joined identity.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "diagram": "hybrid-identity-architecture",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 120,
    "domain": "identity",
    "topic": "Identity - Cloud Sync provisioning log diagnosis",
    "stem": "Microsoft Entra Cloud Sync reports that a user was not provisioned, but the agent shows as healthy. Where should the administrator look first?",
    "options": [
      {
        "letter": "A",
        "text": "The Windows event log on a domain controller"
      },
      {
        "letter": "B",
        "text": "The DNS forwarders on the agent server"
      },
      {
        "letter": "C",
        "text": "The BitLocker recovery keys in AD DS"
      },
      {
        "letter": "D",
        "text": "The provisioning logs for the configuration, filtered to the user"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Cloud Sync records each provisioning decision in the Microsoft Entra provisioning logs, including skipped objects and the reason, such as a scope filter or an attribute mapping issue. Filtering the log to the user shows exactly why the object was excluded. Domain controller event logs, DNS forwarders, and BitLocker keys do not explain a provisioning scope decision.\n\nExam tip: Cloud Sync troubleshooting starts in the provisioning logs, not on the agent.",
    "source": "Implement hybrid identity with Windows Server — Implement Microsoft Entra Cloud Sync",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 121,
    "domain": "workloads",
    "topic": "Workloads - Arc agent for non-Azure servers",
    "stem": "A company wants to manage 150 on-premises Windows Servers from Azure, including policy, inventory, and updates, without migrating them. What must be installed on each server?",
    "options": [
      {
        "letter": "A",
        "text": "The Azure Site Recovery mobility service"
      },
      {
        "letter": "B",
        "text": "The Microsoft Entra Connect sync agent"
      },
      {
        "letter": "C",
        "text": "The Azure File Sync agent"
      },
      {
        "letter": "D",
        "text": "The Azure Connected Machine agent"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "The Azure Connected Machine agent, installed with the Azure Arc setup package, registers a non-Azure server as an Arc-enabled server resource so Azure services can manage it. Site Recovery mobility service supports replication, the sync agent handles identity, and the File Sync agent handles file shares; none of them project the server into Azure as a managed resource.\n\nExam tip: Azure Arc-enabled servers start with the Connected Machine agent on each machine.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Connect Windows Server machines to Azure through Azure Arc",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 122,
    "domain": "workloads",
    "topic": "Workloads - Arc-enabled server resource type",
    "stem": "An administrator queries Azure Resource Graph for all servers onboarded to Azure Arc. Which resource type identifies those servers?",
    "options": [
      {
        "letter": "A",
        "text": "Microsoft.OperationalInsights/workspaces"
      },
      {
        "letter": "B",
        "text": "Microsoft.Compute/virtualMachines"
      },
      {
        "letter": "C",
        "text": "Microsoft.HybridCompute/machines"
      },
      {
        "letter": "D",
        "text": "Microsoft.ConnectedVMware/virtualMachines"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Arc-enabled servers are represented as Microsoft.HybridCompute/machines resources, which is why they appear in resource groups, support tags, and can be targeted by Azure Policy and role assignments. Microsoft.Compute/virtualMachines is for Azure-hosted VMs, the VMware type is for Arc-enabled VMware vSphere, and the OperationalInsights type is a Log Analytics workspace.\n\nExam tip: Arc-enabled server equals Microsoft.HybridCompute/machines in Resource Graph queries.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Connect Windows Server machines to Azure through Azure Arc",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 123,
    "domain": "workloads",
    "topic": "Workloads - Windows Admin Center gateway installation",
    "stem": "An administrator wants a browser-based tool to manage servers, clusters, and Hyper-V hosts without installing the full Remote Server Administration Tools on every workstation. What should the administrator install?",
    "options": [
      {
        "letter": "A",
        "text": "System Center Operations Manager"
      },
      {
        "letter": "B",
        "text": "Windows Server Update Services"
      },
      {
        "letter": "C",
        "text": "Windows Admin Center on a management server or Windows 10 or later client"
      },
      {
        "letter": "D",
        "text": "Azure Arc on every managed server only"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Windows Admin Center is a locally deployed, browser-based management gateway that can be installed on Windows Server or a Windows client and then used to manage servers, clusters, Hyper-V, and storage. It does not require RSAT on each workstation. Arc is an Azure control plane for servers, Operations Manager is monitoring, and WSUS distributes updates.\n\nExam tip: WAC is a gateway you install once and reach from a browser; it is not an Azure service.",
    "source": "Manage Windows Servers with Windows Admin Center — Install Windows Admin Center",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 124,
    "domain": "workloads",
    "topic": "Workloads - Arc agent outbound connectivity",
    "stem": "A firewall team must allow an on-premises server to register with Azure Arc. Which connectivity pattern should the Arc agent use?",
    "options": [
      {
        "letter": "A",
        "text": "Outbound TCP 443 to the required Azure Arc and dependent service endpoints"
      },
      {
        "letter": "B",
        "text": "Inbound TCP 443 from Azure to the server"
      },
      {
        "letter": "C",
        "text": "Outbound TCP 445 to Azure file shares"
      },
      {
        "letter": "D",
        "text": "Inbound TCP 5985 for WinRM"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "The Connected Machine agent initiates outbound HTTPS connections to the Azure Arc service and to endpoints for extensions, policy, and monitoring. No inbound port is opened, which is why Arc works in segmented networks. Inbound 443, SMB 445, and WinRM 5985 are not part of the Arc registration path.\n\nExam tip: Arc is outbound 443 only; if it cannot register, check proxy and TLS inspection first.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Plan and deploy Azure Arc-enabled servers",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 125,
    "domain": "workloads",
    "topic": "Workloads - Arc VM extension deployment",
    "stem": "A company wants to collect performance and event data from Arc-enabled servers into a Log Analytics workspace. Which approach should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Install the Azure Monitor Agent as an Arc VM extension and associate a data collection rule"
      },
      {
        "letter": "B",
        "text": "Enable the legacy Log Analytics agent through Group Policy only"
      },
      {
        "letter": "C",
        "text": "Configure a file share and upload logs manually"
      },
      {
        "letter": "D",
        "text": "Enable Azure File Sync on each server"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Arc-enabled servers support VM extensions, and the Azure Monitor Agent extension is deployed and managed from Azure. A data collection rule defines which performance counters and event logs are collected and to which workspace. The legacy agent is retired, manual uploads do not scale, and File Sync is a file service rather than a monitoring pipeline.\n\nExam tip: On Arc servers, agents are extensions; pair Azure Monitor Agent with a data collection rule.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Manage Azure Arc-enabled servers",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 126,
    "domain": "workloads",
    "topic": "Workloads - Azure Update Manager for Arc servers",
    "stem": "A company must patch both Azure VMs and on-premises Arc-enabled servers on a single schedule with compliance reporting in Azure. Which service should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Automation Desired State Configuration"
      },
      {
        "letter": "B",
        "text": "Windows Server Update Services on each site"
      },
      {
        "letter": "C",
        "text": "Azure Update Manager"
      },
      {
        "letter": "D",
        "text": "Microsoft Configuration Manager only"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Azure Update Manager assesses and installs updates on Azure VMs and Arc-enabled servers, with maintenance configurations, schedules, and compliance reporting in Azure. WSUS is site-scoped and does not provide the Azure reporting plane. Configuration Manager can patch but requires its own infrastructure and is not the native Azure service. DSC configures state rather than orchestrating update runs.\n\nExam tip: One patching plane for Azure and on-premises means Azure Update Manager.",
    "source": "Manage Azure updates — Manage updates for Azure Arc-enabled servers",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 127,
    "domain": "workloads",
    "topic": "Workloads - Data Collector Set baseline",
    "stem": "You must record processor, memory, disk, and network counters every 15 seconds for seven days on a file server, then analyse the collected data offline. Which tool should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Resource Monitor"
      },
      {
        "letter": "B",
        "text": "Task Manager"
      },
      {
        "letter": "C",
        "text": "Reliability Monitor"
      },
      {
        "letter": "D",
        "text": "A Data Collector Set in Performance Monitor"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A Data Collector Set can run a scheduled counter log for days and write the samples to a binary log for later analysis in Performance Monitor. Resource Monitor and Task Manager show only live activity, and Reliability Monitor tracks stability events rather than performance counters. A Data Collector Set is the supported way to capture a long baseline.\n\nExam tip: Long-running counter capture means Data Collector Sets.",
    "source": "Monitor Windows Server performance - Use Data Collector Sets to analyze server performance",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 128,
    "domain": "workloads",
    "topic": "Workloads - Live migration Kerberos authentication",
    "stem": "Live migration between two non-clustered Hyper-V hosts in the same domain fails with a Kerberos authentication error. You must not store credentials on either host. Which authentication method should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "NTLM"
      },
      {
        "letter": "B",
        "text": "Kerberos with constrained delegation"
      },
      {
        "letter": "C",
        "text": "CredSSP"
      },
      {
        "letter": "D",
        "text": "Certificate-based authentication"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Non-clustered live migration supports CredSSP, Kerberos, and certificate authentication. Kerberos with constrained delegation lets the source host obtain a ticket for the Microsoft Virtual System Migration Service on the destination without storing credentials. CredSSP passes the administrator's credentials to the destination, certificates are intended for hosts without a domain trust, and NTLM is not a supported live migration method.\n\nExam tip: Domain hosts plus no stored credentials means Kerberos constrained delegation.",
    "source": "Implement high availability of Windows Server VMs - Implement Hyper-V VM live migration",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 129,
    "domain": "workloads",
    "topic": "Workloads - Hyper-V production checkpoints",
    "stem": "Before patching a database virtual machine, an administrator must capture a point that preserves transaction consistency for the application. The VM runs supported guest services. Which checkpoint type should the administrator use?",
    "options": [
      {
        "letter": "A",
        "text": "Production checkpoint"
      },
      {
        "letter": "B",
        "text": "Standard checkpoint"
      },
      {
        "letter": "C",
        "text": "A checkpoint taken while the VM is paused"
      },
      {
        "letter": "D",
        "text": "A differencing disk created manually"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A production checkpoint uses Volume Shadow Copy Service inside the guest to create an application-consistent point, so the database can recover cleanly. A standard checkpoint saves the running state and disks without guest coordination, which can leave transactions inconsistent. Pausing the VM does not add VSS coordination, and a differencing disk is a storage construct, not a checkpoint type.\n\nExam tip: Production checkpoints are VSS-based; standard checkpoints are saved-state based.",
    "source": "Configure and manage Hyper-V virtual machines - Create and configure VMs",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "storage"
    ]
  },
  {
    "id": 130,
    "domain": "workloads",
    "topic": "Workloads - Arc run command execution",
    "stem": "An administrator needs to run a PowerShell script on an Arc-enabled server that is behind a firewall, without opening WinRM or RDP. Which capability should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Remote Desktop Gateway"
      },
      {
        "letter": "B",
        "text": "A scheduled task created in Group Policy"
      },
      {
        "letter": "C",
        "text": "Run command on the Arc-enabled server"
      },
      {
        "letter": "D",
        "text": "PowerShell remoting over WinRM from the administrator's laptop"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Run command on an Arc-enabled server executes a script through the Connected Machine agent, which already has outbound connectivity to Azure, so no inbound management port is needed. WinRM and RDP require inbound access. A Group Policy scheduled task requires domain policy refresh and does not provide on-demand execution from Azure.\n\nExam tip: Run command uses the agent's outbound channel and needs no inbound firewall rule.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Manage Azure Arc-enabled servers",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 131,
    "domain": "workloads",
    "topic": "Workloads - Arc agent registration failure diagnosis",
    "stem": "An Arc-enabled server shows as disconnected in Azure, and onboarding fails with a certificate or token error. The server has internet access. Which command should the administrator run first?",
    "options": [
      {
        "letter": "A",
        "text": "azcmagent check"
      },
      {
        "letter": "B",
        "text": "ipconfig /flushdns"
      },
      {
        "letter": "C",
        "text": "gpupdate /force"
      },
      {
        "letter": "D",
        "text": "sfc /scannow"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "The azcmagent check command tests the required endpoints, proxy configuration, and connectivity for the Connected Machine agent and reports which step fails. That narrows the problem to DNS, proxy, TLS inspection, or a missing endpoint. Flushing DNS, refreshing policy, and scanning system files do not validate the Arc registration path.\n\nExam tip: Start Arc agent troubleshooting with azcmagent check, then read the agent logs.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Troubleshoot Azure Arc-enabled servers",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 132,
    "domain": "workloads",
    "topic": "Workloads - Arc agent service account and identity",
    "stem": "An Arc-enabled server stops reporting after a security hardening change. The agent service fails to start. Which condition should the administrator verify first?",
    "options": [
      {
        "letter": "A",
        "text": "The Himds and related Arc services are running under the required identity"
      },
      {
        "letter": "B",
        "text": "The server has the DHCP Server role installed"
      },
      {
        "letter": "C",
        "text": "The server has been promoted to a domain controller"
      },
      {
        "letter": "D",
        "text": "SMB 1.0 is disabled"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "The Connected Machine agent runs local services that authenticate to Azure with the machine's assigned identity. Hardening that removes service logon rights or changes the service account prevents the service from starting, so the service identity is the first thing to check. The DHCP role, domain controller promotion, and the SMB 1.0 state have no bearing on whether the agent service can start.\n\nExam tip: If the agent service will not start, check the service identity before the network.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Troubleshoot Azure Arc-enabled servers",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 133,
    "domain": "workloads",
    "topic": "Workloads - Arc private link scope design",
    "stem": "A regulated company requires that Arc-enabled servers communicate with Azure only over private IP addresses. Which design should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Firewall with FQDN filtering only"
      },
      {
        "letter": "B",
        "text": "Azure Front Door in front of the Arc service"
      },
      {
        "letter": "C",
        "text": "An Azure Arc private link scope with private endpoints, and DNS resolution to those endpoints"
      },
      {
        "letter": "D",
        "text": "A site-to-site VPN with public Arc endpoints"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "An Arc private link scope associates servers with private endpoints for the Arc and dependent services, and DNS must resolve the service names to those private addresses. That keeps traffic off the public endpoints. A VPN that still targets public endpoints, FQDN filtering, and Front Door do not provide private connectivity to the Arc control plane.\n\nExam tip: Private Link for Arc means a private link scope plus private DNS zones.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Plan and deploy Azure Arc-enabled servers",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 134,
    "domain": "workloads",
    "topic": "Workloads - Arc-enabled server domain membership",
    "stem": "A company wants to onboard workgroup servers in a DMZ to Azure Arc for inventory and patching. What is required regarding Active Directory?",
    "options": [
      {
        "letter": "A",
        "text": "The servers must run as domain controllers"
      },
      {
        "letter": "B",
        "text": "The servers must have a one-way trust to an administrative forest"
      },
      {
        "letter": "C",
        "text": "The servers must be domain joined to the production forest"
      },
      {
        "letter": "D",
        "text": "Domain membership is not required; Arc uses the machine's Azure identity"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Arc onboarding does not require AD DS domain membership. The Connected Machine agent authenticates with an Azure identity assigned to the server resource, so workgroup machines in a DMZ can be managed without extending the domain. Domain join, domain controller roles, and forest trusts are unrelated to Arc registration and would increase exposure in a perimeter network.\n\nExam tip: Arc does not need domain join; it needs outbound 443 and an Azure identity.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Plan and deploy Azure Arc-enabled servers",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 135,
    "domain": "workloads",
    "topic": "Workloads - Defender for Servers on Arc machines",
    "stem": "A company wants threat detection and vulnerability assessment for both Azure VMs and Arc-enabled servers from a single plan. Which configuration should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Enable Microsoft Defender for Servers Plan 2 and auto-provision the agents"
      },
      {
        "letter": "B",
        "text": "Install a third-party antivirus only"
      },
      {
        "letter": "C",
        "text": "Enable Microsoft Defender for Cloud Apps"
      },
      {
        "letter": "D",
        "text": "Enable Microsoft Defender for DNS"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Defender for Servers covers Azure VMs, Arc-enabled servers, and multicloud machines, and Plan 2 adds vulnerability assessment, file integrity monitoring, and just-in-time access. Auto-provisioning deploys the required agents through the Arc extension mechanism. A third-party antivirus alone does not provide the cloud posture and alerting plane, and Defender for Cloud Apps and Defender for DNS protect different workloads.\n\nExam tip: Defender for Servers Plan 2 is the plan that includes vulnerability assessment and JIT.",
    "source": "Administer and manage Windows Server IaaS Virtual Machine remotely — Configure just-in-time administration",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 136,
    "domain": "workloads",
    "topic": "Workloads - Azure Migrate appliance discovery",
    "stem": "A company must inventory VMware virtual machines, their dependencies, and readiness for Azure before a migration. Which component performs agentless discovery?",
    "options": [
      {
        "letter": "A",
        "text": "The Azure Migrate appliance deployed in the VMware environment"
      },
      {
        "letter": "B",
        "text": "The Azure Connected Machine agent on each VM"
      },
      {
        "letter": "C",
        "text": "The Azure Site Recovery mobility service"
      },
      {
        "letter": "D",
        "text": "Windows Admin Center"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "The Azure Migrate appliance is deployed to the source environment, discovers VMware VMs and their configuration through vCenter, and sends metadata to Azure Migrate for assessment. Arc agents are for post-migration management, the mobility service is used for replication, and WAC manages individual servers rather than producing a migration inventory.\n\nExam tip: Agentless VMware discovery uses the Azure Migrate appliance connected to vCenter.",
    "source": "Migrate on-premises workloads to Azure — Assess on-premises workloads with Azure Migrate",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 137,
    "domain": "workloads",
    "topic": "Workloads - Azure Migrate dependency analysis",
    "stem": "An assessment groups servers incorrectly because the team cannot see which servers communicate with each other. Which Azure Migrate capability should they enable?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Policy guest configuration"
      },
      {
        "letter": "B",
        "text": "Azure Update Manager assessments"
      },
      {
        "letter": "C",
        "text": "Storage Migration Service inventory"
      },
      {
        "letter": "D",
        "text": "Agentless dependency analysis, or agent-based dependency analysis where required"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Dependency analysis maps network connections between discovered machines so servers can be grouped into applications for assessment and wave planning. Azure Migrate supports agentless dependency analysis for VMware environments and agent-based analysis for other cases. Guest configuration, update assessment, and Storage Migration Service inventory do not produce connection maps.\n\nExam tip: Dependency maps define migration waves; enable analysis before finalising groups.",
    "source": "Migrate on-premises workloads to Azure — Assess on-premises workloads with Azure Migrate",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 138,
    "domain": "workloads",
    "topic": "Workloads - Server Core management without a GUI",
    "stem": "A newly deployed Server Core installation must be configured with a static IP address, computer name, and domain join, but no graphical tools are available locally. Which tool should the administrator use?",
    "options": [
      {
        "letter": "A",
        "text": "SConfig"
      },
      {
        "letter": "B",
        "text": "Control Panel"
      },
      {
        "letter": "C",
        "text": "Server Manager with Desktop Experience"
      },
      {
        "letter": "D",
        "text": "Windows Admin Center installed locally on the server"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "SConfig is the built-in text menu on Server Core that configures networking, computer name, domain or workgroup membership, Windows Update, and remote management. It is designed for exactly this initial configuration. Control Panel and the full Server Manager require Desktop Experience, and Windows Admin Center is a remote gateway rather than a local console tool on Server Core.\n\nExam tip: First boot on Server Core means SConfig, then switch to remote management.",
    "source": "Deploy Windows Server — Install Windows Server",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "ad-ds",
      "troubleshooting"
    ]
  },
  {
    "id": 139,
    "domain": "workloads",
    "topic": "Workloads - Arc connection direction",
    "stem": "Review the diagram. An on-premises server is onboarded to Azure Arc. Which statement correctly describes the connection between the server and Azure?",
    "options": [
      {
        "letter": "A",
        "text": "The Connected Machine agent initiates an outbound connection and maintains a channel to Azure"
      },
      {
        "letter": "B",
        "text": "The server must be reachable over RDP from Azure"
      },
      {
        "letter": "C",
        "text": "Azure ExpressRoute is mandatory for Arc registration"
      },
      {
        "letter": "D",
        "text": "Azure initiates an inbound connection to the server over TCP 443"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "The Connected Machine agent on the server opens outbound HTTPS connections and maintains the channel used for inventory, extensions, policy, and run command. Azure never connects inbound, so no perimeter port is opened. RDP is not used, and ExpressRoute is an optional network path rather than a requirement for Arc.\n\nExam tip: The agent always dials out; Arc never needs an inbound firewall rule.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Plan and deploy Azure Arc-enabled servers",
    "diagram": "arc-hybrid-management",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 140,
    "domain": "workloads",
    "topic": "Workloads - Arc-enabled server capabilities",
    "stem": "A team is evaluating Azure Arc for existing on-premises servers. Which two capabilities does Arc provide? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "Projecting servers into Azure Resource Manager for inventory, tags, and role assignments"
      },
      {
        "letter": "B",
        "text": "Applying Azure Policy guest configuration and VM extensions to non-Azure servers"
      },
      {
        "letter": "C",
        "text": "Automatically converting physical servers into Azure VMs"
      },
      {
        "letter": "D",
        "text": "Replacing Active Directory Domain Services with Microsoft Entra ID"
      }
    ],
    "answers": [
      "A",
      "B"
    ],
    "explanation": "Arc projects servers into Azure Resource Manager as hybrid compute resources, so they gain resource groups, tags, Azure RBAC, Resource Graph inventory, policy, and extensions. It does not virtualise or migrate a physical server by itself, and it does not replace AD DS; directory services remain a separate decision.\n\nExam tip: Arc extends the Azure control plane to a server; it does not move or replace the server.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Connect Windows Server machines to Azure through Azure Arc",
    "level": "hard",
    "style": "multi",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 141,
    "domain": "workloads",
    "topic": "Workloads - Extended Security Updates through Arc",
    "stem": "A company still runs Windows Server 2012 R2 on-premises and needs security updates after end of support. The servers are onboarded to Azure Arc. Which option provides the updates?",
    "options": [
      {
        "letter": "A",
        "text": "Windows Server Update Services with a custom product category"
      },
      {
        "letter": "B",
        "text": "Microsoft Defender for Identity"
      },
      {
        "letter": "C",
        "text": "Extended Security Updates delivered through Azure Arc-enabled servers"
      },
      {
        "letter": "D",
        "text": "A Windows Server 2022 licence key applied to the old servers"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Arc-enabled servers can receive Extended Security Updates for out-of-support versions such as Windows Server 2012 and 2012 R2, billed through the Azure subscription. A newer licence key does not make the older operating system supported, WSUS cannot manufacture updates that Microsoft no longer publishes for free, and Defender for Identity is a detection product.\n\nExam tip: Azure Arc is the delivery path for on-premises ESU on out-of-support servers.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Deliver Extended Security Updates for Windows Server",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 142,
    "domain": "workloads",
    "topic": "Workloads - Server Core role support",
    "stem": "An administrator plans a Server Core deployment and must confirm that a planned role is supported. Which statement is correct?",
    "options": [
      {
        "letter": "A",
        "text": "Server Core cannot run Hyper-V"
      },
      {
        "letter": "B",
        "text": "Server Core requires Desktop Experience for AD DS"
      },
      {
        "letter": "C",
        "text": "Server Core supports the core infrastructure roles such as AD DS, DNS, DHCP, Hyper-V, and file services"
      },
      {
        "letter": "D",
        "text": "Server Core supports only the DNS role"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Server Core runs the full Windows Server platform without the desktop shell and supports AD DS, DNS, DHCP, Hyper-V, file services, Windows Server Update Services, and most infrastructure roles. It cannot run roles that depend on the graphical shell, such as some remote desktop and media components, but the core infrastructure set is fully supported.\n\nExam tip: Server Core is a shell choice, not a reduced platform; verify only shell-dependent roles.",
    "source": "Deploy Windows Server — Install Windows Server",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "ad-ds"
    ]
  },
  {
    "id": 143,
    "domain": "workloads",
    "topic": "Workloads - Hyper-V generation 2 features",
    "stem": "You create a new virtual machine on a Windows Server 2025 Hyper-V host and need UEFI firmware with Secure Boot and a virtual TPM. Which virtual machine generation must you select?",
    "options": [
      {
        "letter": "A",
        "text": "A generation 1 VM with a synthetic network adapter"
      },
      {
        "letter": "B",
        "text": "Generation 2"
      },
      {
        "letter": "C",
        "text": "Generation 1"
      },
      {
        "letter": "D",
        "text": "Either generation, because both support vTPM"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Generation 2 virtual machines use UEFI firmware and support Secure Boot and a virtual TPM, which generation 1 virtual machines cannot provide because they emulate a legacy BIOS. Generation 1 also relies on IDE controllers for boot disks. The synthetic network adapter is available to both generations, so it does not decide the choice.\n\nExam tip: UEFI, Secure Boot, and vTPM all point to generation 2.",
    "source": "Configure and manage Hyper-V virtual machines - List the virtual machine generation versions",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 144,
    "domain": "workloads",
    "topic": "Workloads - Enable PowerShell remoting on a server",
    "stem": "An administrator needs to run commands on a remote workgroup server from a management workstation using PowerShell. Which command enables the required listener on the target?",
    "options": [
      {
        "letter": "A",
        "text": "Set-NetFirewallProfile -Enabled False"
      },
      {
        "letter": "B",
        "text": "Install-WindowsFeature Web-Server"
      },
      {
        "letter": "C",
        "text": "New-Item -ItemType Directory C:\\Remoting"
      },
      {
        "letter": "D",
        "text": "Enable-PSRemoting -Force"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Enable-PSRemoting configures the WinRM service, creates the HTTP listener on port 5985, and adds the firewall rules that allow PowerShell remoting. Disabling the firewall is an unsafe substitute, installing a web server is unrelated, and creating a folder does nothing for remoting.\n\nExam tip: Enable-PSRemoting sets up WinRM plus the firewall rules in one step.",
    "source": "Manage Windows Servers with Windows Admin Center — Manage servers with Windows Admin Center",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 145,
    "domain": "workloads",
    "topic": "Workloads - Agent-based migration for physical servers",
    "stem": "A company must migrate physical Windows Servers to Azure. VMware agentless replication is not available because the servers are not virtualised. Which Azure Migrate approach should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Agentless VMware migration through vCenter"
      },
      {
        "letter": "B",
        "text": "Azure File Sync"
      },
      {
        "letter": "C",
        "text": "Azure Site Recovery for Hyper-V only"
      },
      {
        "letter": "D",
        "text": "Agent-based migration with the mobility service installed on each server"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Azure Migrate supports agent-based migration for physical servers and other non-VMware sources. The mobility service is installed on each server, replicates to a cache storage account, and the server is test-migrated and then cut over. Agentless VMware replication needs vCenter, File Sync is a file service, and Hyper-V replication requires Hyper-V hosts.\n\nExam tip: Physical servers use agent-based replication; only VMware offers agentless discovery and replication.",
    "source": "Migrate on-premises workloads to Azure — Migrate physical servers with Azure Migrate",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 146,
    "domain": "workloads",
    "topic": "Workloads - Test migration before cutover",
    "stem": "Before a production cutover, a team must verify that a replicated server starts correctly in Azure and that its application responds. What should the team perform?",
    "options": [
      {
        "letter": "A",
        "text": "A DNS zone transfer"
      },
      {
        "letter": "B",
        "text": "A test migration to an isolated virtual network"
      },
      {
        "letter": "C",
        "text": "A permanent failover of the production server"
      },
      {
        "letter": "D",
        "text": "A backup restore to the original host"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A test migration creates a temporary Azure VM from replicated data in an isolated network so the team can validate boot, drivers, and application behaviour without affecting production replication. A permanent failover ends replication and is the cutover itself. A local restore and a DNS zone transfer do not validate the Azure target.\n\nExam tip: Always test-migrate into an isolated network before the final cutover.",
    "source": "Migrate on-premises workloads to Azure — Migrate physical servers with Azure Migrate",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 147,
    "domain": "workloads",
    "topic": "Workloads - Add Desktop Experience to Server Core",
    "stem": "An application installer requires the full graphical shell, but the server was deployed as Server Core. Which command adds the graphical management tools and shell?",
    "options": [
      {
        "letter": "A",
        "text": "Disable-WindowsOptionalFeature -FeatureName ServerCore"
      },
      {
        "letter": "B",
        "text": "Install-WindowsFeature Server-Gui-Mgmt-Infra, Server-Gui-Shell"
      },
      {
        "letter": "C",
        "text": "Uninstall-WindowsFeature Server-Gui-Shell"
      },
      {
        "letter": "D",
        "text": "Set-SmbServerConfiguration -EnableSMB1Protocol $true"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Server Core and Desktop Experience are installation options of the same platform. Installing the Server-Gui-Mgmt-Infra and Server-Gui-Shell features adds the graphical shell and management tools, after which a restart completes the conversion. Removing the shell goes the other direction, and SMB or optional feature changes are unrelated.\n\nExam tip: Converting Core to Desktop Experience is a feature installation plus a restart.",
    "source": "Deploy Windows Server — Install Windows Server",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "ad-ds"
    ]
  },
  {
    "id": 148,
    "domain": "workloads",
    "topic": "Workloads - Hotpatch for Arc-enabled servers",
    "stem": "A company wants to reduce reboots on internet-facing servers by applying operating system security fixes without a restart each month. Which combination is required?",
    "options": [
      {
        "letter": "A",
        "text": "Windows 10 clients with Fast Startup enabled"
      },
      {
        "letter": "B",
        "text": "Windows Server 2025 on Arc-enabled servers, or an Azure Edition VM, with hotpatching enabled"
      },
      {
        "letter": "C",
        "text": "Any Windows Server 2016 server with WSUS only"
      },
      {
        "letter": "D",
        "text": "Windows Server 2019 with SMB 1.0 enabled"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Hotpatch applies security updates to running processes so many monthly updates no longer require a restart. It is supported on Windows Server 2025, including Arc-enabled servers, and on Azure Edition VMs, and it requires the hotpatch capability to be enabled and orchestrated through Azure Update Manager. Older versions, WSUS alone, and client Fast Startup do not provide hotpatching.\n\nExam tip: Hotpatch equals Windows Server 2025 or Azure Edition plus Update Manager orchestration.",
    "source": "Manage Azure updates — Manage updates for Azure Arc-enabled servers",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 149,
    "domain": "workloads",
    "topic": "Workloads - Shielded VMs and Host Guardian Service",
    "stem": "Tailwind Financial must prevent Hyper-V administrators from viewing the memory or virtual disks of a domain controller VM, and hosts must prove their health before the VM starts. Which solution should you deploy?",
    "options": [
      {
        "letter": "A",
        "text": "Generation 2 VMs with Secure Boot enabled"
      },
      {
        "letter": "B",
        "text": "BitLocker on the host operating system volume"
      },
      {
        "letter": "C",
        "text": "Credential Guard on each Hyper-V host"
      },
      {
        "letter": "D",
        "text": "A guarded fabric with Host Guardian Service and shielded VMs"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A guarded fabric uses the Host Guardian Service to attest host health and release the key protector for a shielded VM, whose state and disks are encrypted and whose console and debugging access are blocked. Secure Boot alone does not stop an administrator with host access, BitLocker on the host volume does not protect a running VM, and Credential Guard protects host credentials rather than guest data.\n\nExam tip: Shielded VMs need HGS attestation, not just Secure Boot.",
    "source": "Secure Hyper-V workloads - Implement a shielded VM",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 150,
    "domain": "workloads",
    "topic": "Workloads - App compatibility feature on demand",
    "stem": "A Server Core server must run a legacy management component that depends on a small subset of graphical libraries, but the company does not want the full desktop shell. What should you install?",
    "options": [
      {
        "letter": "A",
        "text": "Windows Subsystem for Linux"
      },
      {
        "letter": "B",
        "text": "The Server Core App Compatibility feature on demand"
      },
      {
        "letter": "C",
        "text": "The full Desktop Experience"
      },
      {
        "letter": "D",
        "text": "The Hyper-V role"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "The Server Core App Compatibility feature on demand adds a subset of binaries and libraries from the desktop shell so applications that need them can run, without installing the full graphical interface. Installing Desktop Experience adds the whole shell and its patch surface. Hyper-V and Windows Subsystem for Linux do not supply the missing components.\n\nExam tip: App Compatibility FOD is the middle ground between Core and Desktop Experience.",
    "source": "Deploy Windows Server — Install Windows Server",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "ad-ds"
    ]
  },
  {
    "id": 151,
    "domain": "workloads",
    "topic": "Workloads - Arc extension provisioning failure",
    "stem": "An Azure Monitor Agent extension deployment to an Arc-enabled server fails with a provisioning error, while the server shows as connected. What should the administrator check first?",
    "options": [
      {
        "letter": "A",
        "text": "The domain functional level"
      },
      {
        "letter": "B",
        "text": "The BitLocker status of the operating system volume"
      },
      {
        "letter": "C",
        "text": "The DNS zone transfer settings"
      },
      {
        "letter": "D",
        "text": "The extension status message and the agent logs on the server for download or prerequisite errors"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Extension installation is performed by the Connected Machine agent, and the status message plus the agent logs record whether the package could be downloaded, whether prerequisites were met, and whether the installer failed. A connected status only confirms the control channel. Functional level, BitLocker, and zone transfers do not affect extension provisioning.\n\nExam tip: Read the extension status message before redeploying; it usually names the failing step.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Troubleshoot Azure Arc-enabled servers",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 152,
    "domain": "workloads",
    "topic": "Workloads - WinRM negotiation failure",
    "stem": "An administrator receives a WinRM cannot complete the operation error when connecting to a server in another subnet. Test-WSMan succeeds locally on the target. What is the most likely cause?",
    "options": [
      {
        "letter": "A",
        "text": "The server has SMB signing enabled"
      },
      {
        "letter": "B",
        "text": "TCP 5985 is blocked between the subnets, or the listener is bound to a different address"
      },
      {
        "letter": "C",
        "text": "The target server has too many user profiles"
      },
      {
        "letter": "D",
        "text": "The AD Recycle Bin is disabled"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Local Test-WSMan success shows the WinRM service and listener work on the target, so the failure is on the network path. A firewall rule blocking 5985, or a listener bound to a specific address, prevents the remote client from reaching it. Profile count, the recycle bin, and SMB signing do not block the WinRM HTTP listener.\n\nExam tip: If WinRM works locally but not remotely, test the port path before touching the service.",
    "source": "Manage Windows Servers with Windows Admin Center — Manage servers with Windows Admin Center",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "ad-ds",
      "troubleshooting"
    ]
  },
  {
    "id": 153,
    "domain": "workloads",
    "topic": "Workloads - Migrate versus Arc decision",
    "stem": "A company has 400 on-premises servers. Fifty will be retired, 200 must move to Azure, and 150 must stay on-premises but be managed from Azure. Which combination should the architecture use?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Migrate for the 200 migrations and Azure Arc for the 150 remaining servers"
      },
      {
        "letter": "B",
        "text": "Azure Arc for all 400 servers and no migration"
      },
      {
        "letter": "C",
        "text": "Azure Migrate for all 400 servers"
      },
      {
        "letter": "D",
        "text": "Windows Admin Center for all 400 servers only"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Azure Migrate discovers, assesses, and replicates servers that will move to Azure, while Azure Arc projects servers that stay on-premises into Azure for management. Using each service for its purpose covers both halves of the estate. Arc does not perform migration, and Migrate is unnecessary for servers that are not moving. WAC alone provides no cloud management plane.\n\nExam tip: Migrate moves, Arc manages in place; most hybrid estates need both.",
    "source": "Migrate on-premises workloads to Azure — Introduction to Azure Migrate",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 154,
    "domain": "workloads",
    "topic": "Workloads - Arc gateway for proxy environments",
    "stem": "A company has 500 Arc-enabled servers behind an explicit proxy that only permits a small number of FQDNs. Onboarding new servers fails because too many endpoints are required. Which feature reduces the endpoint list?",
    "options": [
      {
        "letter": "A",
        "text": "Azure ExpressRoute with public peering"
      },
      {
        "letter": "B",
        "text": "A second Connected Machine agent"
      },
      {
        "letter": "C",
        "text": "Azure Front Door"
      },
      {
        "letter": "D",
        "text": "Azure Arc gateway"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "The Arc gateway is a resource that consolidates the required Arc endpoints behind a single FQDN, so the proxy allowlist becomes much smaller and onboarding is simpler. ExpressRoute changes the network path but not the endpoint list, a second agent is not supported for this purpose, and Front Door is an application delivery service.\n\nExam tip: Many Arc endpoints plus a strict proxy allowlist equals the Arc gateway.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Plan and deploy Azure Arc-enabled servers",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 155,
    "domain": "workloads",
    "topic": "Workloads - Roles requiring Desktop Experience",
    "stem": "A design must run Remote Desktop Session Host with the full desktop and a media streaming component. The team wants Server Core for everything else. What should you conclude?",
    "options": [
      {
        "letter": "A",
        "text": "Server Core supports every role without exception"
      },
      {
        "letter": "B",
        "text": "The components can run on Nano Server"
      },
      {
        "letter": "C",
        "text": "The components can run in a Windows container on Server Core"
      },
      {
        "letter": "D",
        "text": "Those components require the Desktop Experience installation option"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Some roles and features depend on the graphical shell and are only available with Desktop Experience, including Remote Desktop Session Host with a full desktop and certain media or shell-dependent components. Server Core is not universally capable. Nano Server has a narrower role set still, and a Windows container cannot host an interactive desktop session for users.\n\nExam tip: Check the role's installation option support before committing a fleet to Server Core.",
    "source": "Deploy Windows Server — Install Windows Server",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "ad-ds"
    ]
  },
  {
    "id": 156,
    "domain": "workloads",
    "topic": "Workloads - Guest cluster shared VHDX",
    "stem": "A test environment must run a two-node failover cluster inside Hyper-V virtual machines. The guest cluster needs shared storage, but the hosts have no iSCSI target or virtual Fibre Channel adapter. What should you attach to the VMs?",
    "options": [
      {
        "letter": "A",
        "text": "Dynamic VHD disks located on the host"
      },
      {
        "letter": "B",
        "text": "Pass-through disks"
      },
      {
        "letter": "C",
        "text": "Shared VHDX virtual disks"
      },
      {
        "letter": "D",
        "text": "Differencing disks"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A shared VHDX is a virtual disk that multiple virtual machines can attach at the same time, which lets a guest failover cluster use shared storage without iSCSI or virtual Fibre Channel. Differencing disks and ordinary dynamic VHDs cannot be shared concurrently, and pass-through disks are dedicated to one VM. The shared VHDX can reside on cluster shared volumes or SMB storage.\n\nExam tip: Guest clustering without a SAN or iSCSI means shared VHDX.",
    "source": "Configure and manage Hyper-V virtual machines - Implement guest clusters using shared VHDX",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "hybrid",
      "storage"
    ]
  },
  {
    "id": 157,
    "domain": "workloads",
    "topic": "Workloads - Update Manager assessment on Arc server",
    "stem": "Azure Update Manager shows an Arc-enabled server as not assessed, although the machine is connected and other extensions work. Which item should the administrator verify first?",
    "options": [
      {
        "letter": "A",
        "text": "The server has SMB 1.0 enabled"
      },
      {
        "letter": "B",
        "text": "The Azure Monitor Agent or update extension is healthy and the machine's periodic assessment is enabled"
      },
      {
        "letter": "C",
        "text": "The server's time zone matches the Azure region"
      },
      {
        "letter": "D",
        "text": "The server is a domain controller"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Update Manager relies on an extension and on periodic assessment being enabled, so an unhealthy extension or a disabled assessment setting produces no compliance data even when the machine is connected. Time zone, domain controller status, and SMB 1.0 do not affect update assessment, which is why the extension health is the first check.\n\nExam tip: No assessment data usually means the update extension or periodic assessment setting.",
    "source": "Manage Azure updates — Manage updates for Azure Arc-enabled servers",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 158,
    "domain": "workloads",
    "topic": "Workloads - Duplicate Arc machine registration",
    "stem": "After a server was rebuilt and re-onboarded, Azure shows two Arc machine resources for the same hostname, and extensions are inconsistent. What should the administrator do?",
    "options": [
      {
        "letter": "A",
        "text": "Install a second Connected Machine agent"
      },
      {
        "letter": "B",
        "text": "Remove the stale machine resource, then reconnect the agent so it registers to the correct resource"
      },
      {
        "letter": "C",
        "text": "Rename the server and keep both resources"
      },
      {
        "letter": "D",
        "text": "Delete the resource group"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Each Connected Machine agent instance maps to one Arc resource through its machine identity. Rebuilding a server without offboarding leaves a stale resource, and the new agent may register separately. Offboarding the stale resource and reconnecting the agent restores a single consistent resource. Renaming, deleting the resource group, or running two agents compounds the problem.\n\nExam tip: Offboard before you rebuild, or clean up the stale Arc resource afterwards.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Troubleshoot Azure Arc-enabled servers",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 159,
    "domain": "workloads",
    "topic": "Workloads - Extension traffic path",
    "stem": "Review the diagram. An administrator deploys a VM extension to an Arc-enabled server. Which path does the deployment take?",
    "options": [
      {
        "letter": "A",
        "text": "The extension is installed by Group Policy on the next refresh"
      },
      {
        "letter": "B",
        "text": "The administrator must copy the package to the server manually"
      },
      {
        "letter": "C",
        "text": "Azure sends the extension package to the server over an inbound SMB connection"
      },
      {
        "letter": "D",
        "text": "Azure signals the Connected Machine agent, which downloads the package from the extension endpoint and installs it locally"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Extension deployment is agent-driven. Azure records the desired extension on the machine resource, the Connected Machine agent receives the request over its outbound channel, downloads the package from the extension endpoint, and runs the installer with local system rights. There is no inbound SMB connection, no Group Policy dependency, and no manual copy.\n\nExam tip: Extensions are pull-based through the agent, not pushed inbound from Azure.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Manage Azure Arc-enabled servers",
    "diagram": "arc-hybrid-management",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 160,
    "domain": "workloads",
    "topic": "Workloads - Windows Admin Center capabilities",
    "stem": "A team is evaluating Windows Admin Center for day-to-day operations. Which two tasks can it perform? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "Manage storage pools, volumes, and SMB shares on a connected server"
      },
      {
        "letter": "B",
        "text": "Install and update roles and features on a connected server"
      },
      {
        "letter": "C",
        "text": "Replace Active Directory Domain Services as the identity store"
      },
      {
        "letter": "D",
        "text": "Provide Azure Policy guest configuration without Arc or Azure Arc onboarding"
      }
    ],
    "answers": [
      "A",
      "B"
    ],
    "explanation": "Windows Admin Center exposes server tools for storage, shares, roles and features, updates, performance, and events on connected servers and clusters. It is a management gateway, not an identity store, and Azure Policy guest configuration requires the machine to be represented in Azure, either as an Azure VM or through Arc.\n\nExam tip: WAC manages the server; it does not replace AD DS or Azure governance.",
    "source": "Manage Windows Servers with Windows Admin Center — Manage servers with Windows Admin Center",
    "level": "hard",
    "style": "multi",
    "tags": [
      "hybrid",
      "storage"
    ]
  },
  {
    "id": 161,
    "domain": "workloads",
    "topic": "Workloads - Hyper-V configuration version upgrade",
    "stem": "A virtual machine created on an older host still uses configuration version 8.0 after being moved to a Windows Server 2025 host. You need features that require a newer configuration version. What should you do?",
    "options": [
      {
        "letter": "A",
        "text": "Export and re-import the VM"
      },
      {
        "letter": "B",
        "text": "Enable nested virtualization on the host"
      },
      {
        "letter": "C",
        "text": "Convert the virtual disk from VHDX to VHD"
      },
      {
        "letter": "D",
        "text": "Shut down the VM and upgrade its configuration version"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A virtual machine keeps its configuration version when it moves to a newer host, and the version determines which features the VM can use. Upgrading is a one-way operation that requires the VM to be shut down. Export and import preserves the version, nested virtualization is a separate processor feature, and changing the disk format does not change the virtual machine configuration version.\n\nExam tip: Configuration version upgrades are offline and irreversible.",
    "source": "Configure and manage Hyper-V virtual machines - List the virtual machine configuration versions",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 162,
    "domain": "workloads",
    "topic": "Workloads - Azure Migrate project scope",
    "stem": "A company must assess and migrate servers from two datacentres into one Azure subscription. What should the team create first in Azure Migrate?",
    "options": [
      {
        "letter": "A",
        "text": "An Azure Arc private link scope"
      },
      {
        "letter": "B",
        "text": "A second Entra tenant"
      },
      {
        "letter": "C",
        "text": "A project in the target region that will hold discovery, assessment, and replication artefacts"
      },
      {
        "letter": "D",
        "text": "A virtual network in each datacentre"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "An Azure Migrate project is the container for discovered inventory, assessments, and replication components, and it is created in a target region with a selected geography for the metadata. Multiple source datacentres can report into one project. Virtual networks belong to the Azure landing zone, an Arc private link scope is for Arc connectivity, and a second tenant is unnecessary.\n\nExam tip: One Migrate project can collect many sources; choose the target region deliberately.",
    "source": "Migrate on-premises workloads to Azure — Introduction to Azure Migrate",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 163,
    "domain": "workloads",
    "topic": "Workloads - PowerShell remoting over HTTPS",
    "stem": "A security policy forbids unencrypted WinRM traffic between subnets. Administrators still need PowerShell remoting. What should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "SMB signing on the file server"
      },
      {
        "letter": "B",
        "text": "A WinRM HTTPS listener on port 5986 with a server certificate trusted by the clients"
      },
      {
        "letter": "C",
        "text": "A WinRM HTTP listener on port 5985 with TrustedHosts set to star"
      },
      {
        "letter": "D",
        "text": "Remote Desktop on port 3389"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A WinRM HTTPS listener encrypts the remoting session in transit and uses TCP 5986. The listener needs a certificate whose subject matches the server name and that clients trust. An HTTP listener with a wildcard TrustedHosts entry provides no transport encryption, RDP is a different protocol, and SMB signing protects file traffic.\n\nExam tip: Encrypted remoting equals a 5986 HTTPS listener plus a trusted certificate.",
    "source": "Manage Windows Servers with Windows Admin Center — Manage servers with Windows Admin Center",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "ad-ds",
      "security"
    ]
  },
  {
    "id": 164,
    "domain": "workloads",
    "topic": "Workloads - Container isolation modes",
    "stem": "A container host will run workloads from different customers, and each container must have its own kernel and memory boundary from the host and from the other containers. Which isolation mode should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Hyper-V isolation"
      },
      {
        "letter": "B",
        "text": "Process isolation"
      },
      {
        "letter": "C",
        "text": "Windows Server container with a shared kernel"
      },
      {
        "letter": "D",
        "text": "Linux containers under WSL2"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Hyper-V isolation runs each container inside a lightweight utility VM with its own kernel, so a compromise in one container does not share the host kernel. Process isolation, used by Windows Server containers, shares the host kernel and is appropriate only for trusted workloads. WSL2 is a Linux subsystem for developer scenarios and does not provide Windows container isolation for this requirement.\n\nExam tip: Untrusted or multi-tenant containers need Hyper-V isolation.",
    "source": "Run containers on Windows Server - Define Windows Server and Hyper-V containers and isolation modes",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 165,
    "domain": "workloads",
    "topic": "Workloads - Windows container base images",
    "stem": "You need the smallest Windows container base image for a compiled .NET service that does not require PowerShell, a local logon shell, or the full Windows API surface. Which image should you choose?",
    "options": [
      {
        "letter": "A",
        "text": "Nano Server"
      },
      {
        "letter": "B",
        "text": "Server Core"
      },
      {
        "letter": "C",
        "text": "Windows"
      },
      {
        "letter": "D",
        "text": "Windows Server with Desktop Experience"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Nano Server is the smallest Windows container base image and is designed for services that do not need a local shell, PowerShell, or the complete API set. Server Core is larger and includes more components, the Windows image is larger still, and Desktop Experience is a host installation option rather than a container base image. Choose the smallest image that satisfies the application's dependencies.\n\nExam tip: Smallest footprint with no shell means Nano Server.",
    "source": "Run containers on Windows Server - Explore Docker",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 166,
    "domain": "workloads",
    "topic": "Workloads - Event log subscription delivery failure",
    "stem": "A source-initiated event subscription forwards Security logs from 40 servers to a collector. Only 12 servers deliver events. The Windows Event Collector service runs, and the subscription is enabled. What is the most likely cause?",
    "options": [
      {
        "letter": "A",
        "text": "Windows Firewall is disabled on the source servers"
      },
      {
        "letter": "B",
        "text": "The other servers cannot reach the collector over WinRM or their computer accounts cannot read the Security log"
      },
      {
        "letter": "C",
        "text": "The collector's event log has reached its maximum size"
      },
      {
        "letter": "D",
        "text": "The subscription is configured as collector-initiated"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Source-initiated subscriptions require each source to reach the collector over WinRM and the collector's computer account to be a member of Event Log Readers on each source. Those settings are per server, which explains why some sources work and others do not. A full collector log would affect all sources, collector-initiated is the opposite model, and a disabled firewall would not block delivery.\n\nExam tip: Source-initiated forwarding fails per server, so check WinRM and Event Log Readers on the silent sources.",
    "source": "Manage and monitor Windows Server event logs - Implement event log subscriptions",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "ad-ds",
      "troubleshooting"
    ]
  },
  {
    "id": 167,
    "domain": "workloads",
    "topic": "Workloads - Container host feature requirements",
    "stem": "You will run Windows containers with process isolation on a Windows Server 2025 host and manage images with Docker. Which Windows feature must you install first?",
    "options": [
      {
        "letter": "A",
        "text": "The Failover Clustering feature"
      },
      {
        "letter": "B",
        "text": "Windows Subsystem for Linux"
      },
      {
        "letter": "C",
        "text": "The Containers feature"
      },
      {
        "letter": "D",
        "text": "The Hyper-V role"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "The Containers feature provides the container runtime and image support that Docker uses on Windows Server. The Hyper-V role is additionally required for Hyper-V isolated containers, but not for process isolation. Failover Clustering is unrelated to a single container host, and WSL2 is for Linux workloads rather than Windows containers.\n\nExam tip: Process isolation needs Containers; Hyper-V isolation needs Containers plus Hyper-V.",
    "source": "Run containers on Windows Server - Prepare a Windows Server 2019 host for container deployment",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 168,
    "domain": "workloads",
    "topic": "Workloads - Arc onboarding at scale",
    "stem": "A company must onboard 800 servers to Azure Arc with minimal interactive work and controlled permissions. Which approach should you design?",
    "options": [
      {
        "letter": "A",
        "text": "Manual onboarding through the portal on each server"
      },
      {
        "letter": "B",
        "text": "A Global Administrator credential embedded in the script"
      },
      {
        "letter": "C",
        "text": "A single shared local administrator password in the script"
      },
      {
        "letter": "D",
        "text": "A service principal scoped to a resource group, used by a scripted onboarding package distributed through existing automation"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "At scale, Arc onboarding uses a service principal with the Azure Connected Machine Onboarding role scoped to the target resource group, and a generated script or package deployed through existing automation such as Group Policy or a management tool. Portal onboarding does not scale. A Global Administrator credential is excessive and dangerous, and a shared local password does not authenticate to Azure.\n\nExam tip: Arc at scale equals a scoped service principal plus a scripted deployment.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Plan and deploy Azure Arc-enabled servers",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 169,
    "domain": "workloads",
    "topic": "Workloads - WAC gateway high availability",
    "stem": "A team relies on Windows Admin Center for daily server management and wants to avoid a single point of failure. Which design should you recommend?",
    "options": [
      {
        "letter": "A",
        "text": "Installing WAC on every managed server"
      },
      {
        "letter": "B",
        "text": "A gateway on an administrator's laptop only"
      },
      {
        "letter": "C",
        "text": "Two WAC gateways in active-passive mode with a shared certificate and a load balancer or DNS name"
      },
      {
        "letter": "D",
        "text": "A single gateway on a domain controller"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Windows Admin Center supports active-passive gateway clusters, where a shared certificate and a load balancer or DNS name direct administrators to the active gateway. That removes the single point of failure. Placing the gateway on a domain controller is discouraged, per-server installations multiply management overhead, and a laptop gateway is not a shared service.\n\nExam tip: WAC high availability is an active-passive gateway pair, not per-server installs.",
    "source": "Manage Windows Servers with Windows Admin Center — Install Windows Admin Center",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 170,
    "domain": "workloads",
    "topic": "Workloads - CredSSP for second hop",
    "stem": "A PowerShell remoting session to Server A must access a file share on Server B, but the second connection fails with an access denied error. The account is correct. What is the most likely cause?",
    "options": [
      {
        "letter": "A",
        "text": "SMB signing is disabled"
      },
      {
        "letter": "B",
        "text": "The credential cannot be delegated to a second server without CredSSP or constrained delegation"
      },
      {
        "letter": "C",
        "text": "The account is a member of Protected Users"
      },
      {
        "letter": "D",
        "text": "The file share has access-based enumeration enabled"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "This is the classic double-hop problem: by default the remote session holds a delegated credential that cannot be presented to another server, so the second hop fails. CredSSP or Kerberos constrained delegation provides the delegation needed. Protected Users would block NTLM and delegation entirely, which is a different symptom, and access-based enumeration or SMB signing would not produce a credential error.\n\nExam tip: Second-hop access denied means delegation, not file permissions.",
    "source": "Manage Windows Servers with Windows Admin Center — Manage servers with Windows Admin Center",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "ad-ds",
      "troubleshooting"
    ]
  },
  {
    "id": 171,
    "domain": "workloads",
    "topic": "Workloads - Azure Monitor Agent missing performance data",
    "stem": "Thirty Azure Arc-enabled servers show as connected, but no performance counters appear in the Log Analytics workspace. The workspace exists and the data collection rule is associated with the machines. What should you verify first?",
    "options": [
      {
        "letter": "A",
        "text": "That the Azure Monitor Agent extension is installed on the servers"
      },
      {
        "letter": "B",
        "text": "That the legacy Log Analytics agent is still installed"
      },
      {
        "letter": "C",
        "text": "That the Arc-connected machine agent is running"
      },
      {
        "letter": "D",
        "text": "That the workspace is in the same region as the servers"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Arc connectivity only proves the Connected Machine agent is healthy. Performance data arrives through the Azure Monitor Agent, which must be deployed as an extension and referenced by the data collection rule. The legacy Log Analytics agent is retired and is not the path for new data collection, the workspace region does not have to match, and the Arc agent alone does not send performance counters.\n\nExam tip: Arc connected does not mean monitored; check the AMA extension and the DCR.",
    "source": "Monitor Windows Server IaaS Virtual Machines and hybrid instances - Collect data from a Windows computer in a hybrid environment",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 172,
    "domain": "workloads",
    "topic": "Workloads - Promote a Server Core member to domain controller",
    "stem": "An administrator must add a new domain controller in a branch office using a Server Core server that is already a domain member. Which command performs the promotion without the AD DS installation wizard?",
    "options": [
      {
        "letter": "A",
        "text": "Enable-PSRemoting -Force"
      },
      {
        "letter": "B",
        "text": "New-SmbShare -Name SYSVOL"
      },
      {
        "letter": "C",
        "text": "Install-ADDSDomainController -DomainName corp.contoso.com -InstallDns"
      },
      {
        "letter": "D",
        "text": "Add-Computer -DomainName corp.contoso.com"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Install-ADDSDomainController performs an unattended promotion of an existing member server to a domain controller, including DNS installation when requested, and it validates prerequisites and credentials. Add-Computer joins a computer to a domain but does not promote it, Enable-PSRemoting configures remoting, and creating an SMB share does not install AD DS.\n\nExam tip: Server Core promotion uses Install-ADDSDomainController with a credential and safe mode password.",
    "source": "Deploy and manage Active Directory Domain Services domain controllers — Deploy Active Directory Domain Services domain controllers",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "ad-ds"
    ]
  },
  {
    "id": 173,
    "domain": "workloads",
    "topic": "Workloads - Create SMB share on Server Core",
    "stem": "A Server Core file server must expose a new folder as a share with Change permission for a domain group, without any graphical tools. Which command should the administrator use?",
    "options": [
      {
        "letter": "A",
        "text": "Set-SmbServerConfiguration -EnableSMB1Protocol $true"
      },
      {
        "letter": "B",
        "text": "Grant-SmbShareAccess -Name Finance -AccountName Everyone -AccessRight Full"
      },
      {
        "letter": "C",
        "text": "New-SmbShare -Name Finance -Path D:\\Finance -ChangeAccess CONTOSO\\FinanceUsers"
      },
      {
        "letter": "D",
        "text": "New-Item -Path D:\\Finance -ItemType Directory"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "New-SmbShare creates the share and applies the requested share-level permission in one operation, and -ChangeAccess grants the specified group Change rights. Creating a folder does not share it, enabling SMB 1.0 is a protocol change, and granting Everyone Full Control is broader than the requirement and would need to be corrected afterwards.\n\nExam tip: New-SmbShare with -ChangeAccess sets share creation and permission together.",
    "source": "Manage Windows Server file servers — Configure SMB protocol",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "ad-ds",
      "storage"
    ]
  },
  {
    "id": 174,
    "domain": "workloads",
    "topic": "Workloads - Arc agent authentication identity",
    "stem": "Review the diagram. The Connected Machine agent authenticates to Azure after onboarding. Which identity does the agent use?",
    "options": [
      {
        "letter": "A",
        "text": "The administrator's personal Microsoft account"
      },
      {
        "letter": "B",
        "text": "A system-assigned managed identity created for the Arc machine resource"
      },
      {
        "letter": "C",
        "text": "The on-premises domain administrator account"
      },
      {
        "letter": "D",
        "text": "A local user account on the server"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Onboarding creates a system-assigned managed identity on the Arc machine resource, and the agent uses that identity to authenticate to Azure services. No domain or local credential is sent to Azure. The domain administrator, a local account, and a personal account are not the agent's Azure identity.\n\nExam tip: Arc machines get a managed identity at onboarding; that identity is the agent's cloud credential.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Connect Windows Server machines to Azure through Azure Arc",
    "diagram": "arc-hybrid-management",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 175,
    "domain": "workloads",
    "topic": "Workloads - Prepare Server Core for remote management",
    "stem": "A Server Core server must be administered remotely from a management workstation using PowerShell and Server Manager. Which two actions should you perform on the server? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "Enable-PSRemoting to configure WinRM and the firewall rules"
      },
      {
        "letter": "B",
        "text": "Configure-SMRemoting.exe -enable to allow Server Manager remote management"
      },
      {
        "letter": "C",
        "text": "Enable the SMB 1.0 feature"
      },
      {
        "letter": "D",
        "text": "Disable the Windows Defender Firewall profile"
      }
    ],
    "answers": [
      "A",
      "B"
    ],
    "explanation": "Enable-PSRemoting configures the WinRM listener and the firewall rules that PowerShell remoting needs, and Configure-SMRemoting.exe -enable enables the Server Manager remote management path. SMB 1.0 is obsolete and unrelated, and disabling the firewall removes protection rather than enabling a supported management channel.\n\nExam tip: Server Core remote management equals PSRemoting plus SMRemoting, not an open firewall.",
    "source": "Manage Windows Servers with Windows Admin Center — Manage servers with Windows Admin Center",
    "level": "hard",
    "style": "multi",
    "tags": [
      "ad-ds",
      "storage"
    ]
  },
  {
    "id": 176,
    "domain": "storage",
    "topic": "Storage - Azure File Sync for local performance",
    "stem": "Users in a branch office need fast local access to a large file share, while the company wants a cloud copy and central backup. Which solution should you deploy?",
    "options": [
      {
        "letter": "A",
        "text": "A DFS Replica to a second branch"
      },
      {
        "letter": "B",
        "text": "A Storage Replica partnership to Azure"
      },
      {
        "letter": "C",
        "text": "Azure File Sync with a server endpoint on a local file server"
      },
      {
        "letter": "D",
        "text": "An Azure Files share mounted over the internet"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Azure File Sync keeps a full or tiered copy of the data on a local Windows Server, so users read and write at LAN speed, while the cloud endpoint in Azure Files holds the authoritative copy. Mounting a cloud share over the internet adds latency, DFS Replication only copies between servers, and Storage Replica is a block-level disaster recovery technology rather than a branch caching solution.\n\nExam tip: Local speed plus cloud copy equals Azure File Sync, not a direct Azure Files mount.",
    "source": "Implement a hybrid file server infrastructure — Extend Windows Server file services to Azure with Azure File Sync",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 177,
    "domain": "storage",
    "topic": "Storage - DFS namespace for share consolidation",
    "stem": "Users currently open three different server and share names for departmental data. The company wants one stable path that survives server replacements. What should you deploy?",
    "options": [
      {
        "letter": "A",
        "text": "A DFS namespace with folder targets"
      },
      {
        "letter": "B",
        "text": "A single SMB share on one server"
      },
      {
        "letter": "C",
        "text": "Storage Replica between the servers"
      },
      {
        "letter": "D",
        "text": "Azure File Sync with cloud tiering"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A DFS namespace presents a single logical path, such as \\\\contoso.com\\data, and maps folders to targets on different servers. Targets can be changed without altering the path users open. A single share creates a bottleneck, Storage Replica provides replication rather than a namespace, and Azure File Sync synchronises content but does not provide a unified namespace.\n\nExam tip: A stable, server-independent path is a DFS namespace; replication is a separate concern.",
    "source": "Implement a hybrid file server infrastructure — Implement DFS Namespaces",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 178,
    "domain": "storage",
    "topic": "Storage - FSRM quota enforcement",
    "stem": "A department folder must be limited to 500 GB, and users should receive a warning at 90 percent but be blocked at 100 percent. Which feature should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "An SMB share permission of Read"
      },
      {
        "letter": "B",
        "text": "A hard quota with warning thresholds in File Server Resource Manager"
      },
      {
        "letter": "C",
        "text": "NTFS compression on the folder"
      },
      {
        "letter": "D",
        "text": "A soft quota with no notification"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "File Server Resource Manager hard quotas enforce a limit and can raise warning and limit notifications at configured percentages, which matches the requirement to warn at 90 percent and block at 100 percent. A soft quota only monitors, compression changes size on disk, and a Read share permission blocks all writes instead of enforcing a size limit.\n\nExam tip: Hard quota equals enforcement; soft quota equals monitoring only.",
    "source": "Implement a hybrid file server infrastructure — Manage quotas with File Server Resource Manager",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 179,
    "domain": "storage",
    "topic": "Storage - Azure File Sync cloud tiering policies",
    "stem": "A server endpoint holds 40 TB of data, but the local volume is only 4 TB. Administrators want frequently used files local and older files recalled on demand. Which configuration should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Configure DFS Replication to the cloud"
      },
      {
        "letter": "B",
        "text": "Enable cloud tiering with a volume free space policy and a date policy"
      },
      {
        "letter": "C",
        "text": "Disable cloud tiering and add more local disks"
      },
      {
        "letter": "D",
        "text": "Move the server endpoint to a smaller volume"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Cloud tiering moves cold files to the cloud endpoint and leaves a reparse point locally, so the file is recalled transparently when accessed. A volume free space policy keeps a percentage free, and a date policy tiers files not accessed for a number of days. Disabling tiering requires the full data set locally, moving to a smaller volume makes it worse, and DFS Replication cannot target Azure Files.\n\nExam tip: Cloud tiering needs both a space policy and a date policy to control what stays local.",
    "source": "Implement a hybrid file server infrastructure — Implement cloud tiering with Azure File Sync",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 180,
    "domain": "storage",
    "topic": "Storage - Azure File Sync bandwidth throttling",
    "stem": "A branch office has a saturated WAN link, and Azure File Sync uploads are competing with business traffic during the day. What should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "Storage Replica instead of Azure File Sync"
      },
      {
        "letter": "B",
        "text": "Bandwidth throttling on the server with an off-peak schedule"
      },
      {
        "letter": "C",
        "text": "Cloud tiering with a date policy of zero days"
      },
      {
        "letter": "D",
        "text": "A second sync group for the same data"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Azure File Sync supports bandwidth limits that can be scheduled, so uploads and downloads are capped during business hours and allowed to run at night. Tiering policies control which files stay local rather than how much bandwidth sync uses. A second sync group duplicates the data set, and Storage Replica does not replace the file sync topology.\n\nExam tip: Sync saturation is solved with scheduled bandwidth throttling, not with tiering.",
    "source": "Implement a hybrid file server infrastructure — Implement cloud tiering with Azure File Sync",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 181,
    "domain": "storage",
    "topic": "Storage - Storage Replica for low RPO",
    "stem": "A company must protect a virtualised workload with a recovery point objective measured in seconds between two datacentres, and it needs block-level, synchronous replication. Which technology fits?",
    "options": [
      {
        "letter": "A",
        "text": "Storage Replica in synchronous mode"
      },
      {
        "letter": "B",
        "text": "Azure File Sync"
      },
      {
        "letter": "C",
        "text": "Windows Server Backup to a remote share"
      },
      {
        "letter": "D",
        "text": "DFS Replication"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Storage Replica replicates volumes at the block level and supports synchronous mode, where writes are committed on both sites before acknowledgement, giving a near-zero RPO. DFS Replication works at the file level with change-based scheduling and cannot meet a seconds-level RPO. Azure File Sync is a cloud tiering service, and backup restores data after the fact rather than replicating continuously.\n\nExam tip: Seconds-level RPO plus block level equals Storage Replica synchronous mode.",
    "source": "Implement a hybrid file server infrastructure — Implement Storage Replica",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 182,
    "domain": "storage",
    "topic": "Storage - Data Deduplication savings",
    "stem": "A file server stores many similar virtual machine templates and documents, and the volume is running out of space. Which feature reduces duplicate blocks on the volume without changing the file paths users see?",
    "options": [
      {
        "letter": "A",
        "text": "Data Deduplication"
      },
      {
        "letter": "B",
        "text": "NTFS compression"
      },
      {
        "letter": "C",
        "text": "Storage Spaces with parity"
      },
      {
        "letter": "D",
        "text": "SMB compression"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Data Deduplication identifies duplicate chunks across files on a volume, stores one copy, and replaces the others with references, so users still see normal files at the same paths. NTFS compression reduces each file individually but cannot deduplicate across files, parity storage changes resilience rather than content, and SMB compression reduces bytes on the wire only.\n\nExam tip: Deduplication is volume-level and cross-file; compression is per file.",
    "source": "Implement a hybrid file server infrastructure — Implement Data Deduplication",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 183,
    "domain": "storage",
    "topic": "Storage - Storage Spaces Direct requirements",
    "stem": "A company wants hyper-converged storage using local disks in a two-node cluster. Which statement describes a Storage Spaces Direct requirement?",
    "options": [
      {
        "letter": "A",
        "text": "It works only with a single server"
      },
      {
        "letter": "B",
        "text": "It requires Azure Files as the backing store"
      },
      {
        "letter": "C",
        "text": "It requires at least two nodes with directly attached drives and a supported cluster configuration"
      },
      {
        "letter": "D",
        "text": "It requires a shared SAS enclosure on every node"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Storage Spaces Direct pools directly attached drives across cluster nodes to provide software-defined storage. A two-node configuration is supported but needs attention to quorum and resiliency, and the drives must be on the supported hardware list. A shared SAS enclosure describes classic Storage Spaces, a single server defeats the purpose, and Azure Files is not a backing store for S2D.\n\nExam tip: S2D pools local disks across nodes; two-node clusters need careful quorum design.",
    "source": "Implement a hybrid file server infrastructure — Implement Storage Spaces Direct",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 184,
    "domain": "storage",
    "topic": "Storage - Storage QoS policies",
    "stem": "One virtual machine on a Hyper-V cluster is saturating shared storage and slowing other workloads. Administrators want to cap its IOPS without moving it. Which feature should they use?",
    "options": [
      {
        "letter": "A",
        "text": "Data Deduplication"
      },
      {
        "letter": "B",
        "text": "SMB multichannel"
      },
      {
        "letter": "C",
        "text": "A Hyper-V storage QoS policy with a maximum IOPS value"
      },
      {
        "letter": "D",
        "text": "NTFS disk quotas"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Storage QoS policies set maximum and minimum IOPS for virtual hard disks, so a noisy workload can be throttled while others keep their performance. NTFS quotas limit file space rather than IOPS, deduplication saves capacity, and SMB multichannel increases throughput by using multiple network paths.\n\nExam tip: Noisy neighbour on shared storage equals a storage QoS maximum IOPS policy.",
    "source": "Implement a hybrid file server infrastructure — Implement Storage QoS",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 185,
    "domain": "storage",
    "topic": "Storage - Azure File Sync tiering not reclaiming space",
    "stem": "Cloud tiering is enabled on a server endpoint, but the local volume stays full and files are not being tiered. Which condition should the administrator check first?",
    "options": [
      {
        "letter": "A",
        "text": "Whether the server has more than one network adapter"
      },
      {
        "letter": "B",
        "text": "Whether SMB signing is enabled"
      },
      {
        "letter": "C",
        "text": "Whether the file server role is installed on a domain controller"
      },
      {
        "letter": "D",
        "text": "Whether the volume free space policy target has already been met and whether tiering is enabled on the server endpoint"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Tiering runs until the volume free space target is reached, so a policy that is already satisfied leaves files local. Tiering must also be enabled for the server endpoint, and the volume must have enough free space headroom for the tiering job to operate. Network adapter count, SMB signing, and domain controller placement do not control tiering.\n\nExam tip: No tiering usually means the policy target is met or tiering is off for that endpoint.",
    "source": "Implement a hybrid file server infrastructure — Implement cloud tiering with Azure File Sync",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "storage",
      "troubleshooting"
    ]
  },
  {
    "id": 186,
    "domain": "storage",
    "topic": "Storage - Share access denied after migration",
    "stem": "After data was copied to a new file server with robocopy, users can see the folders but cannot open files they could open before. The NTFS permissions look correct. What is the most likely cause?",
    "options": [
      {
        "letter": "A",
        "text": "The files were compressed during the copy"
      },
      {
        "letter": "B",
        "text": "The new server uses ReFS instead of NTFS"
      },
      {
        "letter": "C",
        "text": "The share-level permissions on the new share do not include the users' groups"
      },
      {
        "letter": "D",
        "text": "The new server has SMB signing enabled"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Effective access is the intersection of share and NTFS permissions. If the new share was created with the default Everyone Read permission or a restricted list, users see the folder tree but cannot open files that require more than read, or cannot access at all. SMB signing, compression, and the file system choice do not remove access for authorised users.\n\nExam tip: After a migration, recheck the share permission layer, not only NTFS.",
    "source": "Manage Windows Server file servers — Configure SMB protocol",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "storage",
      "troubleshooting"
    ]
  },
  {
    "id": 187,
    "domain": "storage",
    "topic": "Storage - DFS Replication backlog diagnosis",
    "stem": "A DFS Replicated folder is inconsistent between two servers. One server shows a large backlog, and event 2213 has been logged. What should the administrator do?",
    "options": [
      {
        "letter": "A",
        "text": "Convert the volume to ReFS"
      },
      {
        "letter": "B",
        "text": "Review the backlog with DFS Replication monitoring tools, address the cause such as a dirty shutdown or volume error, and resume or reinitialise replication"
      },
      {
        "letter": "C",
        "text": "Delete the replicated folder and recreate it on both servers"
      },
      {
        "letter": "D",
        "text": "Disable replication permanently on the receiving server"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Event 2213 indicates that replication for the volume was paused because of an unexpected shutdown or a volume error, which creates a backlog. Checking the backlog and the underlying cause, then resuming replication or reinitialising the affected replicated folder, restores consistency. Deleting the folder loses data, disabling replication leaves the pair divergent, and changing the file system does not repair the replication state.\n\nExam tip: A dirty shutdown on a DFSR volume needs a backlog check before any reinitialisation.",
    "source": "Implement a hybrid file server infrastructure — Implement DFS Replication",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "storage",
      "troubleshooting"
    ]
  },
  {
    "id": 188,
    "domain": "storage",
    "topic": "Storage - Domain-based namespace design",
    "stem": "A company wants DFS namespaces that survive the loss of a single server and can be managed centrally by multiple administrators. Which namespace type should you use?",
    "options": [
      {
        "letter": "A",
        "text": "A file share published by Azure File Sync"
      },
      {
        "letter": "B",
        "text": "A domain-based namespace hosted on multiple namespace servers"
      },
      {
        "letter": "C",
        "text": "A standalone namespace on one server"
      },
      {
        "letter": "D",
        "text": "A standalone namespace on a domain controller"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A domain-based namespace stores its configuration in AD DS, can be hosted on multiple namespace servers for availability, and supports central administration through Group Policy and delegation. A standalone namespace stores configuration locally and is a single point of failure. Placing it on a domain controller does not change the type, and Azure File Sync does not provide a DFS namespace.\n\nExam tip: Domain-based namespace plus multiple namespace servers equals resilience and central control.",
    "source": "Implement a hybrid file server infrastructure — Implement DFS Namespaces",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 189,
    "domain": "storage",
    "topic": "Storage - Azure File Sync sync group topology",
    "stem": "A company wants three branch file servers to hold the same data set, with Azure Files as the cloud copy. How should the Azure File Sync topology be designed?",
    "options": [
      {
        "letter": "A",
        "text": "One server endpoint shared by three sync groups"
      },
      {
        "letter": "B",
        "text": "One sync group with one cloud endpoint and three server endpoints, each on its own server"
      },
      {
        "letter": "C",
        "text": "Three sync groups, each with its own cloud endpoint, all pointing at the same server"
      },
      {
        "letter": "D",
        "text": "One sync group with three server endpoints on the same server"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A sync group defines the replication relationship and contains exactly one cloud endpoint plus one or more server endpoints. Each server endpoint must be on a different registered server, and all endpoints in the group exchange the same data set. Multiple cloud endpoints in one group, multiple endpoints on one server, or sharing an endpoint across groups are not supported.\n\nExam tip: One sync group equals one cloud endpoint and one server endpoint per server.",
    "source": "Implement a hybrid file server infrastructure — Extend Windows Server file services to Azure with Azure File Sync",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 190,
    "domain": "storage",
    "topic": "Storage - Azure File Sync cloud endpoint role",
    "stem": "Review the diagram. A sync group contains a cloud endpoint and two server endpoints. Which statement describes the cloud endpoint?",
    "options": [
      {
        "letter": "A",
        "text": "It is the Azure File Sync agent installed on each server"
      },
      {
        "letter": "B",
        "text": "It is the storage sync service resource in the resource group"
      },
      {
        "letter": "C",
        "text": "It is the Azure Files share that holds the authoritative copy and receives tiered files"
      },
      {
        "letter": "D",
        "text": "It is a folder on the local file server"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "The cloud endpoint is the Azure Files share in the sync group. It holds the authoritative copy of the namespace and receives files moved to the cloud by cloud tiering. A folder on a server is a server endpoint, the agent is the installed service that performs synchronization, and the storage sync service is the top-level Azure resource that hosts sync groups.\n\nExam tip: Cloud endpoint equals the Azure file share; server endpoint equals the local folder.",
    "source": "Implement a hybrid file server infrastructure — Extend Windows Server file services to Azure with Azure File Sync",
    "diagram": "azure-file-sync",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 191,
    "domain": "storage",
    "topic": "Storage - Storage Migration Service inventory phase",
    "stem": "Review the diagram. An administrator runs Storage Migration Service against a legacy file server. What does the inventory phase collect?",
    "options": [
      {
        "letter": "A",
        "text": "The destination server's event logs"
      },
      {
        "letter": "B",
        "text": "Azure subscription quotas"
      },
      {
        "letter": "C",
        "text": "The client DNS cache"
      },
      {
        "letter": "D",
        "text": "Shares, volumes, permissions, and configuration from the source servers"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Storage Migration Service begins with an inventory of the source servers, capturing shares, volumes, users and groups, and configuration so the transfer can recreate them on the destination. The destination is inventoried separately. Event logs, Azure quotas, and client DNS caches are not part of the source inventory that drives the migration plan.\n\nExam tip: Inventory first, then transfer, then cut over; the inventory drives what gets recreated.",
    "source": "Migrate on-premises workloads to Azure — Migrate file servers with Storage Migration Service",
    "diagram": "storage-migration-flow",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 192,
    "domain": "storage",
    "topic": "Storage - Storage Replica log volume sizing",
    "stem": "Review the diagram. A Storage Replica partnership is being created between two servers. Which volume is used for the replication log, and why does its size matter?",
    "options": [
      {
        "letter": "A",
        "text": "A dedicated log volume that buffers writes during network interruptions; if it fills, replication stops"
      },
      {
        "letter": "B",
        "text": "The data volume itself, which stores both data and log"
      },
      {
        "letter": "C",
        "text": "The operating system volume, which stores the log by default"
      },
      {
        "letter": "D",
        "text": "A cloud storage account used as the log target"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Storage Replica uses a dedicated log volume to stage writes that have not yet been acknowledged by the partner. During a network outage the log absorbs changes; if it fills, the partnership pauses replication until it can catch up. Placing the log on the data or system volume is not supported practice, and the log cannot be hosted in a cloud storage account.\n\nExam tip: Size the log for the outage window you must survive, and keep it on its own volume.",
    "source": "Implement a hybrid file server infrastructure — Implement Storage Replica",
    "diagram": "storage-replica",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 193,
    "domain": "storage",
    "topic": "Storage - Azure File Sync agent prerequisites",
    "stem": "An Azure File Sync agent installation fails on a file server. Which condition should the administrator verify first?",
    "options": [
      {
        "letter": "A",
        "text": "The server has the Failover Clustering feature installed"
      },
      {
        "letter": "B",
        "text": "The server has the DHCP role installed"
      },
      {
        "letter": "C",
        "text": "The server has SMB 1.0 enabled"
      },
      {
        "letter": "D",
        "text": "The server meets the supported operating system and memory requirements and is not a domain controller"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "The Azure File Sync agent requires a supported Windows Server version, sufficient memory for the working set, and a member server rather than a domain controller, so an unsupported platform is the most common installation blocker. The clustering feature, the DHCP role, and SMB 1.0 are unrelated to agent installation and would not cause setup to fail.\n\nExam tip: Agent installs fail first on unsupported OS, low memory, or a domain controller.",
    "source": "Implement a hybrid file server infrastructure — Extend Windows Server file services to Azure with Azure File Sync",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "storage",
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 194,
    "domain": "storage",
    "topic": "Storage - Storage Migration Service cutover validation",
    "stem": "Review the diagram. After transferring data with Storage Migration Service, an administrator must switch users to the new server. What should the cutover step do?",
    "options": [
      {
        "letter": "A",
        "text": "Move the destination server to a workgroup"
      },
      {
        "letter": "B",
        "text": "Change the source server identity and network configuration so clients reach the destination transparently"
      },
      {
        "letter": "C",
        "text": "Delete the source server before the transfer completes"
      },
      {
        "letter": "D",
        "text": "Reinstall the destination operating system"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "The cutover step transfers the source server's identity, such as the name and IP address, to the destination, optionally renaming the source, so existing client shortcuts and drive mappings continue to work. It runs only after a successful transfer. Deleting the source early, reinstalling the destination, or removing domain membership would break the migration.\n\nExam tip: Cutover moves identity, not just data; validate the transfer before you cut over.",
    "source": "Migrate on-premises workloads to Azure — Migrate file servers with Storage Migration Service",
    "diagram": "storage-migration-flow",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 195,
    "domain": "storage",
    "topic": "Storage - Storage Replica prerequisites",
    "stem": "A team is planning a Storage Replica partnership. Which two requirements apply? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "The data volumes must be the same size on both servers, and the log volumes must be sized for the expected backlog"
      },
      {
        "letter": "B",
        "text": "The servers must be able to reach each other on the replication ports, with sufficient bandwidth and low latency for synchronous mode"
      },
      {
        "letter": "C",
        "text": "Both servers must run the same edition and be joined to the same workgroup only"
      },
      {
        "letter": "D",
        "text": "The data volume must be formatted as FAT32"
      }
    ],
    "answers": [
      "A",
      "B"
    ],
    "explanation": "Storage Replica requires matching data volume sizes so the block-level copy aligns, and a log volume sized to buffer writes during interruptions. The partnership also needs network connectivity on the replication ports with enough bandwidth and low enough latency for the chosen mode. Edition support matters, but workgroup-only membership is not required, and FAT32 is not a supported data volume file system.\n\nExam tip: Equal data volumes, adequate log, and a fast link are the Storage Replica triad.",
    "source": "Implement a hybrid file server infrastructure — Implement Storage Replica",
    "level": "hard",
    "style": "multi",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 196,
    "domain": "storage",
    "topic": "Storage - Access-based enumeration on a share",
    "stem": "Users who open a departmental share see folders for projects they cannot access, and they open support tickets asking for permissions. What should you enable?",
    "options": [
      {
        "letter": "A",
        "text": "Access-based enumeration on the SMB share"
      },
      {
        "letter": "B",
        "text": "SMB multichannel"
      },
      {
        "letter": "C",
        "text": "Data Deduplication"
      },
      {
        "letter": "D",
        "text": "A hard quota on the share"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Access-based enumeration hides files and folders that the user does not have permission to access, so the share shows only what the user can open. Multichannel increases throughput, deduplication saves space, and quotas limit size; none of them change what the user sees.\n\nExam tip: ABE reduces confusion and exposure by hiding inaccessible entries, not by changing permissions.",
    "source": "Manage Windows Server file servers — Configure SMB protocol",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 197,
    "domain": "storage",
    "topic": "Storage - ReFS for virtual machine storage",
    "stem": "A Hyper-V host needs a volume that supports integrity streams and block cloning for virtual hard disks and checkpoints. Which file system should you use?",
    "options": [
      {
        "letter": "A",
        "text": "ReFS"
      },
      {
        "letter": "B",
        "text": "NTFS with compression"
      },
      {
        "letter": "C",
        "text": "FAT32"
      },
      {
        "letter": "D",
        "text": "exFAT"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "ReFS provides integrity streams, block cloning for fast checkpoint and clone operations, and automatic repair with Storage Spaces, which makes it the preferred file system for Hyper-V data volumes. NTFS is supported for many workloads but lacks block cloning, FAT32 has size limits and no such features, and exFAT is intended for removable media.\n\nExam tip: VHDX and checkpoint workloads on a modern host point to ReFS.",
    "source": "Implement a hybrid file server infrastructure — Choose the file system for Windows Server",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 198,
    "domain": "storage",
    "topic": "Storage - SMB share encryption setting",
    "stem": "A finance share must encrypt data in transit, but other shares on the same server must remain accessible to clients that cannot negotiate encryption. What should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "Disable SMB 3.0 on the server"
      },
      {
        "letter": "B",
        "text": "Require IPsec for the whole server"
      },
      {
        "letter": "C",
        "text": "Enable encrypt data access on the finance share only"
      },
      {
        "letter": "D",
        "text": "Enable SMB signing on the server only"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "SMB encryption can be enabled per share, so the finance share requires an encrypted connection while other shares keep their existing compatibility. Signing provides integrity but not confidentiality, disabling SMB 3.0 removes the encryption capability, and server-wide IPsec is broader than the requirement.\n\nExam tip: Per-share encryption scopes confidentiality to the data that needs it.",
    "source": "Manage Windows Server file servers — Configure SMB protocol",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "storage",
      "security"
    ]
  },
  {
    "id": 199,
    "domain": "storage",
    "topic": "Storage - DFS Replication for file-level changes",
    "stem": "Two offices must keep a set of documents consistent, and changes are made to individual files throughout the day. The company can tolerate minutes of delay but not block-level replication. Which technology should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Storage Replica in synchronous mode"
      },
      {
        "letter": "B",
        "text": "Azure File Sync with a single server endpoint"
      },
      {
        "letter": "C",
        "text": "A nightly robocopy job"
      },
      {
        "letter": "D",
        "text": "DFS Replication between the two servers"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "DFS Replication tracks file changes using remote differential compression and replicates only changed blocks of changed files, which suits document sets with minutes-level tolerance. Storage Replica replicates whole volumes at block level, which is unnecessary and requires matching volumes. A single server endpoint does not provide a second on-premises copy, and nightly copy jobs leave a long recovery gap.\n\nExam tip: Documents with minutes-level tolerance equal DFS Replication; volumes with seconds-level RPO equal Storage Replica.",
    "source": "Implement a hybrid file server infrastructure — Implement DFS Replication",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 200,
    "domain": "storage",
    "topic": "Storage - Azure Files access tier selection",
    "stem": "A company stores project archives in Azure Files that are read a few times a year. Cost is the priority, and retrieval latency of hours is acceptable. Which access tier should you choose?",
    "options": [
      {
        "letter": "A",
        "text": "Transaction optimized"
      },
      {
        "letter": "B",
        "text": "Hot"
      },
      {
        "letter": "C",
        "text": "Premium"
      },
      {
        "letter": "D",
        "text": "Cool"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "The cool tier has lower storage cost and higher transaction cost, which suits infrequently accessed data with tolerance for higher latency. Transaction optimized is for heavy transaction workloads, hot is for frequently accessed data, and premium is for low-latency performance-sensitive shares.\n\nExam tip: Rare access plus cost priority equals cool; frequent access equals hot or transaction optimized.",
    "source": "Implement a hybrid file server infrastructure — Plan for Azure Files",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 201,
    "domain": "storage",
    "topic": "Storage - Thin provisioning on Storage Spaces",
    "stem": "A team wants to present a 20 TB virtual disk to users while only 6 TB of physical capacity is currently available, adding drives as usage grows. Which feature should they use?",
    "options": [
      {
        "letter": "A",
        "text": "Thin provisioning on a Storage Spaces virtual disk"
      },
      {
        "letter": "B",
        "text": "Fixed provisioning with parity"
      },
      {
        "letter": "C",
        "text": "Data Deduplication only"
      },
      {
        "letter": "D",
        "text": "A hard quota of 6 TB"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Thin provisioning presents the configured virtual disk size while allocating physical capacity as data is written, so the pool can be expanded later. Fixed provisioning allocates all capacity up front. Deduplication reduces existing data rather than enabling overcommitment, and a quota restricts usage instead of enabling growth.\n\nExam tip: Overcommit now and grow later equals thin provisioning; monitor pool free space closely.",
    "source": "Implement a hybrid file server infrastructure — Implement Storage Spaces",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 202,
    "domain": "storage",
    "topic": "Storage - iSCSI target and MPIO",
    "stem": "A Windows Server must provide block storage to two application servers over Ethernet, and the initiators must use multiple paths for redundancy. Which two components are required on the target and initiator?",
    "options": [
      {
        "letter": "A",
        "text": "Data Deduplication on the initiator"
      },
      {
        "letter": "B",
        "text": "An iSCSI target with multiple network addresses, and MPIO on the initiators"
      },
      {
        "letter": "C",
        "text": "An SMB share with access-based enumeration"
      },
      {
        "letter": "D",
        "text": "A DFS namespace with two targets"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "An iSCSI target server presents LUNs over TCP, and exposing the target on multiple addresses lets initiators establish more than one path. Multipath I/O on the initiator combines the paths for redundancy and throughput. SMB shares, DFS namespaces, and deduplication do not provide block storage or path failover.\n\nExam tip: Block storage over Ethernet equals iSCSI target plus MPIO on the client.",
    "source": "Implement a hybrid file server infrastructure — Implement iSCSI storage",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 203,
    "domain": "storage",
    "topic": "Storage - File screening to block executable content",
    "stem": "A file server must prevent users from saving executable files to a general share while still allowing documents. Which feature should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "Access-based enumeration"
      },
      {
        "letter": "B",
        "text": "SMB signing"
      },
      {
        "letter": "C",
        "text": "A file screen in File Server Resource Manager that blocks the executable file group"
      },
      {
        "letter": "D",
        "text": "A hard quota of 1 GB"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "File screening inspects the file name and can block or audit files that match a file group, such as executables, on a specific path. Quotas limit size rather than type, access-based enumeration hides entries, and SMB signing protects integrity in transit but does not control what is stored.\n\nExam tip: File screening controls file types on disk; quotas control size.",
    "source": "Implement a hybrid file server infrastructure — Manage file screening with File Server Resource Manager",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage",
      "security"
    ]
  },
  {
    "id": 204,
    "domain": "storage",
    "topic": "Storage - Azure File Sync recall of tiered files",
    "stem": "A user opens a document that was tiered to Azure. What happens on the local server?",
    "options": [
      {
        "letter": "A",
        "text": "The open fails because tiered files are placeholders only"
      },
      {
        "letter": "B",
        "text": "The file is restored only after a full synchronization cycle"
      },
      {
        "letter": "C",
        "text": "The user must copy the file from the Azure portal manually"
      },
      {
        "letter": "D",
        "text": "The agent recalls the file from the cloud endpoint transparently, which may take longer than a local read"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Tiered files remain as reparse points in the local namespace. When a user or application opens one, the filter driver requests the data from the cloud endpoint and hydrates the file, so the open succeeds but may be slower the first time. Access does not fail, does not wait for a full cycle, and does not require a manual portal copy.\n\nExam tip: Tiered files are transparent placeholders; first access pays the recall cost.",
    "source": "Implement a hybrid file server infrastructure — Implement cloud tiering with Azure File Sync",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 205,
    "domain": "storage",
    "topic": "Storage - Server endpoint creation failure",
    "stem": "Creating a server endpoint for an Azure File Sync sync group fails immediately. Which condition is the most likely cause?",
    "options": [
      {
        "letter": "A",
        "text": "The server has more than one volume"
      },
      {
        "letter": "B",
        "text": "The storage account is in the same region as the server"
      },
      {
        "letter": "C",
        "text": "The agent version is current"
      },
      {
        "letter": "D",
        "text": "The selected local path is already a server endpoint or overlaps an existing one"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A server can host only one server endpoint per sync group, and endpoints cannot overlap or nest within another endpoint on the same volume. An existing endpoint at the chosen path, or a path inside one, causes creation to fail. Multiple volumes, co-location with the storage account, and a current agent version are normal conditions.\n\nExam tip: Overlapping server endpoints are rejected; use distinct, non-nested folders.",
    "source": "Implement a hybrid file server infrastructure — Extend Windows Server file services to Azure with Azure File Sync",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "storage",
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 206,
    "domain": "storage",
    "topic": "Storage - DFS referral to an offline target",
    "stem": "Users randomly fail to open files through a DFS namespace, and the failures correlate with one folder target being offline. The namespace has two targets for that folder. What should you do?",
    "options": [
      {
        "letter": "A",
        "text": "Disable access-based enumeration"
      },
      {
        "letter": "B",
        "text": "Convert the namespace to a standalone namespace"
      },
      {
        "letter": "C",
        "text": "Remove or disable the offline target so referrals do not include it, and investigate the server"
      },
      {
        "letter": "D",
        "text": "Delete the namespace and recreate it"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "DFS referrals include all targets for a folder, and clients may be referred to a target that is down, producing intermittent failures. Disabling or removing the target from the namespace stops referrals to it while the server is repaired. Recreating the namespace loses configuration, and neither ABE nor the namespace type addresses an offline target.\n\nExam tip: Intermittent DFS failures usually mean a stale target still receiving referrals.",
    "source": "Implement a hybrid file server infrastructure — Implement DFS Namespaces",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "storage",
      "troubleshooting"
    ]
  },
  {
    "id": 207,
    "domain": "storage",
    "topic": "Storage - Storage Migration Service versus Azure File Sync",
    "stem": "A company must retire two Windows Server 2008 R2 file servers and move their shares to a new Windows Server 2025 file server. Data must stay on-premises, and permissions must be preserved. Which service should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Migrate agent-based replication"
      },
      {
        "letter": "B",
        "text": "Storage Migration Service"
      },
      {
        "letter": "C",
        "text": "Azure File Sync"
      },
      {
        "letter": "D",
        "text": "Storage Replica"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Storage Migration Service inventories the old servers, transfers shares and data, preserves permissions and share configuration, and performs a cutover that takes over the source identity. Azure File Sync targets Azure Files and is for hybrid caching, not server-to-server retirement. Storage Replica replicates volumes but does not migrate shares or identities, and Azure Migrate moves servers to Azure VMs.\n\nExam tip: Retiring a file server onto a new on-premises server is a Storage Migration Service job.",
    "source": "Migrate on-premises workloads to Azure — Migrate file servers with Storage Migration Service",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 208,
    "domain": "storage",
    "topic": "Storage - Storage Spaces Direct versus SAN",
    "stem": "A company is designing a new virtualisation platform and wants to avoid a dedicated storage area network while keeping resilient shared storage across hosts. Which design should you recommend?",
    "options": [
      {
        "letter": "A",
        "text": "A JBOD attached to one host with no replication"
      },
      {
        "letter": "B",
        "text": "An Azure Files share mounted by every host"
      },
      {
        "letter": "C",
        "text": "A Storage Spaces Direct hyper-converged cluster using local disks"
      },
      {
        "letter": "D",
        "text": "A single file server with a large SMB share"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Storage Spaces Direct pools local drives across cluster nodes to provide resilient, software-defined shared storage without a SAN fabric. A single file server is a bottleneck and a single point of failure, a JBOD on one host has no redundancy, and mounting a cloud share for host storage does not provide the local performance and resiliency a hyper-converged platform needs.\n\nExam tip: No SAN plus resilient shared storage equals Storage Spaces Direct.",
    "source": "Implement a hybrid file server infrastructure — Implement Storage Spaces Direct",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 209,
    "domain": "storage",
    "topic": "Storage - Tiering filter driver role",
    "stem": "Review the diagram. Cloud tiering replaces cold files with reparse points on the server. Which component intercepts access and performs the recall?",
    "options": [
      {
        "letter": "A",
        "text": "The Azure File Sync filter driver on the server"
      },
      {
        "letter": "B",
        "text": "The Azure Files service directly on the client"
      },
      {
        "letter": "C",
        "text": "The DFS Replication service"
      },
      {
        "letter": "D",
        "text": "The Windows Search indexer"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "The Azure File Sync agent installs a file system filter driver that recognizes tiered reparse points, intercepts an open, and requests the data from the cloud endpoint. The client does not talk to Azure Files directly for a tiered file. DFS Replication and the search indexer are unrelated to the recall path.\n\nExam tip: Recall is local-agent driven through the filter driver, not a direct cloud mount.",
    "source": "Implement a hybrid file server infrastructure — Implement cloud tiering with Azure File Sync",
    "diagram": "azure-file-sync",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 210,
    "domain": "storage",
    "topic": "Storage - Sync group conflict resolution",
    "stem": "Review the diagram. The same file is edited on two server endpoints before either change reaches the cloud endpoint. How does Azure File Sync resolve the conflict?",
    "options": [
      {
        "letter": "A",
        "text": "The last writer wins and the losing version is preserved as a conflict file"
      },
      {
        "letter": "B",
        "text": "Both versions are merged automatically"
      },
      {
        "letter": "C",
        "text": "The sync group stops until an administrator chooses"
      },
      {
        "letter": "D",
        "text": "The file is deleted on both endpoints"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Azure File Sync uses a last-writer-wins policy, and the version that loses is renamed and kept as a conflict file next to the original so no data is silently destroyed. Files are not merged, synchronization does not halt for a manual decision, and the file is not deleted.\n\nExam tip: Look for conflict files when users report that an edit disappeared.",
    "source": "Implement a hybrid file server infrastructure — Extend Windows Server file services to Azure with Azure File Sync",
    "diagram": "azure-file-sync",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 211,
    "domain": "storage",
    "topic": "Storage - Storage Migration Service transfer phase",
    "stem": "Review the diagram. During the transfer phase, where does Storage Migration Service write the copied data before cutover?",
    "options": [
      {
        "letter": "A",
        "text": "To the source server's system volume"
      },
      {
        "letter": "B",
        "text": "To the administrator's workstation"
      },
      {
        "letter": "C",
        "text": "To the destination server specified in the job, using the orchestrator to coordinate"
      },
      {
        "letter": "D",
        "text": "Directly to Azure Blob Storage"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "The transfer phase copies data from the source to the destination server that was chosen for the job, while the orchestrator coordinates credentials, shares, and progress. The destination is a Windows Server, either on-premises or an Azure VM. Blob Storage, the source system volume, and a workstation are not transfer targets.\n\nExam tip: Storage Migration Service transfers to a Windows Server destination, then cuts over identity.",
    "source": "Migrate on-premises workloads to Azure — Migrate file servers with Storage Migration Service",
    "diagram": "storage-migration-flow",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 212,
    "domain": "storage",
    "topic": "Storage - Synchronous versus asynchronous replication",
    "stem": "Review the diagram. Two sites are 400 km apart with 25 ms of latency. The business requires the lowest possible RPO but can accept slower writes. Which Storage Replica mode should you choose?",
    "options": [
      {
        "letter": "A",
        "text": "Asynchronous replication for the lowest RPO"
      },
      {
        "letter": "B",
        "text": "No replication, with nightly backups"
      },
      {
        "letter": "C",
        "text": "DFS Replication with a 15-minute schedule"
      },
      {
        "letter": "D",
        "text": "Synchronous replication, accepting the write latency"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Synchronous replication acknowledges a write only after the partner site commits it, so the RPO is effectively zero at the cost of added latency on every write. Asynchronous replication acknowledges locally and sends in the background, which gives a better write experience but a non-zero RPO. Backups and scheduled file replication cannot meet a lowest-RPO requirement.\n\nExam tip: Lowest RPO equals synchronous; best write performance equals asynchronous.",
    "source": "Implement a hybrid file server infrastructure — Implement Storage Replica",
    "diagram": "storage-replica",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 213,
    "domain": "storage",
    "topic": "Storage - Azure File Sync benefits",
    "stem": "A company is evaluating Azure File Sync for branch file servers. Which two benefits does it provide? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "A cloud copy of the data set in Azure Files that can be used for backup and restore"
      },
      {
        "letter": "B",
        "text": "Local SMB performance through server endpoints with optional cloud tiering"
      },
      {
        "letter": "C",
        "text": "Block-level synchronous replication with a zero RPO"
      },
      {
        "letter": "D",
        "text": "Replacement of Active Directory for share permissions"
      }
    ],
    "answers": [
      "A",
      "B"
    ],
    "explanation": "Azure File Sync maintains an authoritative Azure Files share while keeping data on local servers for LAN-speed access, and cloud tiering lets the local footprint be smaller than the data set. It is file-level and multi-master with last-writer-wins, not block-level synchronous replication, and share permissions still come from NTFS and AD DS.\n\nExam tip: Azure File Sync is caching plus cloud copy; it is not a zero-RPO block replica.",
    "source": "Implement a hybrid file server infrastructure — Extend Windows Server file services to Azure with Azure File Sync",
    "level": "medium",
    "style": "multi",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 214,
    "domain": "storage",
    "topic": "Storage - BranchCache for read acceleration",
    "stem": "Branch users repeatedly download the same large files from a head office file server, and the WAN link is congested. The files are read-only for branch users. Which feature reduces WAN usage with the least change?",
    "options": [
      {
        "letter": "A",
        "text": "A DFS namespace with a single target"
      },
      {
        "letter": "B",
        "text": "BranchCache in distributed or hosted cache mode on the branch clients"
      },
      {
        "letter": "C",
        "text": "Storage Replica to the branch"
      },
      {
        "letter": "D",
        "text": "Data Deduplication on the branch client"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "BranchCache caches content that branch clients retrieve from the head office, so repeated reads are served locally from peers or a hosted cache server. It requires no second copy of the data set and suits read-heavy access. Storage Replica duplicates volumes, client deduplication is not a caching mechanism, and a single-target namespace does not reduce WAN traffic.\n\nExam tip: Repeated reads over a slow WAN equal BranchCache, not replication.",
    "source": "Implement a hybrid file server infrastructure — Implement BranchCache",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "storage",
      "troubleshooting"
    ]
  },
  {
    "id": 215,
    "domain": "storage",
    "topic": "Storage - Deduplication optimization schedule",
    "stem": "Data Deduplication is enabled on a backup volume, but savings appear only after several days, and the job sometimes runs during the backup window. What should the administrator configure?",
    "options": [
      {
        "letter": "A",
        "text": "An optimization schedule that runs outside the backup window, with the appropriate optimization type for the workload"
      },
      {
        "letter": "B",
        "text": "A larger deduplication chunk store on the system volume"
      },
      {
        "letter": "C",
        "text": "Deduplication on the operating system volume instead"
      },
      {
        "letter": "D",
        "text": "A hard quota to force optimization"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Deduplication savings appear after optimization jobs run, and the schedule controls when they execute. Moving the job outside the backup window avoids contention, and choosing the optimization type that matches the workload, such as backup or general purpose file server, improves results. The chunk store belongs on the same volume as the data, deduplication on the system volume is not a fix, and quotas do not trigger optimization.\n\nExam tip: Deduplication is a scheduled job; align its schedule and optimization type with the workload.",
    "source": "Implement a hybrid file server infrastructure — Implement Data Deduplication",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "storage",
      "troubleshooting"
    ]
  },
  {
    "id": 216,
    "domain": "storage",
    "topic": "Storage - NTFS permission for a service account",
    "stem": "A line-of-business service must create, modify, and delete files in a folder but must not change permissions or take ownership. Which NTFS permission should you assign?",
    "options": [
      {
        "letter": "A",
        "text": "Modify"
      },
      {
        "letter": "B",
        "text": "Full Control"
      },
      {
        "letter": "C",
        "text": "Read and execute"
      },
      {
        "letter": "D",
        "text": "Write"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Modify allows reading, writing, creating, and deleting files and folders without granting the ability to change permissions or take ownership, which are part of Full Control. Read and execute does not allow changes, and Write alone cannot delete existing files or set the needed attributes on the folder.\n\nExam tip: Modify is the standard least-privilege level for application data folders.",
    "source": "Manage Windows Server file servers — Define SMB and its security considerations",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "storage",
      "security"
    ]
  },
  {
    "id": 217,
    "domain": "storage",
    "topic": "Storage - Restoring from an Azure Files snapshot",
    "stem": "A user deleted a folder from a server endpoint, and the deletion synchronized to the cloud endpoint. The team wants to recover the folder from the Azure Files share. Which approach should they use?",
    "options": [
      {
        "letter": "A",
        "text": "Disable cloud tiering and wait for a recall"
      },
      {
        "letter": "B",
        "text": "Restore the share from an Azure Files snapshot taken before the deletion, then let synchronization reconcile"
      },
      {
        "letter": "C",
        "text": "Restore the server endpoint from Windows Server Backup only"
      },
      {
        "letter": "D",
        "text": "Delete and recreate the sync group"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Azure Files snapshots capture the share at a point in time, and restoring from a snapshot taken before the deletion returns the data to the cloud endpoint, after which Azure File Sync propagates it back to the server endpoints. A local backup may not contain the deleted folder, recreating the sync group destroys the relationship, and disabling tiering does not restore deleted data.\n\nExam tip: Azure File Sync does not replace backup; use Azure Files snapshots or Azure Backup for recovery.",
    "source": "Implement a hybrid file server infrastructure — Extend Windows Server file services to Azure with Azure File Sync",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 218,
    "domain": "storage",
    "topic": "Storage - Storage Replica log full suspension",
    "stem": "A Storage Replica partnership reports that replication has been suspended, and the log volume is at 100 percent. What should the administrator do?",
    "options": [
      {
        "letter": "A",
        "text": "Delete the log volume and recreate the partnership"
      },
      {
        "letter": "B",
        "text": "Format the data volume on the source server"
      },
      {
        "letter": "C",
        "text": "Disable replication and rely on backups"
      },
      {
        "letter": "D",
        "text": "Restore connectivity or bandwidth, allow the log to drain, and resume the partnership once it is healthy"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "When the partner cannot acknowledge writes, the log fills and replication pauses to protect the data volume. Restoring the network path or freeing bandwidth lets the log drain, after which the partnership can be resumed. Deleting the log loses pending changes, formatting the data volume destroys the workload, and abandoning replication removes the protection that was designed for this scenario.\n\nExam tip: A full log means the partner could not keep up; fix the link, then resume.",
    "source": "Implement a hybrid file server infrastructure — Implement Storage Replica",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "storage",
      "troubleshooting"
    ]
  },
  {
    "id": 219,
    "domain": "storage",
    "topic": "Storage - SMB over QUIC when port 445 is blocked",
    "stem": "Remote users cannot map an Azure Files share because their ISP blocks outbound TCP 445, and the company will not deploy a VPN. The file share is enabled for SMB over QUIC. How should the clients connect?",
    "options": [
      {
        "letter": "A",
        "text": "Through the standard TCP 445 endpoint"
      },
      {
        "letter": "B",
        "text": "By mapping the share over NFS"
      },
      {
        "letter": "C",
        "text": "Through the SMB over QUIC endpoint, which uses UDP 443"
      },
      {
        "letter": "D",
        "text": "By enabling SMB 1.0 on the clients"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "SMB over QUIC encapsulates SMB in QUIC and TLS over UDP 443, so it works when TCP 445 is blocked and without a VPN. Clients must run a supported version such as Windows 11 or Windows Server 2022 or later. SMB 1.0 is insecure and still uses TCP 445, the standard endpoint is the blocked path, and NFS is not the protocol for Windows clients mapping an Azure file share.\n\nExam tip: TCP 445 blocked with no VPN means SMB over QUIC on UDP 443.",
    "source": "Manage Windows Server file servers - Define SMB and its security considerations",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "storage",
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 220,
    "domain": "storage",
    "topic": "Storage - Partnership health states",
    "stem": "Review the diagram. A Storage Replica partnership shows a replication state of suspended while the data volumes remain healthy. Which statement best describes this state?",
    "options": [
      {
        "letter": "A",
        "text": "The data volume has failed and must be replaced"
      },
      {
        "letter": "B",
        "text": "The partnership has been deleted"
      },
      {
        "letter": "C",
        "text": "Both sites are accepting writes independently with no log"
      },
      {
        "letter": "D",
        "text": "Replication is paused, writes continue locally, and the log accumulates changes until replication resumes"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A suspended partnership means replication has paused while the source volume stays online. New writes continue locally and are staged in the log until replication resumes and the partner catches up. It is not a volume failure, the partnership still exists, and the design is not a multi-master arrangement where both sites accept writes without a log.\n\nExam tip: Suspended equals paused with a growing log; resume before the log fills.",
    "source": "Implement a hybrid file server infrastructure — Implement Storage Replica",
    "diagram": "storage-replica",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 221,
    "domain": "ha",
    "topic": "HA - Cluster validation before production",
    "stem": "Before putting a new two-node failover cluster into production, an administrator must confirm that storage, network, and configuration are supported. Which tool should be run?",
    "options": [
      {
        "letter": "A",
        "text": "The Validate a Configuration Wizard in Failover Cluster Manager"
      },
      {
        "letter": "B",
        "text": "Windows Server Backup"
      },
      {
        "letter": "C",
        "text": "Performance Monitor"
      },
      {
        "letter": "D",
        "text": "The Best Practices Analyzer for DNS"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "The Validate a Configuration Wizard runs a comprehensive set of tests against the proposed nodes, covering network, storage, and system configuration, and produces a report with warnings and errors. Running it before production identifies unsupported hardware or configuration. Backup, Performance Monitor, and the DNS analyzer do not evaluate cluster readiness.\n\nExam tip: Validate before you create the cluster, and again after any hardware change.",
    "source": "Implement high availability — Implement failover clustering",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "ad-ds"
    ]
  },
  {
    "id": 222,
    "domain": "ha",
    "topic": "HA - Cluster shared volume purpose",
    "stem": "A Hyper-V cluster must let every node access the same virtual machine files while only one node runs each virtual machine. Which cluster storage feature provides this?",
    "options": [
      {
        "letter": "A",
        "text": "An SMB share with access-based enumeration"
      },
      {
        "letter": "B",
        "text": "A Storage Spaces tier"
      },
      {
        "letter": "C",
        "text": "A cluster shared volume"
      },
      {
        "letter": "D",
        "text": "A DFS namespace"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A cluster shared volume is a CSVFS-mounted volume that all cluster nodes can access simultaneously, with ownership coordinated by the cluster so each virtual machine runs on one node while its files remain reachable during failover. A DFS namespace provides a logical path, ABE controls visibility, and storage tiers affect performance, not shared access.\n\nExam tip: CSV equals simultaneous access with coordinated ownership for Hyper-V workloads.",
    "source": "Implement high availability — Implement failover clustering",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 223,
    "domain": "ha",
    "topic": "HA - Quorum purpose in a cluster",
    "stem": "An administrator asks why a failover cluster needs quorum. Which statement is correct?",
    "options": [
      {
        "letter": "A",
        "text": "Quorum establishes which subset of nodes is authoritative so the cluster avoids split brain"
      },
      {
        "letter": "B",
        "text": "Quorum controls which node runs the fastest processor"
      },
      {
        "letter": "C",
        "text": "Quorum balances network traffic between nodes"
      },
      {
        "letter": "D",
        "text": "Quorum stores the virtual machine configuration files"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Quorum is the voting mechanism that determines whether the remaining nodes constitute a majority and may continue running. Without it, two partitions could both believe they own a resource, which is split brain. Processor speed, network balancing, and VM configuration storage are separate concerns handled by other cluster features.\n\nExam tip: Quorum answers one question: does this partition still have the right to run?",
    "source": "Implement high availability — Implement cluster quorum",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 224,
    "domain": "ha",
    "topic": "HA - Cloud witness for multi-site cluster",
    "stem": "A two-node cluster spans two datacentres, and neither site has a suitable third server for a witness. The company wants a witness that does not depend on either site. What should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "A file share witness in site A"
      },
      {
        "letter": "B",
        "text": "No witness and dynamic quorum only"
      },
      {
        "letter": "C",
        "text": "A cloud witness using an Azure Storage account"
      },
      {
        "letter": "D",
        "text": "A disk witness on a shared LUN"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A cloud witness uses a small blob in an Azure Storage account as the tie-breaker, so it is independent of both datacentres and needs only outbound HTTPS. A disk witness requires shared storage visible to both sites, a file share witness in site A fails with that site, and no witness leaves a two-node cluster unable to determine majority in a partition.\n\nExam tip: Two sites with no third site equals cloud witness.",
    "source": "Implement high availability — Implement cluster quorum",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "storage"
    ]
  },
  {
    "id": 225,
    "domain": "ha",
    "topic": "HA - Dynamic quorum behaviour",
    "stem": "A four-node cluster loses one node, and administrators notice that the cluster still maintains quorum with three nodes even though the witness is unavailable. Which feature explains this?",
    "options": [
      {
        "letter": "A",
        "text": "Storage Replica"
      },
      {
        "letter": "B",
        "text": "Dynamic quorum, which adjusts node votes as nodes leave and join"
      },
      {
        "letter": "C",
        "text": "Cluster aware updating"
      },
      {
        "letter": "D",
        "text": "Live migration"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Dynamic quorum reassigns votes as nodes go offline so the cluster can keep a majority with the remaining nodes, and dynamic witness adjusts whether the witness vote counts. That is why the cluster survives with three of four nodes and no witness. Cluster aware updating orchestrates patching, live migration moves VMs, and Storage Replica replicates volumes.\n\nExam tip: Dynamic quorum lowers the bar as nodes fail; it does not replace a witness for even splits.",
    "source": "Implement high availability — Implement cluster quorum",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 226,
    "domain": "ha",
    "topic": "HA - Live migration without shared storage",
    "stem": "A Hyper-V cluster has no shared storage, and an administrator must move a running virtual machine to another node with minimal downtime. Which capability should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Live migration with shared-nothing migration"
      },
      {
        "letter": "B",
        "text": "Quick migration with a saved state"
      },
      {
        "letter": "C",
        "text": "Export and import of the virtual machine"
      },
      {
        "letter": "D",
        "text": "Storage Replica failover"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Live migration can move a running virtual machine between nodes, and in a shared-nothing configuration it also transfers the virtual machine's storage over the network. The workload keeps running with only a brief pause. Quick migration saves state and causes an outage, export and import is offline, and Storage Replica replicates volumes rather than moving an individual workload.\n\nExam tip: Shared-nothing live migration moves the VM and its storage together.",
    "source": "Implement high availability — Implement Hyper-V live migration",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 227,
    "domain": "ha",
    "topic": "HA - Hyper-V Replica versus Storage Replica",
    "stem": "A company must replicate individual virtual machines to a secondary site over an unreliable WAN, with per-VM frequency settings and no shared storage. Which technology should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Hyper-V Replica"
      },
      {
        "letter": "B",
        "text": "Storage Replica"
      },
      {
        "letter": "C",
        "text": "A cluster shared volume"
      },
      {
        "letter": "D",
        "text": "DFS Replication"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Hyper-V Replica replicates individual virtual machines asynchronously over SMB or HTTPS, with configurable replication frequency per VM and support for extended replication to a third site. Storage Replica replicates whole volumes at block level and expects a suitable link for its mode. CSVs are local cluster storage, and DFS Replication is for file data.\n\nExam tip: Per-VM asynchronous replication over a WAN equals Hyper-V Replica.",
    "source": "Implement high availability — Implement Hyper-V Replica",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 228,
    "domain": "ha",
    "topic": "HA - Site Recovery test failover isolation",
    "stem": "A team must validate an Azure Site Recovery recovery plan without affecting production or interrupting replication. What should they run?",
    "options": [
      {
        "letter": "A",
        "text": "An unplanned failover"
      },
      {
        "letter": "B",
        "text": "A commit failover"
      },
      {
        "letter": "C",
        "text": "A test failover into an isolated virtual network"
      },
      {
        "letter": "D",
        "text": "A planned failover"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A test failover creates the recovery virtual machines in an isolated network, using the latest or a specific recovery point, without stopping replication or changing production. Planned, unplanned, and commit failovers are real cutover operations that affect the protected workloads.\n\nExam tip: Test failover is non-disruptive; planned and unplanned failovers are not.",
    "source": "Implement disaster recovery with Azure Site Recovery — Run a test failover",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 229,
    "domain": "ha",
    "topic": "HA - Cluster validation network warning",
    "stem": "Cluster validation reports that only one network is available for cluster communication, and the cluster is created with warnings. What risk does this represent?",
    "options": [
      {
        "letter": "A",
        "text": "The cluster cannot store virtual machines"
      },
      {
        "letter": "B",
        "text": "The witness cannot be configured"
      },
      {
        "letter": "C",
        "text": "Live migration will always fail"
      },
      {
        "letter": "D",
        "text": "Loss of that single network can cause the nodes to lose communication and trigger a failover or quorum loss"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A cluster needs redundant networks for heartbeat and cluster communication so a single link failure does not partition the nodes. With only one network, a switch or cable failure can cause the cluster to lose quorum or fail resources over unnecessarily. Storage, witness configuration, and live migration have their own requirements but are not the direct risk described.\n\nExam tip: Treat a single cluster network as a single point of failure, not a cosmetic warning.",
    "source": "Implement high availability — Implement failover clustering",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "storage",
      "troubleshooting"
    ]
  },
  {
    "id": 230,
    "domain": "ha",
    "topic": "HA - Quorum loss recovery",
    "stem": "Both nodes of a two-node cluster rebooted, and the cluster service will not start because quorum cannot be achieved. The witness is reachable. What should the administrator do first?",
    "options": [
      {
        "letter": "A",
        "text": "Disable the cluster service on both nodes"
      },
      {
        "letter": "B",
        "text": "Start the cluster service with the force quorum option on one node, then verify and correct the witness configuration"
      },
      {
        "letter": "C",
        "text": "Rebuild both nodes from scratch"
      },
      {
        "letter": "D",
        "text": "Delete the cluster and create a new one"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Forcing quorum starts the cluster service on one node with a authoritative copy of the cluster database so the cluster can come online, after which the administrator can confirm the witness and node votes. Rebuilding, recreating the cluster, or disabling the service destroys configuration that is otherwise recoverable.\n\nExam tip: Force quorum is a recovery action, not a configuration fix; follow it with a quorum review.",
    "source": "Implement high availability — Implement cluster quorum",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "storage",
      "troubleshooting"
    ]
  },
  {
    "id": 231,
    "domain": "ha",
    "topic": "HA - Stretch cluster design",
    "stem": "A company wants automatic failover of virtual machines between two datacentres in the same metropolitan area, with synchronous storage replication. Which design should you recommend?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Site Recovery only, with no local cluster"
      },
      {
        "letter": "B",
        "text": "A stretch cluster with nodes in both sites, a cloud or file share witness in a third location, and Storage Replica for the data"
      },
      {
        "letter": "C",
        "text": "Two independent clusters with no replication"
      },
      {
        "letter": "D",
        "text": "A single-node cluster in each site with manual failover"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "A stretch cluster places nodes in both sites so the cluster can fail workloads over automatically, and the data must be replicated synchronously, for example with Storage Replica, to keep a consistent copy. The witness should sit outside both sites so either site can fail. Independent clusters, single-node clusters, and cloud-only DR do not provide automatic local failover.\n\nExam tip: Stretch cluster equals nodes in both sites plus an out-of-site witness and synchronous data.",
    "source": "Implement high availability — Design a highly available infrastructure",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "storage",
      "hybrid"
    ]
  },
  {
    "id": 232,
    "domain": "ha",
    "topic": "HA - Backup versus disaster recovery replication",
    "stem": "An architect must explain why the company needs both Azure Backup and Azure Site Recovery. Which distinction is correct?",
    "options": [
      {
        "letter": "A",
        "text": "Site Recovery stores backups in a recovery services vault only"
      },
      {
        "letter": "B",
        "text": "Backup provides point-in-time recovery from data loss, while Site Recovery provides orchestrated failover with low RPO for site or regional outages"
      },
      {
        "letter": "C",
        "text": "Backup provides automatic failover, while Site Recovery provides long-term retention"
      },
      {
        "letter": "D",
        "text": "They are interchangeable and only one is needed"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Backup captures recovery points for restoring files, databases, or entire machines after corruption or deletion, with retention measured in weeks, months, or years. Site Recovery continuously replicates and orchestrates failover to a secondary site or region, with recovery plans and low RPO. They address different failure modes, so most designs need both.\n\nExam tip: Backup answers \"restore from when\"; Site Recovery answers \"run somewhere else now\".",
    "source": "Implement disaster recovery with Azure Site Recovery — Plan disaster recovery with Azure Site Recovery",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 233,
    "domain": "ha",
    "topic": "HA - CSV ownership during failover",
    "stem": "Review the diagram. A virtual machine running on node 1 fails over to node 2 in a cluster with cluster shared volumes. What happens to the CSV ownership?",
    "options": [
      {
        "letter": "A",
        "text": "The CSV is copied to node 2"
      },
      {
        "letter": "B",
        "text": "The CSV is converted to a local disk"
      },
      {
        "letter": "C",
        "text": "The CSV remains accessible from all nodes, and ownership of the individual virtual machine resources moves to node 2"
      },
      {
        "letter": "D",
        "text": "The CSV must be taken offline and reassigned before the VM can start"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A cluster shared volume is mounted on every node, with the cluster coordinating direct I/O to avoid conflicts. On failover, the virtual machine resource moves to node 2 and continues using the same CSV path, so there is no volume reassignment or copy. Taking the CSV offline would disrupt every workload on it.\n\nExam tip: With CSVs, workloads move between nodes; the volume does not.",
    "source": "Implement high availability — Implement failover clustering",
    "diagram": "failover-cluster",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 234,
    "domain": "ha",
    "topic": "HA - Node majority quorum model",
    "stem": "Review the diagram. A cluster has five nodes and no witness. Which quorum model is in use, and what is the failure tolerance?",
    "options": [
      {
        "letter": "A",
        "text": "Node majority, which tolerates the loss of two nodes"
      },
      {
        "letter": "B",
        "text": "Node and disk majority, which tolerates the loss of two nodes and the disk"
      },
      {
        "letter": "C",
        "text": "No majority, which tolerates the loss of three nodes"
      },
      {
        "letter": "D",
        "text": "Node and cloud majority, which tolerates the loss of three nodes"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "With an odd number of nodes and no witness, the cluster uses node majority. Quorum requires more than half of the votes, so three of five nodes must remain, which means two node failures can be tolerated. The other options describe witness-based models that are not depicted.\n\nExam tip: Odd node count needs no witness; tolerance is (nodes minus one) divided by two.",
    "source": "Implement high availability — Implement cluster quorum",
    "diagram": "quorum-models",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 235,
    "domain": "ha",
    "topic": "HA - Site Recovery replication direction",
    "stem": "Review the diagram. On-premises Hyper-V virtual machines are protected by Azure Site Recovery. Which statement describes the replication flow?",
    "options": [
      {
        "letter": "A",
        "text": "Replication requires a site-to-site VPN for every virtual machine"
      },
      {
        "letter": "B",
        "text": "The Hyper-V host sends changed blocks to a cache storage account, and Site Recovery processes them into recovery points in the target region"
      },
      {
        "letter": "C",
        "text": "The guest operating system uploads full backups nightly to the vault"
      },
      {
        "letter": "D",
        "text": "Azure sends snapshots down to the host on a schedule"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "The Site Recovery provider on the Hyper-V host replicates changed blocks to a cache storage account in the target region, and the service converts them into recovery points. Replication is continuous rather than nightly full backups, it flows from on-premises to Azure, and a network path is required but not a VPN per virtual machine.\n\nExam tip: Hyper-V to Azure replication uses a cache storage account and the provider on the host.",
    "source": "Implement disaster recovery with Azure Site Recovery — Set up disaster recovery for Hyper-V virtual machines",
    "diagram": "asr-dr",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 236,
    "domain": "ha",
    "topic": "HA - Cluster network roles",
    "stem": "Review the diagram. A cluster has three networks: a management network, a live migration network, and a storage network. Which configuration is correct?",
    "options": [
      {
        "letter": "A",
        "text": "Disable the management network for cluster communication"
      },
      {
        "letter": "B",
        "text": "Use only the storage network for live migration"
      },
      {
        "letter": "C",
        "text": "Allow cluster communication and live migration on the appropriate networks, and do not allow cluster communication on the storage-only network"
      },
      {
        "letter": "D",
        "text": "Allow cluster communication on all three networks including storage"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Each cluster network should be assigned the roles it needs. Cluster communication and live migration belong on the management and migration networks, while an iSCSI or storage-only network should not carry cluster heartbeat traffic. Enabling cluster communication everywhere or disabling management creates unnecessary risk, and storage networks are not used for live migration.\n\nExam tip: Set network roles deliberately; a storage network should not carry cluster heartbeats.",
    "source": "Implement high availability — Implement failover clustering",
    "diagram": "failover-cluster",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 237,
    "domain": "ha",
    "topic": "HA - File share witness permissions",
    "stem": "Review the diagram. A cluster uses a file share witness on a file server. The witness share becomes unavailable and the cluster loses quorum. What is the most likely cause?",
    "options": [
      {
        "letter": "A",
        "text": "The cluster computer object lacks read and write permission on the witness share"
      },
      {
        "letter": "B",
        "text": "The witness share is on a cluster shared volume"
      },
      {
        "letter": "C",
        "text": "The cluster has an odd number of nodes"
      },
      {
        "letter": "D",
        "text": "The witness is configured as a disk witness"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A file share witness needs the cluster's computer object, or the cluster virtual computer object in older configurations, to have read and change permissions on the share so the cluster can write its witness data. Missing permissions cause the witness to be unusable, which removes its vote. Witness placement on a CSV, node parity, and witness type are separate considerations.\n\nExam tip: File share witness failures are usually share permissions for the cluster computer object.",
    "source": "Implement high availability — Implement cluster quorum",
    "diagram": "quorum-models",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "storage",
      "ad-ds"
    ]
  },
  {
    "id": 238,
    "domain": "ha",
    "topic": "HA - Quorum configuration guidance",
    "stem": "A team is choosing a quorum configuration for a new cluster. Which two practices should they follow? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "Use a witness when the cluster has an even number of nodes"
      },
      {
        "letter": "B",
        "text": "Place a file share witness outside the sites that host the cluster nodes"
      },
      {
        "letter": "C",
        "text": "Use a disk witness on a volume that also hosts cluster shared volumes"
      },
      {
        "letter": "D",
        "text": "Avoid cloud witness because it requires inbound connectivity to Azure"
      }
    ],
    "answers": [
      "A",
      "B"
    ],
    "explanation": "An even node count leaves no natural majority, so a witness provides the tie-breaking vote. Placing a file share witness outside the node sites prevents a single site outage from removing both nodes and the witness. A disk witness should not share a CSV because CSV maintenance or failure would also remove the witness, and cloud witness uses outbound HTTPS only.\n\nExam tip: Even nodes need a witness, and the witness should not share fate with the nodes.",
    "source": "Implement high availability — Implement cluster quorum",
    "level": "hard",
    "style": "multi",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 239,
    "domain": "ha",
    "topic": "HA - Cluster aware updating orchestration",
    "stem": "A cluster administrator must patch all cluster nodes with minimal workload downtime, pausing and resuming nodes in sequence. Which feature should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Update Manager only"
      },
      {
        "letter": "B",
        "text": "Cluster aware updating"
      },
      {
        "letter": "C",
        "text": "Manual node pause and drain"
      },
      {
        "letter": "D",
        "text": "Windows Server Update Services with automatic approval"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Cluster aware updating orchestrates the update process by pausing a node, moving or draining its workloads, installing updates, restarting, and resuming before moving to the next node. Manual pausing works but is error prone at scale. WSUS only distributes updates, and Update Manager does not understand cluster node sequencing by itself.\n\nExam tip: Cluster aware updating automates the pause, drain, patch, resume cycle.",
    "source": "Implement high availability — Implement cluster aware updating",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "storage",
      "troubleshooting"
    ]
  },
  {
    "id": 240,
    "domain": "ha",
    "topic": "HA - Virtual machine failover priority",
    "stem": "After a node failure, a critical virtual machine did not restart because lower-priority workloads consumed the remaining capacity. What should the administrator configure?",
    "options": [
      {
        "letter": "A",
        "text": "Live migration to a standalone host"
      },
      {
        "letter": "B",
        "text": "Failover priority and preferred owner settings, plus reserve capacity on the remaining nodes"
      },
      {
        "letter": "C",
        "text": "A larger CSV"
      },
      {
        "letter": "D",
        "text": "A second witness"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Failover priority determines the order in which clustered roles start, and preferred owners influence placement, but capacity must also exist. Reserving headroom or setting anti-affinity so critical workloads can restart on the surviving node ensures the priority order has somewhere to run. CSV size, a second witness, and standalone migration do not address start order or capacity.\n\nExam tip: Priority sets the order; reserved capacity makes the order achievable.",
    "source": "Implement high availability — Implement failover clustering",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "storage",
      "troubleshooting"
    ]
  },
  {
    "id": 241,
    "domain": "ha",
    "topic": "HA - Backup restore of a deleted file",
    "stem": "A user deleted a document three weeks ago, and the file is no longer in the recycle bin. The company needs the file restored with minimal effort. Which service should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A cluster failover to another node"
      },
      {
        "letter": "B",
        "text": "Storage Replica resume"
      },
      {
        "letter": "C",
        "text": "Azure Backup, restoring the file from a recovery point"
      },
      {
        "letter": "D",
        "text": "Azure Site Recovery failover to a secondary region"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Azure Backup keeps recovery points over time, so a file deleted weeks ago can be restored from the appropriate point without affecting other data. Site Recovery replicates and fails over whole machines for site outages, cluster failover addresses node availability, and Storage Replica resume continues block replication; none of them restore an individual historical file.\n\nExam tip: Historical file recovery is backup; site outage continuity is replication.",
    "source": "Implement disaster recovery with Azure Site Recovery — Plan disaster recovery with Azure Site Recovery",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 242,
    "domain": "ha",
    "topic": "HA - Recovery Services vault purpose",
    "stem": "An administrator enables Azure Site Recovery for on-premises virtual machines. Where are the protected items, policies, and recovery points managed?",
    "options": [
      {
        "letter": "A",
        "text": "A storage account in the source datacentre"
      },
      {
        "letter": "B",
        "text": "The cluster quorum disk"
      },
      {
        "letter": "C",
        "text": "A Recovery Services vault in the target region"
      },
      {
        "letter": "D",
        "text": "The on-premises Hyper-V host registry"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A Recovery Services vault holds Site Recovery configuration, replication policies, protected items, and recovery points, and it is created in the target region. The on-premises host runs the provider and agent, and a cache storage account is used during replication, but neither is the management container.\n\nExam tip: Site Recovery and Backup both use a Recovery Services vault as the management boundary.",
    "source": "Implement disaster recovery with Azure Site Recovery — Set up disaster recovery for Hyper-V virtual machines",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 243,
    "domain": "ha",
    "topic": "HA - Cluster name object in DNS",
    "stem": "Clients connect to a clustered service by using the cluster name. Which object must exist in AD DS and DNS for that name to resolve and authenticate?",
    "options": [
      {
        "letter": "A",
        "text": "A local user account on each node"
      },
      {
        "letter": "B",
        "text": "An additional cluster shared volume"
      },
      {
        "letter": "C",
        "text": "A cluster name object with a corresponding DNS record"
      },
      {
        "letter": "D",
        "text": "A second quorum disk"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Creating a cluster creates a cluster name object in AD DS and registers a DNS record for the cluster name. The CNO is the security principal used for the cluster's network name and for permissions such as the file share witness. Additional disks, local accounts, and CSVs do not provide name resolution or Kerberos authentication for the cluster.\n\nExam tip: The CNO is the cluster's identity in AD DS and DNS.",
    "source": "Implement high availability — Implement failover clustering",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "ad-ds"
    ]
  },
  {
    "id": 244,
    "domain": "ha",
    "topic": "HA - Site Recovery replication policy settings",
    "stem": "A company needs a recovery point objective of about five minutes for on-premises virtual machines protected by Azure Site Recovery. What should the administrator configure?",
    "options": [
      {
        "letter": "A",
        "text": "A replication policy with an appropriate recovery point and app-consistent snapshot frequency"
      },
      {
        "letter": "B",
        "text": "A nightly Azure Backup schedule"
      },
      {
        "letter": "C",
        "text": "A longer retention range in the vault"
      },
      {
        "letter": "D",
        "text": "A second recovery services vault"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "The Site Recovery replication policy defines the recovery point objective through the copy frequency and the app-consistent snapshot frequency. Setting these to match the five-minute objective, within supported limits, meets the requirement. A nightly backup cannot meet a five-minute RPO, retention controls how long points are kept, and a second vault does not change replication frequency.\n\nExam tip: RPO in Site Recovery is a policy setting, not a backup schedule.",
    "source": "Implement disaster recovery with Azure Site Recovery — Set up disaster recovery for Hyper-V virtual machines",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 245,
    "domain": "ha",
    "topic": "HA - Recovery plan grouping and actions",
    "stem": "A multi-tier application must fail over in a defined order, with a script that updates a connection string between tiers. Which Site Recovery feature should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A test failover without a plan"
      },
      {
        "letter": "B",
        "text": "A single virtual machine failover"
      },
      {
        "letter": "C",
        "text": "A recovery plan with groups and pre or post actions"
      },
      {
        "letter": "D",
        "text": "A replication policy with a shorter RPO"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A recovery plan organises virtual machines into groups that start in sequence and supports pre and post actions such as Azure Automation runbooks or scripts, which is how a connection string update is inserted between tiers. Replication policy controls frequency, a test failover validates but does not orchestrate order, and individual VM failover ignores dependencies.\n\nExam tip: Ordering and automation across VMs equals a recovery plan with groups and actions.",
    "source": "Implement disaster recovery with Azure Site Recovery — Create and customise recovery plans",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 246,
    "domain": "ha",
    "topic": "HA - Site Recovery network mapping",
    "stem": "After a failover, recovered virtual machines must receive addresses in the correct Azure subnet and keep their application dependencies working. What should the administrator configure before failover?",
    "options": [
      {
        "letter": "A",
        "text": "Network mapping between the source network and the target virtual network"
      },
      {
        "letter": "B",
        "text": "A larger cache storage account"
      },
      {
        "letter": "C",
        "text": "Additional recovery points"
      },
      {
        "letter": "D",
        "text": "A second replication policy"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Network mapping associates the on-premises network with a target virtual network and subnet, so recovered virtual machines are placed correctly and can reach their dependencies. Cache storage size, recovery point count, and additional policies affect replication rather than post-failover networking.\n\nExam tip: Map source to target networks before failover, and test it with a test failover.",
    "source": "Implement disaster recovery with Azure Site Recovery — Run a test failover",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 247,
    "domain": "ha",
    "topic": "HA - Cluster to cluster Storage Replica",
    "stem": "Two failover clusters in different datacentres must replicate their cluster shared volumes to each other for disaster recovery. Which Storage Replica configuration should be used?",
    "options": [
      {
        "letter": "A",
        "text": "Hyper-V Replica"
      },
      {
        "letter": "B",
        "text": "Cluster-to-cluster replication"
      },
      {
        "letter": "C",
        "text": "Server-to-server replication between two member servers"
      },
      {
        "letter": "D",
        "text": "Stretch cluster replication"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Storage Replica supports server-to-server, stretch cluster, and cluster-to-cluster configurations. Cluster-to-cluster replicates volumes between two independent clusters and is the right choice when each site keeps its own cluster. Server-to-server is for standalone servers, a stretch cluster is one cluster across sites, and Hyper-V Replica works at the virtual machine level.\n\nExam tip: Two separate clusters replicating volumes equals cluster-to-cluster Storage Replica.",
    "source": "Implement high availability — Implement Storage Replica in a cluster",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 248,
    "domain": "ha",
    "topic": "HA - Cluster name object permission failure",
    "stem": "Creating a new failover cluster fails at the point of creating the cluster name object, and the wizard reports an access error in AD DS. The account is a domain user. What should you do?",
    "options": [
      {
        "letter": "A",
        "text": "Use an account with rights to create computer objects in the target organizational unit, or pre-stage the CNO"
      },
      {
        "letter": "B",
        "text": "Add the account to the Protected Users group"
      },
      {
        "letter": "C",
        "text": "Disable the AD Recycle Bin"
      },
      {
        "letter": "D",
        "text": "Move the nodes to a workgroup"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Cluster creation creates a computer object for the cluster name in AD DS, which requires the permission to create computer objects in the chosen OU. Delegating that right or pre-staging the CNO with the cluster's permissions resolves the failure. Protected Users restricts authentication, the recycle bin affects deletions, and removing domain membership breaks the cluster.\n\nExam tip: Cluster creation failures in AD DS are usually CNO creation rights.",
    "source": "Implement high availability — Implement failover clustering",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "ad-ds",
      "troubleshooting"
    ]
  },
  {
    "id": 249,
    "domain": "ha",
    "topic": "HA - Site Recovery disk exclusion",
    "stem": "Enabling replication for a virtual machine fails with an error that a disk cannot be protected. What is the most likely cause?",
    "options": [
      {
        "letter": "A",
        "text": "The disk is an unsupported type, such as a shared VHDX or a disk that exceeds the supported size"
      },
      {
        "letter": "B",
        "text": "The virtual machine has more than one network adapter"
      },
      {
        "letter": "C",
        "text": "The host has too much memory"
      },
      {
        "letter": "D",
        "text": "The vault is in the target region"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Site Recovery has supported limits and exclusions, including shared VHDX disks, guest clustered disks, and disks beyond the maximum size. A disk that falls outside those limits blocks replication for the machine. Multiple network adapters, host memory, and vault region are not causes of a per-disk protection error.\n\nExam tip: Per-disk replication errors usually mean an unsupported disk type or size.",
    "source": "Implement disaster recovery with Azure Site Recovery — Set up disaster recovery for Hyper-V virtual machines",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 250,
    "domain": "ha",
    "topic": "HA - CSV redirected access mode",
    "stem": "A clustered virtual machine runs slowly, and the cluster reports that a cluster shared volume is in redirected access mode. What does this state indicate?",
    "options": [
      {
        "letter": "A",
        "text": "The CSV is being backed up and is read-only"
      },
      {
        "letter": "B",
        "text": "I/O is being routed through the coordinating node because direct access is unavailable, which adds latency"
      },
      {
        "letter": "C",
        "text": "The volume has been deleted"
      },
      {
        "letter": "D",
        "text": "The virtual machine has moved to another cluster"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Redirected access sends I/O through the node that owns the CSV resource instead of allowing direct I/O, which protects data when direct access is not possible but adds latency. It typically follows a connectivity or volume problem. It does not mean the volume is deleted, the VM has left the cluster, or the volume is read-only.\n\nExam tip: Redirected access is a symptom; find the underlying CSV or network fault.",
    "source": "Implement high availability — Implement failover clustering",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "storage",
      "troubleshooting"
    ]
  },
  {
    "id": 251,
    "domain": "ha",
    "topic": "HA - Network Load Balancing versus failover cluster",
    "stem": "A stateless web tier runs on 12 Hyper-V virtual machines. Clients must reach one virtual IP address, any VM can serve any request, and no VM needs to restart on another host. Which technology should you use?",
    "options": [
      {
        "letter": "A",
        "text": "A failover cluster with cluster shared volumes"
      },
      {
        "letter": "B",
        "text": "Storage Replica"
      },
      {
        "letter": "C",
        "text": "Hyper-V Replica"
      },
      {
        "letter": "D",
        "text": "Network Load Balancing"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Network Load Balancing distributes TCP and UDP traffic across stateless nodes behind one virtual IP address and does not require shared storage or virtual machine failover. A failover cluster is designed for stateful services that need shared storage and ownership transfer. Storage Replica and Hyper-V Replica copy data for availability or disaster recovery but do not load-balance client requests.\n\nExam tip: A stateless tier behind one IP uses NLB; a stateful service with shared storage uses a failover cluster.",
    "source": "Implement high availability of Windows Server VMs - Consider network load balancing for Hyper-V VMs",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 252,
    "domain": "ha",
    "topic": "HA - Multi-region recovery design",
    "stem": "A company runs production in West Europe and must fail over to North Europe with an RTO of one hour. Which design elements are required?",
    "options": [
      {
        "letter": "A",
        "text": "A backup policy with a one-hour schedule"
      },
      {
        "letter": "B",
        "text": "Replication to a target region, a recovery plan with ordered groups, network mapping, and tested runbooks"
      },
      {
        "letter": "C",
        "text": "A second storage account in the same region"
      },
      {
        "letter": "D",
        "text": "A larger cache storage account only"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Meeting an RTO requires more than replication: the target region must have the network, identity, and configuration the workloads need, the recovery plan must define order and automation, and the process must be tested. A same-region storage account does not survive a regional outage, cache size affects replication throughput only, and a one-hour backup schedule does not provide failover.\n\nExam tip: RTO is achieved by tested orchestration, not by replication alone.",
    "source": "Implement disaster recovery with Azure Site Recovery — Create and customise recovery plans",
    "level": "hard",
    "style": "architecture",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 253,
    "domain": "ha",
    "topic": "HA - Virtual machine automatic start action",
    "stem": "Review the diagram. A clustered virtual machine is configured with an automatic start action of nothing. The host node restarts after patching. What happens to the virtual machine?",
    "options": [
      {
        "letter": "A",
        "text": "It starts automatically on any node"
      },
      {
        "letter": "B",
        "text": "It fails over to another cluster"
      },
      {
        "letter": "C",
        "text": "It is deleted from the cluster"
      },
      {
        "letter": "D",
        "text": "It remains stopped until an administrator or orchestration starts it"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "The automatic start action controls what happens to a virtual machine when its host starts. A setting of nothing leaves the virtual machine stopped, which is useful for workloads that must be started in a controlled order but risky for critical services. It does not start automatically, move to another cluster, or get deleted.\n\nExam tip: Automatic start action of nothing means manual start after a host reboot.",
    "source": "Implement high availability — Implement failover clustering",
    "diagram": "failover-cluster",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 254,
    "domain": "ha",
    "topic": "HA - Disk witness selection",
    "stem": "Review the diagram. A cluster has four nodes and shared storage available to all nodes. Which quorum configuration provides the best resilience with the fewest dependencies?",
    "options": [
      {
        "letter": "A",
        "text": "Node majority with no witness"
      },
      {
        "letter": "B",
        "text": "Node and file share majority using a share on one node"
      },
      {
        "letter": "C",
        "text": "No majority, disk only"
      },
      {
        "letter": "D",
        "text": "Node and disk majority with a dedicated disk witness"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "With an even number of nodes, a witness is needed. A dedicated disk witness on storage visible to all nodes is the standard choice when shared storage exists, because it is not dependent on another server. Node majority with no witness cannot break a two-two tie, a share on a node shares fate with that node, and disk only is not a valid model.\n\nExam tip: Even nodes plus shared storage equals a dedicated disk witness.",
    "source": "Implement high availability — Implement cluster quorum",
    "diagram": "quorum-models",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 255,
    "domain": "ha",
    "topic": "HA - Recovery plan failover sequence",
    "stem": "Review the diagram. A recovery plan has three groups: database, application, and web. What happens during an unplanned failover?",
    "options": [
      {
        "letter": "A",
        "text": "The plan starts groups in reverse order by default"
      },
      {
        "letter": "B",
        "text": "Groups start in order, and each group waits for the previous group's actions to complete before the next begins"
      },
      {
        "letter": "C",
        "text": "All virtual machines start simultaneously regardless of group"
      },
      {
        "letter": "D",
        "text": "Only the first group starts, and the rest require manual action"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Recovery plan groups run in the order defined, and Site Recovery waits for the actions in a group to complete before starting the next group. That is how a database tier can be brought online before the application and web tiers. Simultaneous start, stopping after the first group, and reverse order do not describe the default behaviour.\n\nExam tip: Group order plus pre and post actions is how dependency chains are honoured.",
    "source": "Implement disaster recovery with Azure Site Recovery — Create and customise recovery plans",
    "diagram": "asr-dr",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 256,
    "domain": "ha",
    "topic": "HA - Preferred owner placement",
    "stem": "Review the diagram. A clustered role lists node 1 as preferred owner and node 2 as the second owner. Node 1 fails. What happens?",
    "options": [
      {
        "letter": "A",
        "text": "The role moves to node 2 if node 2 is available and the role can start there"
      },
      {
        "letter": "B",
        "text": "The role stops until node 1 returns"
      },
      {
        "letter": "C",
        "text": "The role moves to a node that is not listed as an owner"
      },
      {
        "letter": "D",
        "text": "The cluster is destroyed"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Preferred owners define the order in which the cluster tries to place a role. When node 1 fails, the cluster attempts node 2 next, provided the role's dependencies and capacity allow it. The role does not wait for node 1, is not placed on a non-owner unless configured as a possible owner, and the cluster continues to operate.\n\nExam tip: Preferred owners set placement order; possible owners set where a role may run at all.",
    "source": "Implement high availability — Implement failover clustering",
    "diagram": "failover-cluster",
    "level": "medium",
    "style": "diagram",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 257,
    "domain": "ha",
    "topic": "HA - Cloud witness connectivity requirement",
    "stem": "Review the diagram. A cluster uses a cloud witness in Azure. The witness becomes unreachable while all nodes remain online. What is the effect?",
    "options": [
      {
        "letter": "A",
        "text": "The cluster immediately fails over all roles"
      },
      {
        "letter": "B",
        "text": "The cluster is destroyed and must be rebuilt"
      },
      {
        "letter": "C",
        "text": "The data volumes are taken offline permanently"
      },
      {
        "letter": "D",
        "text": "The nodes keep quorum because they still hold a majority of votes"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A witness contributes a vote, but quorum is still based on total votes. If all nodes are online and healthy, they hold the majority even without the witness. The witness matters when a partition occurs. Losing it does not force failover, destroy the cluster, or take volumes offline.\n\nExam tip: A witness only decides ties; a healthy majority does not need it.",
    "source": "Implement high availability — Implement cluster quorum",
    "diagram": "quorum-models",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "hybrid",
      "storage"
    ]
  },
  {
    "id": 258,
    "domain": "ha",
    "topic": "HA - Cloud witness prerequisites",
    "stem": "A team plans to configure a cloud witness. Which two requirements apply? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "An Azure Storage account, with the cluster able to reach the cloud witness endpoint over outbound HTTPS"
      },
      {
        "letter": "B",
        "text": "The cluster nodes must be able to resolve the storage account endpoint and have valid time synchronisation"
      },
      {
        "letter": "C",
        "text": "The storage account must be in the same datacentre as the cluster"
      },
      {
        "letter": "D",
        "text": "The cluster must have a disk witness configured at the same time"
      }
    ],
    "answers": [
      "A",
      "B"
    ],
    "explanation": "A cloud witness uses a small blob in an Azure Storage account, and each node needs outbound HTTPS connectivity and DNS resolution for the endpoint. Accurate time matters because the witness uses time-based access signatures. The storage account can be in any region, and a cluster uses one witness type, not a cloud and disk witness together.\n\nExam tip: Cloud witness needs egress, DNS, and correct time, not a local storage account.",
    "source": "Implement high availability — Implement cluster quorum",
    "level": "hard",
    "style": "multi",
    "tags": [
      "hybrid",
      "storage"
    ]
  },
  {
    "id": 259,
    "domain": "ha",
    "topic": "HA - Cluster operating system rolling upgrade",
    "stem": "A four-node Windows Server 2019 cluster must be upgraded to Windows Server 2022 with minimal workload downtime. Which approach should you use?",
    "options": [
      {
        "letter": "A",
        "text": "Rebuild the whole cluster at once during a maintenance window"
      },
      {
        "letter": "B",
        "text": "An in-place upgrade of all nodes simultaneously"
      },
      {
        "letter": "C",
        "text": "Create a new cluster and abandon the old one without migration"
      },
      {
        "letter": "D",
        "text": "A cluster operating system rolling upgrade, pausing and evicting nodes one at a time"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A cluster operating system rolling upgrade lets nodes run mixed versions during the transition while workloads continue, with each node paused, drained, upgraded, and resumed. Rebuilding everything or upgrading all nodes at once causes a full outage, and abandoning the cluster without migrating workloads is not an upgrade.\n\nExam tip: Rolling upgrade keeps the cluster serving while nodes change version.",
    "source": "Implement high availability — Implement cluster operating system rolling upgrade",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "ad-ds",
      "troubleshooting"
    ]
  },
  {
    "id": 260,
    "domain": "ha",
    "topic": "HA - MARS agent for file and folder backup",
    "stem": "A physical Windows Server must be backed up directly to an Azure Recovery Services vault without any other backup infrastructure. Which agent should be installed?",
    "options": [
      {
        "letter": "A",
        "text": "The Azure Site Recovery mobility service"
      },
      {
        "letter": "B",
        "text": "The Azure Connected Machine agent only"
      },
      {
        "letter": "C",
        "text": "The Azure File Sync agent"
      },
      {
        "letter": "D",
        "text": "The Microsoft Azure Recovery Services agent"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "The Microsoft Azure Recovery Services agent, also called the MARS agent, backs up files, folders, and system state from a Windows Server directly to a Recovery Services vault. The mobility service is for Site Recovery replication, the Arc agent provides management but not backup by itself, and the File Sync agent synchronises shares.\n\nExam tip: Direct file and folder backup without infrastructure equals the MARS agent.",
    "source": "Implement disaster recovery with Azure Site Recovery — Plan disaster recovery with Azure Site Recovery",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 261,
    "domain": "ha",
    "topic": "HA - Host cluster versus guest cluster",
    "stem": "A business-critical virtual machine must keep running if its Hyper-V host fails. The guest operating system does not support application clustering, and both hosts can access shared storage. What should you configure?",
    "options": [
      {
        "letter": "A",
        "text": "A guest failover cluster inside the VM"
      },
      {
        "letter": "B",
        "text": "Network Load Balancing across the hosts"
      },
      {
        "letter": "C",
        "text": "Storage Replica between the two hosts"
      },
      {
        "letter": "D",
        "text": "A Hyper-V host failover cluster with the VM as a clustered role"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "A host failover cluster restarts or moves the virtual machine to another node when its host fails, and it does not depend on the guest operating system supporting clustering. A guest cluster requires clustering support inside the guest and protects an application, not the whole VM. NLB distributes network traffic, and Storage Replica copies volumes without providing automatic virtual machine restart.\n\nExam tip: An unsupported guest OS plus host failure means cluster at the Hyper-V layer.",
    "source": "Implement high availability of Windows Server VMs - Select high-availability options for Hyper-V",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 262,
    "domain": "ha",
    "topic": "HA - Replication health certificate expiry",
    "stem": "Azure Site Recovery reports that a protected virtual machine has a critical replication health issue, and the last successful replication was several days ago. The host and network are healthy. What should the administrator check?",
    "options": [
      {
        "letter": "A",
        "text": "The cluster quorum configuration"
      },
      {
        "letter": "B",
        "text": "The DNS forwarders on a client workstation"
      },
      {
        "letter": "C",
        "text": "The Site Recovery provider and agent certificate expiry and the replication health errors for the item"
      },
      {
        "letter": "D",
        "text": "The virtual machine's screen resolution"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "The Site Recovery provider and mobility service authenticate with certificates that can expire, and expired or mismatched certificates stop replication while the host and network still look healthy. Reviewing the item's health errors and the certificate state identifies the cause. Screen resolution, cluster quorum, and client DNS do not affect replication health.\n\nExam tip: Silent replication stoppage with healthy infrastructure often means an expired certificate.",
    "source": "Implement disaster recovery with Azure Site Recovery — Monitor and troubleshoot Azure Site Recovery",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 263,
    "domain": "ha",
    "topic": "HA - Failover fails on missing target resources",
    "stem": "An unplanned failover fails partway through, and the job reports that a virtual network or resource group could not be found. What is the most likely cause?",
    "options": [
      {
        "letter": "A",
        "text": "The replication policy RPO is too short"
      },
      {
        "letter": "B",
        "text": "The cache storage account is too large"
      },
      {
        "letter": "C",
        "text": "The source host has too many virtual machines"
      },
      {
        "letter": "D",
        "text": "The target resource group or virtual network referenced by network mapping was deleted or renamed"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Failover creates resources in the target region using the configured resource group, virtual network, and subnet. If those were deleted, renamed, or moved, the job cannot place the recovered virtual machines. RPO, cache size, and host VM count affect replication performance rather than target resource resolution.\n\nExam tip: Verify target resource group and network mapping before every planned failover.",
    "source": "Implement disaster recovery with Azure Site Recovery — Monitor and troubleshoot Azure Site Recovery",
    "level": "medium",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 264,
    "domain": "ha",
    "topic": "HA - Planned failover with no data loss",
    "stem": "Review the diagram. A datacentre is being evacuated in a controlled manner, and no data loss is acceptable. Which Site Recovery operation should be used?",
    "options": [
      {
        "letter": "A",
        "text": "A test failover"
      },
      {
        "letter": "B",
        "text": "A reprotect operation"
      },
      {
        "letter": "C",
        "text": "A planned failover, which replicates pending changes before starting the target virtual machines"
      },
      {
        "letter": "D",
        "text": "An unplanned failover using the latest recovery point"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A planned failover is used for controlled events such as maintenance or evacuation. It synchronises pending changes first, so the recovery point objective is zero, then starts the target virtual machines. An unplanned failover accepts the latest available point, a test failover is non-disruptive validation, and reprotect reverses replication after failover.\n\nExam tip: Controlled move with no data loss equals planned failover.",
    "source": "Implement disaster recovery with Azure Site Recovery — Run a failover",
    "diagram": "asr-dr",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 265,
    "domain": "ha",
    "topic": "HA - Reprotect after failover",
    "stem": "Review the diagram. After a successful failover to Azure, the company wants the original on-premises site to become the recovery target again once it is rebuilt. Which operation should be performed?",
    "options": [
      {
        "letter": "A",
        "text": "Commit, which finalises the failover"
      },
      {
        "letter": "B",
        "text": "Test failover again"
      },
      {
        "letter": "C",
        "text": "Delete the recovery plan"
      },
      {
        "letter": "D",
        "text": "Reprotect, which reverses the replication direction from Azure back to on-premises"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Reprotect configures replication in the reverse direction so changes made in Azure flow back to the rebuilt on-premises site, restoring the original protection relationship. Commit finalises the failover and removes the option to change the recovery point, a test failover validates but does not reverse direction, and deleting the plan removes orchestration.\n\nExam tip: Failover, commit, then reprotect to restore protection in the other direction.",
    "source": "Implement disaster recovery with Azure Site Recovery — Run a failover",
    "diagram": "asr-dr",
    "level": "hard",
    "style": "diagram",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 266,
    "domain": "identity",
    "topic": "Contoso authentication method retention",
    "stem": "Contoso must keep cloud sign-in working when the on-premises WAN link fails, and no federation infrastructure exists. Which authentication method should the team keep?",
    "options": [
      {
        "letter": "A",
        "text": "AD FS with Web Application Proxy"
      },
      {
        "letter": "B",
        "text": "Certificate-based authentication only"
      },
      {
        "letter": "C",
        "text": "Password hash synchronization"
      },
      {
        "letter": "D",
        "text": "Pass-through authentication with one agent"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Password hash synchronization lets Microsoft Entra ID validate the password using the synchronized hash, so sign-in does not depend on the on-premises network. Pass-through authentication with a single agent still requires the on-premises agent and domain controller, AD FS requires the federation farm, and certificate-based authentication alone does not cover password sign-in.\n\nExam tip: WAN outage resilience without federation is the strongest argument for PHS.",
    "source": "Implement hybrid identity with Windows Server — Select a Microsoft Entra integration model",
    "case": "contoso-hybrid",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid",
      "ad-ds"
    ]
  },
  {
    "id": 267,
    "domain": "identity",
    "topic": "Contoso standby sync server mode",
    "stem": "Contoso wants a standby Microsoft Entra Connect server that imports and synchronizes continuously but does not write to Microsoft Entra ID or AD DS. Which configuration should the team use?",
    "options": [
      {
        "letter": "A",
        "text": "Staging mode on the standby server"
      },
      {
        "letter": "B",
        "text": "A second production server with the same connector account"
      },
      {
        "letter": "C",
        "text": "Cloud Sync on the standby server"
      },
      {
        "letter": "D",
        "text": "A read-only domain controller"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Staging mode performs import and synchronization cycles while disabling exports, so the standby stays current without competing with the active server. Promotion requires disabling staging mode after the active server is retired. Two exporting servers create conflicts, Cloud Sync is a different engine, and a read-only domain controller is unrelated to the sync service.\n\nExam tip: One exporter only; the standby runs in staging mode until promotion.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "case": "contoso-hybrid",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 268,
    "domain": "identity",
    "topic": "Contoso SSPR writeback enablement",
    "stem": "Users must reset passwords in Microsoft Entra self-service password reset and have the new password work on-premises immediately. What must Contoso enable?",
    "options": [
      {
        "letter": "A",
        "text": "Device writeback"
      },
      {
        "letter": "B",
        "text": "Password writeback"
      },
      {
        "letter": "C",
        "text": "Seamless single sign-on"
      },
      {
        "letter": "D",
        "text": "Group writeback"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Password writeback sends the cloud password change back to AD DS through the sync service, so the on-premises account is updated in the same operation. Seamless SSO changes the sign-in experience, group writeback creates cloud groups on-premises, and device writeback supports AD FS device claims.\n\nExam tip: Cloud reset that must work on-premises equals password writeback.",
    "source": "Implement hybrid identity with Windows Server — Implement Seamless Single Sign-On",
    "case": "contoso-hybrid",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 269,
    "domain": "identity",
    "topic": "Contoso conditional access device requirement",
    "stem": "Contoso wants only corporate Windows devices that are joined to AD DS and registered with Microsoft Entra ID to reach Microsoft 365. Which Conditional Access grant should the team configure?",
    "options": [
      {
        "letter": "A",
        "text": "Require a compliant device only"
      },
      {
        "letter": "B",
        "text": "Block all Windows devices"
      },
      {
        "letter": "C",
        "text": "Require a hybrid Microsoft Entra joined device"
      },
      {
        "letter": "D",
        "text": "Require multifactor authentication only"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "The hybrid Microsoft Entra joined device grant evaluates whether the device is both domain joined and registered in Entra ID, which matches the corporate-device requirement. MFA alone does not distinguish device ownership, compliance can be satisfied by a personal device, and blocking all Windows devices would also block the corporate estate.\n\nExam tip: Domain join plus cloud registration equals the hybrid join grant.",
    "source": "Implement hybrid identity with Windows Server — Plan for Microsoft Entra integration",
    "case": "contoso-hybrid",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 270,
    "domain": "identity",
    "topic": "Contoso multi-domain sync scope",
    "stem": "Contoso must synchronize users from both corp.contoso.com and emea.contoso.com, but a staging organizational unit in each domain must remain on-premises only. What should the team configure?",
    "options": [
      {
        "letter": "A",
        "text": "Two AD DS connectors with domain and OU filtering that excludes the staging OUs"
      },
      {
        "letter": "B",
        "text": "One connector for corp.contoso.com only"
      },
      {
        "letter": "C",
        "text": "Attribute filtering on the userPrincipalName attribute"
      },
      {
        "letter": "D",
        "text": "A second Microsoft Entra tenant for emea.contoso.com"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "A single Entra Connect instance can hold one AD DS connector per forest or domain, and domain and OU filtering limits which objects are imported from each. Excluding the staging OUs keeps those objects out of the cloud. One connector ignores half the users, and a second tenant splits the identity plane.\n\nExam tip: Multiple domains in one forest use connectors plus OU scope, not multiple tenants.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "case": "contoso-hybrid",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "ad-ds"
    ]
  },
  {
    "id": 271,
    "domain": "identity",
    "topic": "Contoso UPN suffix correction",
    "stem": "Users currently sign in with a contoso.local UPN suffix, and cloud sign-in falls back to the onmicrosoft.com address. What should the team do?",
    "options": [
      {
        "letter": "A",
        "text": "Keep contoso.local and rely on the onmicrosoft.com address"
      },
      {
        "letter": "B",
        "text": "Disable directory synchronization"
      },
      {
        "letter": "C",
        "text": "Create cloud-only accounts for all users"
      },
      {
        "letter": "D",
        "text": "Add and verify contoso.com in Microsoft Entra ID, then assign contoso.com as an alternate UPN suffix and update user UPNs"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Entra ID sign-in uses the UPN, so the suffix must be a verified tenant domain and should match the on-premises UPN. Adding and verifying the routable domain, adding it as an alternate UPN suffix in AD Domains and Trusts, and updating the user accounts produces a consistent sign-in name. Keeping a non-routable suffix forces the fallback address, and disabling sync or duplicating accounts creates two identities.\n\nExam tip: Verify the routable domain, then change the UPN suffix at the source.",
    "source": "Implement hybrid identity with Windows Server — Prepare on-premises Active Directory for directory synchronization",
    "case": "contoso-hybrid",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "ad-ds",
      "troubleshooting"
    ]
  },
  {
    "id": 272,
    "domain": "identity",
    "topic": "Contoso export failure after permission change",
    "stem": "After a security team removed the sync connector account from Domain Admins, Microsoft Entra Connect imports successfully but every export to AD DS fails. What is the most likely cause?",
    "options": [
      {
        "letter": "A",
        "text": "Staging mode was enabled"
      },
      {
        "letter": "B",
        "text": "The connector account lost the specific directory permissions the export requires"
      },
      {
        "letter": "C",
        "text": "The tenant has reached its user limit"
      },
      {
        "letter": "D",
        "text": "The server clock is in the wrong time zone"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "The connector account needs narrowly scoped rights, such as replicating directory changes and resetting passwords for writeback. Removing Domain Admins is correct, but the replacement delegation must still include the required permissions. Imports can succeed while exports fail. Tenant limits, time zone, and staging mode do not produce selective AD DS export failures.\n\nExam tip: Replace Domain Admins with explicit delegated rights, then rerun a delta cycle.",
    "source": "Implement hybrid identity with Windows Server — Install and configure directory synchronization with Microsoft Entra Connect",
    "case": "contoso-hybrid",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "troubleshooting"
    ]
  },
  {
    "id": 273,
    "domain": "identity",
    "topic": "Contoso seamless SSO resilience",
    "stem": "Contoso plans to enable seamless single sign-on for domain-joined devices. Which two actions support reliable operation? Select two.",
    "options": [
      {
        "letter": "A",
        "text": "Confirm the AZUREADSSOACC computer account exists and is enabled, and document the Kerberos decryption key rollover procedure"
      },
      {
        "letter": "B",
        "text": "Add the Microsoft Entra URLs to the authentication allowlist for non-Microsoft browsers"
      },
      {
        "letter": "C",
        "text": "Disable password hash synchronization"
      },
      {
        "letter": "D",
        "text": "Move the AZUREADSSOACC account into the staging organizational unit that is filtered out of sync"
      }
    ],
    "answers": [
      "A",
      "B"
    ],
    "explanation": "Seamless SSO depends on the AZUREADSSOACC computer account and its Kerberos decryption key, so the account must exist, stay enabled, and have a documented rollover that updates both AD DS and Entra ID. Non-Microsoft browsers need the tenant URLs allowlisted to present the ticket. Disabling PHS changes the authentication model, and filtering the account out of scope breaks the SSO trust.\n\nExam tip: Seamless SSO lives in one computer account and one key; protect both.\n\n##ENDCASE",
    "source": "Implement hybrid identity with Windows Server — Implement Seamless Single Sign-On",
    "case": "contoso-hybrid",
    "level": "hard",
    "style": "multi",
    "tags": [
      "hybrid",
      "security"
    ]
  },
  {
    "id": 274,
    "domain": "workloads",
    "topic": "Fabrikam migration assessment approach",
    "stem": "Fabrikam must inventory all 900 servers, including file server capacity and utilisation, before deciding which ones move to Azure. Which service should the team use first?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Migrate with discovery and assessment"
      },
      {
        "letter": "B",
        "text": "Azure Arc only"
      },
      {
        "letter": "C",
        "text": "Windows Admin Center on each server"
      },
      {
        "letter": "D",
        "text": "Azure Site Recovery"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Azure Migrate discovers servers, collects configuration and performance data, and produces assessments that include compute, storage, and readiness for Azure. That data drives the decision about which servers move. Arc manages servers after they are projected into Azure, WAC is per-server management, and Site Recovery is for replication rather than assessment.\n\nExam tip: Assess before you migrate; Azure Migrate produces the sizing and readiness data.",
    "source": "Migrate on-premises workloads to Azure — Assess on-premises workloads with Azure Migrate",
    "case": "fabrikam-datacentre",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "hybrid",
      "storage"
    ]
  },
  {
    "id": 275,
    "domain": "workloads",
    "topic": "Fabrikam agentless VMware discovery",
    "stem": "Fabrikam wants to discover VMware virtual machines without installing software in every guest. What should the team deploy?",
    "options": [
      {
        "letter": "A",
        "text": "A second vCenter Server"
      },
      {
        "letter": "B",
        "text": "The Azure Migrate appliance connected to vCenter"
      },
      {
        "letter": "C",
        "text": "The mobility service on every virtual machine"
      },
      {
        "letter": "D",
        "text": "The Connected Machine agent on every virtual machine"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "The Azure Migrate appliance connects to vCenter and ESXi hosts, discovers virtual machines and their configuration, and sends metadata to Azure Migrate for assessment without guest agents. The mobility service is used for agent-based replication, the Arc agent is for post-migration management, and another vCenter does not perform discovery for Azure.\n\nExam tip: Agentless VMware discovery is the appliance plus vCenter credentials.",
    "source": "Migrate on-premises workloads to Azure — Assess on-premises workloads with Azure Migrate",
    "case": "fabrikam-datacentre",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 276,
    "domain": "workloads",
    "topic": "Fabrikam Arc for retained servers",
    "stem": "The 400 servers that stay in the remaining datacentre must be inventoried, patched, and monitored from Azure, and their file shares must be cached in Azure Files. Which service should the team use to inventory, patch, and monitor the retained servers?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Site Recovery for every server"
      },
      {
        "letter": "B",
        "text": "A second on-premises management cluster"
      },
      {
        "letter": "C",
        "text": "Azure Arc-enabled servers"
      },
      {
        "letter": "D",
        "text": "Azure File Sync"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Arc projects the retained servers into Azure so they can be governed, patched, and monitored without migration. Azure File Sync addresses the file share requirement but does not provide inventory, policy, or update management. Site Recovery is for disaster recovery replication, and a second management cluster does not deliver the Azure control plane.\n\nExam tip: Retained servers equal Arc; retained file data equals Azure File Sync.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Connect Windows Server machines to Azure through Azure Arc",
    "case": "fabrikam-datacentre",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "hybrid",
      "storage"
    ]
  },
  {
    "id": 277,
    "domain": "workloads",
    "topic": "Fabrikam file server retirement",
    "stem": "Twelve aging file servers must be consolidated onto new Windows Server 2025 servers with shares, permissions, and identities preserved. Which tool should the team use?",
    "options": [
      {
        "letter": "A",
        "text": "Storage Replica"
      },
      {
        "letter": "B",
        "text": "Storage Migration Service"
      },
      {
        "letter": "C",
        "text": "Azure File Sync"
      },
      {
        "letter": "D",
        "text": "DFS Replication"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "Storage Migration Service inventories the source servers, transfers data, recreates shares and permissions, and performs a cutover that transfers the server identity so clients keep working. Azure File Sync is a cloud caching service, DFS Replication copies data between servers without migrating shares and identity, and Storage Replica replicates volumes.\n\nExam tip: File server consolidation with identity cutover is a Storage Migration Service job.",
    "source": "Migrate on-premises workloads to Azure — Migrate file servers with Storage Migration Service",
    "case": "fabrikam-datacentre",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 278,
    "domain": "workloads",
    "topic": "Fabrikam migration landing zone design",
    "stem": "The 500 migrated servers need a target network and storage design before replication begins. Which design element is required?",
    "options": [
      {
        "letter": "A",
        "text": "A target virtual network and subnet plan, plus a cache storage account for replication"
      },
      {
        "letter": "B",
        "text": "A second on-premises datacentre"
      },
      {
        "letter": "C",
        "text": "A single flat virtual network for all workloads"
      },
      {
        "letter": "D",
        "text": "An Azure Files share mounted by every server as the system volume"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Migration requires a planned target network with subnets that match the application tiers, and Site Recovery or Azure Migrate replication uses a cache storage account. A second datacentre contradicts the consolidation, a flat network removes segmentation, and a cloud file share cannot serve as the operating system volume.\n\nExam tip: Plan the landing zone network and cache storage before enabling replication.",
    "source": "Migrate on-premises workloads to Azure — Introduction to Azure Migrate",
    "case": "fabrikam-datacentre",
    "level": "medium",
    "style": "architecture",
    "tags": [
      "storage"
    ]
  },
  {
    "id": 279,
    "domain": "workloads",
    "topic": "Fabrikam ESU for 2012 R2",
    "stem": "The 350 Windows Server 2012 R2 servers need security updates after end of support. Some will move to Azure and some will stay on-premises. Which approach covers both groups?",
    "options": [
      {
        "letter": "A",
        "text": "A Windows Server 2022 licence applied to the 2012 R2 servers"
      },
      {
        "letter": "B",
        "text": "Windows Server Update Services with a custom product category"
      },
      {
        "letter": "C",
        "text": "Microsoft Defender for Identity"
      },
      {
        "letter": "D",
        "text": "Azure Arc-enabled servers with Extended Security Updates for the on-premises servers, and ESU through Azure for the migrated VMs"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Extended Security Updates are delivered through Azure Arc for on-premises and multicloud servers and are included for Azure VMs, so one programme can cover both groups. A newer licence does not make the old operating system supported, WSUS cannot publish updates Microsoft no longer releases for free, and Defender for Identity is a detection product.\n\nExam tip: ESU follows the server into Azure or through Arc; it is not a licence upgrade.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Deliver Extended Security Updates for Windows Server",
    "case": "fabrikam-datacentre",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "hybrid"
    ]
  },
  {
    "id": 280,
    "domain": "workloads",
    "topic": "Fabrikam Arc onboarding through proxy",
    "stem": "Arc onboarding fails for servers in a segmented network that use an explicit proxy. The proxy team confirms the Arc endpoints are allowed. What should the administrator check next?",
    "options": [
      {
        "letter": "A",
        "text": "That the servers have more than one network adapter"
      },
      {
        "letter": "B",
        "text": "That the proxy configuration is set for the Connected Machine agent and that TLS inspection is not breaking the agent certificate"
      },
      {
        "letter": "C",
        "text": "That the servers are domain controllers"
      },
      {
        "letter": "D",
        "text": "That SMB 1.0 is enabled"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "The Connected Machine agent needs to be told about the proxy, either through environment variables or agent configuration, and TLS inspection can break the certificate chain the agent uses to authenticate. Verifying both narrows the failure quickly, and azcmagent check reports which step fails. Domain controller status, SMB 1.0, and adapter count are unrelated.\n\nExam tip: Proxy plus TLS inspection is the classic Arc onboarding blocker in segmented networks.",
    "source": "Connect on-premises servers to Azure using Azure Arc — Troubleshoot Azure Arc-enabled servers",
    "case": "fabrikam-datacentre",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "hybrid",
      "troubleshooting"
    ]
  },
  {
    "id": 281,
    "domain": "workloads",
    "topic": "Fabrikam patch compliance for both groups",
    "stem": "Fabrikam needs one patching schedule and one compliance report covering Azure VMs and the retained Arc-enabled servers, including clustered file servers that must patch in sequence. What should the team configure?",
    "options": [
      {
        "letter": "A",
        "text": "Azure Update Manager maintenance configurations for both groups, with cluster-aware sequencing for the file server clusters"
      },
      {
        "letter": "B",
        "text": "WSUS on each site with separate reports"
      },
      {
        "letter": "C",
        "text": "A Group Policy update schedule only"
      },
      {
        "letter": "D",
        "text": "Manual patching during maintenance windows"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Azure Update Manager assesses and patches Azure VMs and Arc-enabled servers with maintenance configurations and compliance reporting in Azure. For clusters, the nodes must be patched in a controlled sequence so workloads move rather than fail, using cluster-aware updating or ordered maintenance. Site WSUS, Group Policy alone, and manual patching do not provide a single Azure compliance view.\n\nExam tip: One compliance plane plus ordered cluster patching is the design goal.\n\n##ENDCASE",
    "source": "Manage Azure updates — Manage updates for Azure Arc-enabled servers",
    "case": "fabrikam-datacentre",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "storage",
      "troubleshooting"
    ]
  },
  {
    "id": 282,
    "domain": "security",
    "topic": "Tailwind LAPS deployment",
    "stem": "Tailwind must replace the shared local administrator password spreadsheet with unique, rotating passwords per server that are audited when retrieved. Which solution should the team deploy?",
    "options": [
      {
        "letter": "A",
        "text": "BitLocker recovery passwords for each server"
      },
      {
        "letter": "B",
        "text": "A single domain administrator account for all servers"
      },
      {
        "letter": "C",
        "text": "Windows LAPS backed by Active Directory Domain Services"
      },
      {
        "letter": "D",
        "text": "A new shared password stored in a secured file share"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "Windows LAPS manages a unique local administrator password per device, rotates it on a policy schedule, stores it in AD DS for domain-joined servers, and audits retrieval. A shared password or a single domain account removes per-server uniqueness and accountability, and BitLocker recovery passwords unlock volumes rather than accounts.\n\nExam tip: Domain-joined servers store Windows LAPS passwords in AD DS with audited retrieval.",
    "source": "Hardening Windows Server — Describe Local Password Administrator Solution",
    "case": "tailwind-financial",
    "level": "easy",
    "style": "scenario",
    "tags": [
      "security"
    ]
  },
  {
    "id": 283,
    "domain": "security",
    "topic": "Tailwind privileged account restriction",
    "stem": "Tailwind must restrict 15 tier 0 accounts to a defined set of domain controllers and deny NTLM for those accounts only, without affecting other administrators. Which feature should the team use?",
    "options": [
      {
        "letter": "A",
        "text": "A Group Policy restricted groups setting"
      },
      {
        "letter": "B",
        "text": "An authentication policy silo"
      },
      {
        "letter": "C",
        "text": "The Protected Users group"
      },
      {
        "letter": "D",
        "text": "A fine-grained password policy"
      }
    ],
    "answers": [
      "B"
    ],
    "explanation": "An authentication policy silo binds accounts and hosts to a policy that can restrict which domain controllers accept the account and deny NTLM, scoped to the silo members. Protected Users applies its full restrictions to every member globally, fine-grained password policies only change password settings, and restricted groups control membership.\n\nExam tip: Scoped restriction equals a silo; global strictness equals Protected Users.",
    "source": "Manage security in Active Directory — Protect User Accounts with the Protected Users group",
    "case": "tailwind-financial",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 284,
    "domain": "security",
    "topic": "Tailwind NTLM removal plan",
    "stem": "Two applications still require NTLM, and the security team wants to remove NTLM everywhere else. What should the team do first?",
    "options": [
      {
        "letter": "A",
        "text": "Set the domain to refuse NTLM immediately"
      },
      {
        "letter": "B",
        "text": "Disable SMB 1.0 on every server"
      },
      {
        "letter": "C",
        "text": "Raise the LAN Manager authentication level to Send NTLMv2 only"
      },
      {
        "letter": "D",
        "text": "Enable NTLM auditing and build an inventory of remaining consumers before blocking"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "NTLM auditing records which accounts, applications, and devices still authenticate with NTLM, producing the inventory needed to plan exceptions and remediation. Blocking immediately causes outages in the two known applications and any unknown consumers. Disabling SMB 1.0 is a separate protocol change, and raising the LAN Manager level strengthens NTLM without removing it.\n\nExam tip: Audit, inventory, exempt the two applications, then block NTLM in stages.",
    "source": "Manage security in Active Directory — Block Windows NTLM authentication",
    "case": "tailwind-financial",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security"
    ]
  },
  {
    "id": 285,
    "domain": "security",
    "topic": "Tailwind SMB hardening for file servers",
    "stem": "Tailwind must protect regulated file share traffic from eavesdropping, and the legacy appliances that need SMB 1.0 will be replaced within a year. Which control should the team enable on the new file servers?",
    "options": [
      {
        "letter": "A",
        "text": "SMB 1.0 for backward compatibility on the new servers"
      },
      {
        "letter": "B",
        "text": "Guest access for the finance share"
      },
      {
        "letter": "C",
        "text": "SMB signing"
      },
      {
        "letter": "D",
        "text": "SMB encryption for shares that hold regulated data"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "SMB encryption protects the payload in transit so an eavesdropper cannot read the contents of regulated shares, and it is a native SMB 3.x capability that can be scoped per share. SMB signing provides integrity rather than confidentiality, enabling SMB 1.0 would reintroduce the protocol being retired, and guest access removes individual accountability.\n\nExam tip: Encryption answers eavesdropping; signing answers tampering.",
    "source": "Hardening Windows Server — Secure SMB traffic",
    "case": "tailwind-financial",
    "level": "medium",
    "style": "scenario",
    "tags": [
      "security",
      "storage"
    ]
  },
  {
    "id": 286,
    "domain": "security",
    "topic": "Tailwind tier 0 isolation architecture",
    "stem": "The audit requires that a compromise of a daily-use laptop cannot expose tier 0 credentials. Which architecture change best meets the requirement?",
    "options": [
      {
        "letter": "A",
        "text": "Credential Guard on every daily-use laptop"
      },
      {
        "letter": "B",
        "text": "A read-only domain controller in each branch office"
      },
      {
        "letter": "C",
        "text": "A separate administrative forest with a one-way trust and dedicated privileged access workstations"
      },
      {
        "letter": "D",
        "text": "An organizational unit for administrators in the production forest"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A separate administrative forest creates a real security boundary, and PAWs keep tier 0 sessions off endpoints that run email and browsing. An OU in the same forest is not a boundary, Credential Guard protects secrets on a device but does not stop a compromised laptop from being used to administer a domain controller, and read-only domain controllers improve branch authentication rather than tier 0 isolation.\n\nExam tip: Forest plus PAW is the strongest tier 0 control set; an OU is not a boundary.",
    "source": "Manage advanced features of AD DS — Implement ESAE forests",
    "case": "tailwind-financial",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  },
  {
    "id": 287,
    "domain": "security",
    "topic": "Tailwind Kerberoasting remediation",
    "stem": "The penetration test cracked two service account passwords obtained through Kerberoasting. Which change most directly removes the practical attack?",
    "options": [
      {
        "letter": "A",
        "text": "Add the service accounts to Protected Users"
      },
      {
        "letter": "B",
        "text": "Increase the domain minimum password length to 14 characters"
      },
      {
        "letter": "C",
        "text": "Enable NTLM authentication on the domain controllers"
      },
      {
        "letter": "D",
        "text": "Move the services to group managed service accounts"
      }
    ],
    "answers": [
      "D"
    ],
    "explanation": "Kerberoasting requests service tickets and cracks them offline, so long machine-managed passwords remove the practical attack. A gMSA rotates a 240-character password automatically and supports modern encryption. Protected Users blocks NTLM but does not stop service ticket requests, a 14-character minimum is far weaker than a managed secret, and enabling NTLM adds a weak protocol.\n\nExam tip: gMSA plus AES plus 4769 monitoring is the Kerberoasting answer set.",
    "source": "Understand Windows Server service accounts — Service account best practices",
    "case": "tailwind-financial",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "security",
      "ad-ds",
      "troubleshooting"
    ]
  },
  {
    "id": 288,
    "domain": "security",
    "topic": "Tailwind application control rollout",
    "stem": "Tailwind must allow only approved applications on regulated servers. A pilot deployment of a Windows Defender Application Control policy in audit mode shows several legitimate line-of-business binaries that would be blocked. What should the team do?",
    "options": [
      {
        "letter": "A",
        "text": "Review the audit events, add publisher or hash rules for the approved binaries, then enforce the policy"
      },
      {
        "letter": "B",
        "text": "Enforce the policy immediately and accept the blocks"
      },
      {
        "letter": "C",
        "text": "Add a wildcard path rule for the entire Program Files folder"
      },
      {
        "letter": "D",
        "text": "Disable the policy and rely on antivirus"
      }
    ],
    "answers": [
      "A"
    ],
    "explanation": "Audit mode records what would be blocked, including the publisher and file information needed to build precise rules. Adding publisher or hash rules for the approved binaries and then enforcing gives a controlled allow list. Enforcing immediately causes outages, a wildcard folder rule defeats the purpose, and relying on antivirus does not restrict execution.\n\nExam tip: Audit, refine with publisher rules, then enforce; never widen to whole folders.",
    "source": "Manage Microsoft Defender for Endpoint — Explore Windows Defender Application Control and Device Guard",
    "case": "tailwind-financial",
    "level": "hard",
    "style": "troubleshooting",
    "tags": [
      "security",
      "troubleshooting"
    ]
  },
  {
    "id": 289,
    "domain": "security",
    "topic": "Tailwind golden ticket recovery",
    "stem": "An attacker obtained domain administrator credentials and may have created a golden ticket. Access has been removed. What must Tailwind do to invalidate existing golden tickets?",
    "options": [
      {
        "letter": "A",
        "text": "Disable the AD Recycle Bin"
      },
      {
        "letter": "B",
        "text": "Reboot every member server"
      },
      {
        "letter": "C",
        "text": "Reset the krbtgt password twice, allowing replication between resets"
      },
      {
        "letter": "D",
        "text": "Reset the krbtgt password once and restart the domain controllers"
      }
    ],
    "answers": [
      "C"
    ],
    "explanation": "A golden ticket is signed with the krbtgt key, so the key must change. AD DS keeps the previous krbtgt password for compatibility, so one reset leaves tickets signed with the old key valid. Two resets separated by replication remove both keys. Rebooting servers and changing the recycle bin do not invalidate the ticket-signing key.\n\nExam tip: Two krbtgt resets with replication between them; then hunt for persistence.",
    "source": "Troubleshoot Active Directory — Recover the AD DS database",
    "case": "tailwind-financial",
    "level": "hard",
    "style": "scenario",
    "tags": [
      "security",
      "ad-ds"
    ]
  }
];
