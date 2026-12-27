import type { PcaQuestion } from '../../types/game';

export const STAGE_2_QUESTIONS: PcaQuestion[] = [
  {
    id: 's2-q1',
    stageId: 2,
    scenario:
      'Fifteen product teams deploy workloads in their own projects but need low-latency communication over private RFC 1918 IP addresses. The central Networking and Security team must retain exclusive control over subnets, routes, and firewall rules. Which network design should you choose?',
    options: [
      'Configure Shared VPC with a host project managed by Networking/Security, attach all 15 service projects, and grant roles/compute.networkUser only on the required subnets.',
      'Set up full-mesh VPC Network Peering across all 15 projects to enable automatic transitive routing to on-premises.',
      'Assign every microservice a public external IP with firewall rules open to 0.0.0.0/0, relying on an application-layer password for security.',
      'Consolidate all 15 projects into a single monolithic project to share the default network without IAM segmentation.',
    ],
    correctIndex: 0,
    explanation:
      'Shared VPC centralizes subnet, route, and firewall governance in a host project while preserving resource and billing isolation per service project. VPC Network Peering is non-transitive and does not provide centralized administrative control at this scale.',
    xpReward: 125,
    difficulty: 'Architect',
  },
  {
    id: 's2-q2',
    stageId: 2,
    scenario:
      'A bank needs to connect its on-premises data center to Google Cloud with 20 Gbps of dedicated bandwidth, predictable low latency, a 99.99% SLA, and encryption in transit for regulated traffic that cannot rely on the public internet. Which solution should you select?',
    options: [
      'A single Classic Cloud VPN tunnel over the public internet using a shared external IP address.',
      'Enable Cloud NAT with Private Google Access to link physical on-premises servers directly to Compute Engine.',
      'Provision two redundant Dedicated Interconnect connections in separate edge availability domains with Cloud Router (dynamic BGP), and enable MACsec or HA VPN over Interconnect for encryption.',
      'Expose a bastion host with SSH open to the entire ISP IP range and transfer data continuously via scp.',
    ],
    correctIndex: 2,
    explanation:
      'Dedicated Interconnect provides high-capacity private connectivity (in 10 Gbps or 100 Gbps increments) off the public internet, and deploying redundant connections across distinct edge availability domains achieves the 99.99% SLA. Adding MACsec or HA VPN over Interconnect satisfies encryption-in-transit regulatory requirements.',
    xpReward: 125,
    difficulty: 'Architect',
  },
  {
    id: 's2-q3',
    stageId: 2,
    scenario:
      'Your organization stores confidential financial data in BigQuery and Cloud Storage. Security needs to prevent data exfiltration to external or personal Google Cloud projects, even if a valid credential is compromised. Which control is most effective?',
    options: [
      'Place Cloud Armor in front of the Cloud Storage bucket to filter malicious SQL queries.',
      'Define a VPC Service Controls (VPC-SC) perimeter protecting BigQuery and Cloud Storage, combined with context-aware Access Levels and explicit ingress/egress rules.',
      'Keep roles/owner for data engineers but use randomized 32-character bucket names.',
      'Disable Private Google Access on all subnets to force traffic out through Cloud NAT to the public internet.',
    ],
    correctIndex: 1,
    explanation:
      'VPC Service Controls establishes a service perimeter around managed Google Cloud APIs such as BigQuery and Cloud Storage, mitigating data exfiltration even when valid credentials are stolen. Pairing it with Access Levels and explicit ingress/egress rules blocks unauthorized copies to projects outside the corporate perimeter.',
    xpReward: 140,
    difficulty: 'Architect',
  },
  {
    id: 's2-q4',
    stageId: 2,
    scenario:
      'You must expose a customer-facing API protected against DDoS and OWASP Top 10 attacks (SQLi/XSS), grant remote contractors Zero-Trust access to an internal admin web app without a VPN, and prevent any project from creating VMs with external IP addresses via policy. Which combination satisfies all requirements?',
    options: [
      'Assign public IPs with SSH/RDP access to contractors and bind allUsers to the internal web app.',
      'Configure local iptables rules inside every container and open all ports in the VPC firewall.',
      'Use only Cloud DNS private zones and manually rotate static service account JSON keys every 6 months.',
      'Place Identity-Aware Proxy (IAP) with Context-Aware Access in front of the internal app, enable Cloud Armor (WAF/DDoS) on the public API’s External Application Load Balancer, and enforce the constraints/compute.vmExternalIpAccess Organization Policy.',
    ],
    correctIndex: 3,
    explanation:
      'IAP enables identity- and context-based Zero-Trust access without requiring a VPN or public VM IPs. Cloud Armor protects the public API at the edge against DDoS and OWASP Top 10 threats, while the Organization Policy preventatively blocks external IP assignment on VMs.',
    xpReward: 150,
    difficulty: 'Boss',
  },
  {
    id: 's2-q5',
    stageId: 2,
    scenario:
      'Two separate companies operate independent Google Cloud Organizations. Company A needs unidirectional, private access to a single billing API hosted in Company B’s VPC without traversing the public internet, without merging IAM control, and despite both VPCs using overlapping 10.0.0.0/16 RFC 1918 CIDR blocks. Which networking pattern should you implement?',
    options: [
      'Configure VPC Network Peering between Company A and Company B so both networks exchange all subnet routes directly.',
      'Publish the billing API via a Private Service Connect (PSC) service attachment in Company B and connect to it through a PSC endpoint (forwarding rule) in Company A.',
      'Attach Company A’s project as a Shared VPC service project to Company B’s host project.',
      'Enable Cloud NAT in Company B’s VPC and route Company A’s API calls through Company B’s public NAT gateway IP.',
    ],
    correctIndex: 1,
    explanation:
      'Private Service Connect enables unidirectional, private service consumption across different Organizations even when consumer and producer VPCs have overlapping IP ranges. VPC Network Peering rejects overlapping CIDRs and exposes broader bidirectional subnet routing, while Shared VPC only operates inside a single Organization.',
    xpReward: 125,
    difficulty: 'Architect',
  },
  {
    id: 's2-q6',
    stageId: 2,
    scenario:
      'A fleet of private GKE worker nodes and Compute Engine VMs has no external IP addresses to reduce attack surface. Workloads must pull container images from Artifact Registry and access Cloud Storage privately, while also downloading OS security patches from approved third-party repositories on the public internet. Unsolicited inbound traffic from the internet must remain blocked. What should you configure?',
    options: [
      'Assign ephemeral external IP addresses to all VMs and nodes, paired with an ingress firewall rule denying 0.0.0.0/0.',
      'Configure VPC Service Controls with Private Service Connect disabled so traffic exits through an internal TCP load balancer.',
      'Attach a Cloud VPN tunnel pointing to a public DNS resolver to proxy third-party OS updates.',
      'Enable Private Google Access on the subnet for internal Google Cloud API traffic, and configure Cloud NAT on a Cloud Router for outbound-only internet egress.',
    ],
    correctIndex: 3,
    explanation:
      'Private Google Access lets instances without external IPs reach Google Cloud APIs (like Artifact Registry and Cloud Storage) over Google’s internal network. Cloud NAT provides managed, outbound-only SNAT for external patch repositories without assigning public IPs or allowing unsolicited inbound connections.',
    xpReward: 105,
    difficulty: 'Associate',
  },
  {
    id: 's2-q7',
    stageId: 2,
    scenario:
      'An enterprise connects its on-premises data center to a Google Cloud Shared VPC via HA VPN and Cloud Router. VMs in Google Cloud must resolve private corporate domains under corp.internal hosted on on-premises DNS servers, and on-premises hosts must resolve Google Cloud Private DNS zones under gcp.internal. Which Cloud DNS setup provides bidirectional hybrid resolution?',
    options: [
      'Create a Cloud DNS forwarding zone for corp.internal targeting the on-premises DNS server IPs via private routing, and configure a Cloud DNS inbound server policy on the Shared VPC so on-premises conditional forwarders can query gcp.internal.',
      'Create a Cloud DNS peering zone pointing directly to the on-premises DNS server IP addresses and disable private routing.',
      'Publish all RFC 1918 addresses for corp.internal and gcp.internal in Cloud DNS public managed zones restricted only by TTL values.',
      'Distribute static /etc/hosts files to every Compute Engine VM and on-premises server using cron scripts whenever new services deploy.',
    ],
    correctIndex: 0,
    explanation:
      'Cloud DNS forwarding zones route queries for on-premises domains over private connectivity (HA VPN or Interconnect) to corporate resolvers, whereas DNS peering only works between VPC networks. An inbound server policy exposes designated VPC internal IPs so on-premises DNS servers can forward gcp.internal queries into Google Cloud.',
    xpReward: 125,
    difficulty: 'Architect',
  },
  {
    id: 's2-q8',
    stageId: 2,
    scenario:
      'A regulated fintech deploys containerized payment services to production GKE clusters. Security requires that only images built by the corporate Cloud Build pipeline, scanned with zero critical vulnerabilities by Artifact Analysis, and cryptographically signed by both the Security and Release teams can run—even if an engineer holds roles/container.developer permissions. Which control enforces this at admission time?',
    options: [
      'Restrict Artifact Registry access using IAM conditions only and instruct developers via policy not to deploy images from Docker Hub.',
      'Deploy Cloud Armor WAF rules in front of the production GKE Ingress to inspect container image tags during HTTP requests.',
      'Enable Binary Authorization on the production GKE cluster with an admission policy requiring cryptographic attestations from both Security and Release attestors signed with Cloud KMS keys, integrated into Cloud Build and Artifact Analysis.',
      'Set Kubernetes imagePullPolicy to Always and require two peer approvals on pull requests before triggering kubectl apply.',
    ],
    correctIndex: 2,
    explanation:
      'Binary Authorization is a deploy-time admission controller for GKE that verifies cryptographic attestations before permitting a container image to run. Requiring dual attestations (Security and Release) backed by Cloud Build, Artifact Analysis, and Cloud KMS blocks unauthorized or vulnerable images even if a user can execute kubectl deployments.',
    xpReward: 130,
    difficulty: 'Architect',
  },
  {
    id: 's2-q9',
    stageId: 2,
    scenario:
      'A European healthcare provider must encrypt patient records in Cloud Storage, BigQuery, and Persistent Disks using keys that the company controls, automatically rotates every 90 days, and can immediately revoke to render data unreadable. Compliance permits Google-hosted FIPS 140-2 Level 3 hardware modules but mandates strict separation of duties between key admins and application engineers. Which design should you recommend?',
    options: [
      'Manage Customer-Managed Encryption Keys (CMEK) in Cloud KMS (backed by Cloud HSM) within a dedicated security project with 90-day rotation, grant Encrypter/Decrypter strictly to Google Cloud service agents, and restrict roles/cloudkms.admin to the Security team.',
      'Rely exclusively on Google-managed default encryption keys and document the 90-day rotation cycle in compliance audits.',
      'Store a shared AES-256 encryption key as a plaintext environment variable inside every Cloud Run and GKE deployment manifest.',
      'Create CMEK keys inside each application project and grant roles/cloudkms.admin alongside roles/editor to application developers so they can manage rotation.',
    ],
    correctIndex: 0,
    explanation:
      'Cloud KMS with Cloud HSM provides FIPS 140-2 Level 3 hardware-backed CMEK keys that organizations can rotate on schedule and revoke immediately. Isolating keys in a dedicated security project and granting admin rights only to Security enforces separation of duties while allowing service agents to perform transparent encryption and decryption.',
    xpReward: 130,
    difficulty: 'Architect',
  },
  {
    id: 's2-q10',
    stageId: 2,
    scenario:
      'An enterprise uses GitHub Actions for CI/CD and runs analytics jobs on AWS that both push artifacts to Artifact Registry and write metrics to BigQuery in Google Cloud. A security audit flagged long-lived downloaded service account JSON keys stored in both external platforms as a critical vulnerability. How should you eliminate these static keys cleanly?',
    options: [
      'Create a Cloud Scheduler function that rotates the service account JSON keys every 7 days and distributes updated files via email.',
      'Grant allAuthenticatedUsers write access to Artifact Registry and BigQuery so external runners no longer need service account keys.',
      'Route GitHub Actions and AWS traffic through Cloud NAT and authenticate requests solely by checking the static NAT egress IP address.',
      'Configure Workload Identity Federation pools with OIDC and AWS identity providers, bind scoped attribute conditions to least-privilege service accounts via roles/iam.workloadIdentityUser, remove all static keys, and enforce iam.disableServiceAccountKeyCreation.',
    ],
    correctIndex: 3,
    explanation:
      'Workload Identity Federation lets external identities (such as GitHub Actions OIDC tokens and AWS IAM roles) exchange short-lived federated tokens for scoped Google Cloud service account access with zero static credentials. Enforcing the iam.disableServiceAccountKeyCreation Organization Policy prevents future key proliferation.',
    xpReward: 125,
    difficulty: 'Architect',
  },
  {
    id: 's2-q11',
    stageId: 2,
    scenario:
      'A global consulting firm wants to retire its legacy corporate VPN for 5,000 remote engineers who need access to internal web dashboards on GKE and SSH/RDP access to private-IP administration VMs. Access decisions must verify SSO identity, device encryption and OS patch status, and geolocation per request—without granting broad RFC 1918 network reachability. Which solution should you implement?',
    options: [
      'Replace the legacy VPN appliance with a larger Classic Cloud VPN pool that routes all corporate laptops directly into the Shared VPC subnets.',
      'Expose internal web apps and SSH/RDP ports on public IPs protected only by Cloud Firewall geo-blocking and rotating static passwords.',
      'Deploy Identity-Aware Proxy (IAP) for HTTPS web apps and TCP forwarding for SSH/RDP, paired with Context-Aware Access levels in Access Context Manager using Endpoint Verification device signals, while keeping backend VMs free of public IPs.',
      'Configure Cloud CDN with short-lived signed URLs to protect both interactive GKE admin dashboards and terminal SSH/RDP sessions.',
    ],
    correctIndex: 2,
    explanation:
      'IAP implements Google’s BeyondCorp Zero-Trust model by authenticating and authorizing every HTTPS or SSH/RDP session individually instead of granting blanket VPN network access. Integrating Access Context Manager with Endpoint Verification enforces identity, device posture, and geolocation requirements continuously.',
    xpReward: 140,
    difficulty: 'Boss',
  },
  {
    id: 's2-q12',
    stageId: 2,
    scenario:
      'A SaaS analytics vendor serves multi-tenant customers through a public API, offers private ingestion to enterprise tenants with overlapping IP ranges, and stores sensitive warehouse data in BigQuery. Security mandates Layer 7 DDoS and OWASP Top 10 protection on the public API, exfiltration protection on BigQuery even with stolen credentials, and a safe rollout that avoids breaking active ETL pipelines. Which architecture integrates every requirement?',
    options: [
      'Place Cloud Armor directly in front of BigQuery, connect enterprise tenants via full-mesh VPC Network Peering, and delete all firewall logging to reduce latency.',
      'Front the public API with an External Application Load Balancer and Cloud Armor (WAF and Adaptive Protection), expose private ingestion via Private Service Connect, and deploy a VPC Service Controls perimeter around BigQuery starting in dry-run mode to validate access rules before enforcement.',
      'Enable VPC Service Controls in enforced mode immediately across production without dry-run testing, disable Private Google Access, and expose BigQuery through a bastion VM.',
      'Issue each enterprise tenant a shared service account JSON key inside a single project, protect ingestion with static iptables rules, and rely solely on IAM Viewer roles to prevent exfiltration.',
    ],
    correctIndex: 1,
    explanation:
      'This defense-in-depth design matches each layer to the right control: Cloud Armor defends the public API at the edge, Private Service Connect handles private ingestion safely despite overlapping tenant IPs, and VPC Service Controls prevents API-level exfiltration from BigQuery. Starting VPC-SC in dry-run mode lets teams audit legitimate ETL traffic and tune ingress/egress rules before blocking production workloads.',
    xpReward: 140,
    difficulty: 'Boss',
  },
];
