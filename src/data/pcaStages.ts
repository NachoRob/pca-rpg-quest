import type { StageConfig } from '../types/game';

export const PCA_STAGES: StageConfig[] = [
  {
    id: 1,
    key: 'architecture',
    name: 'Architecture Citadel',
    subtitle: 'Design, Migration & Case Studies',
    guardianName: 'Arch. Aria',
    guardianTitle: 'Keeper of Blueprints',
    themeColor: '#38BDF8',
    passThreshold: 3,
    badgeName: 'Blueprint Seal',
    badgeIcon: '🏛️',
    questions: [
      {
        id: 's1-q1',
        stageId: 1,
        caseStudy: 'Mountkirk Games',
        scenario:
          'Mountkirk Games is launching a global multiplayer mobile game with unpredictable spikes reaching millions of concurrent players. They require global strong consistency for in-app purchases and game state, low-latency leaderboards, and a decoupled pipeline for real-time telemetry analytics. Which architecture best meets these requirements?',
        options: [
          'Cloud SQL for PostgreSQL with global read replicas and Cloud Bigtable for relational transactions.',
          'Cloud Spanner for globally strongly consistent transactional game state, paired with Pub/Sub and Dataflow streaming into BigQuery for telemetry analytics.',
          'Compute Engine in a single region storing transactions in Cloud Storage and reading CSV files from Looker Studio.',
          'Memorystore for Redis as the sole global persistent database and Cloud Functions executing analytical SQL queries.',
        ],
        correctIndex: 1,
        explanation:
          'Cloud Spanner delivers global horizontal scaling, ACID transactions, and external strong consistency for critical game state and purchases. Decoupling telemetry with Pub/Sub and Dataflow into BigQuery enables real-time analytics without impacting the transactional workload.',
        xpReward: 100,
        difficulty: 'Associate',
      },
      {
        id: 's1-q2',
        stageId: 1,
        caseStudy: 'TerramEarth',
        scenario:
          'TerramEarth operates 20 million connected vehicles: a subset streams continuous telemetry over cellular networks for real-time predictive maintenance, while the majority uploads batch files whenever connectivity is restored. They must also retain historical data for several years at the lowest possible cost. What is the recommended design?',
        options: [
          'Write both streams to Cloud SQL and run a nightly cron job on Compute Engine to trigger alerts.',
          'Have all 20 million vehicles write directly to Cloud Spanner over JDBC and retain all historical data on SSD disks.',
          'Use Pub/Sub and Dataflow to process streaming telemetry into BigQuery, ingest offline batches into Cloud Storage with lifecycle policies (Nearline/Coldline/Archive), and load them into BigQuery via Dataflow.',
          'Send streaming telemetry to Cloud Monitoring logs and copy offline batch files to Filestore for manual analysis.',
        ],
        correctIndex: 2,
        explanation:
          'Separating streaming ingestion (Pub/Sub + Dataflow) from batch ingestion (Cloud Storage) naturally accommodates both of TerramEarth’s connectivity patterns. Cloud Storage lifecycle policies optimize long-term archival costs while BigQuery centralizes analytics and predictive maintenance.',
        xpReward: 120,
        difficulty: 'Architect',
      },
      {
        id: 's1-q3',
        stageId: 1,
        scenario:
          'An insurance company must exit its colocation data center within 4 months due to an expiring lease. Its mission-critical application runs on legacy virtual machines, and leadership wants to minimize risk and downtime before attempting any refactoring. Which migration strategy should you recommend?',
        options: [
          'Perform a lift-and-shift first using Migrate to Virtual Machines (or Google Cloud VMware Engine if running on VMware) to meet the deadline, then modernize in phases toward Cloud Run/GKE and managed services.',
          'Completely rewrite the monolith as microservices on GKE Autopilot and Cloud Spanner before moving any workload out of the data center.',
          'Ship physical disk images via courier, serve them behind Cloud CDN, and immediately replace the backend with Cloud Functions.',
          'Deploy Cloud Armor at the edge and renew the data center lease for 2 years until a full rewrite is finished.',
        ],
        correctIndex: 0,
        explanation:
          'Under a strict 4-month deadline with low risk tolerance, a lift-and-shift (rehost) migration is the fastest and safest path out of the data center. Once workloads are stabilized on Google Cloud, phased modernization avoids the risks of a big-bang rewrite.',
        xpReward: 100,
        difficulty: 'Associate',
      },
      {
        id: 's1-q4',
        stageId: 1,
        scenario:
          'A conglomerate with three regulated business units (banking, insurance, and retail) needs to isolate dev, staging, and prod environments, delegate permissions per team, and enforce distinct Organization Policies per unit’s regulations while maintaining centralized billing. How should you structure the resource hierarchy?',
        options: [
          'Use a single shared project and separate banking, insurance, and retail solely with labels and naming prefixes.',
          'Create a separate Google Cloud Organization for each developer and connect them all in a full-mesh VPC Network Peering topology.',
          'Place dev, staging, and prod inside the same project per business unit to minimize the total number of projects.',
          'Use a single Organization → Folders per business unit (with sub-folders for prod/non-prod environments) → Projects per workload, applying IAM and Organization Policies at the appropriate folder levels.',
        ],
        correctIndex: 3,
        explanation:
          'An Organization → Folders → Projects hierarchy mirrors real security, compliance, and operational boundaries in Google Cloud. Folders let you inherit IAM bindings and Organization Policies by regulatory unit and environment while keeping billing centralized.',
        xpReward: 120,
        difficulty: 'Architect',
      },
    ],
  },
  {
    id: 2,
    key: 'networking',
    name: 'VPC Fortress',
    subtitle: 'Hybrid Networking, Security & IAM',
    guardianName: 'Sentinel Kael',
    guardianTitle: 'Lord of Zero-Trust',
    themeColor: '#00E5A0',
    passThreshold: 3,
    badgeName: 'Zero-Trust Shield',
    badgeIcon: '🛡️',
    questions: [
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
    ],
  },
  {
    id: 3,
    key: 'compute-data',
    name: 'Compute & Data Sanctum',
    subtitle: 'GKE, Serverless & Storage',
    guardianName: 'Oracle Vega',
    guardianTitle: 'Alchemist of Pipelines',
    themeColor: '#FFD166',
    passThreshold: 3,
    badgeName: 'Spanner Key',
    badgeIcon: '⚡',
    questions: [
      {
        id: 's3-q1',
        stageId: 3,
        scenario:
          'A small team with no Kubernetes operations experience needs to deploy a stateless containerized REST API that sees sudden daytime traffic spikes and drops to zero overnight. They want minimal operational overhead and pay-per-use billing. Which compute service should they use?',
        options: [
          'Cloud Run, because it runs stateless containers with managed HTTPS, rapid autoscaling, and scale-to-zero without managing clusters.',
          'GKE Standard with a fixed node pool of 12 n2-standard-8 nodes running 24/7.',
          'Compute Engine with a non-autoscaling Managed Instance Group and a dedicated bastion VM.',
          'Cloud Bigtable in development mode exposing the HTTP container through a reverse proxy.',
        ],
        correctIndex: 0,
        explanation:
          'Cloud Run is purpose-built for stateless HTTP container APIs when teams want zero cluster management and cost efficiency. It automatically scales out to absorb traffic spikes and scales to zero when idle.',
        xpReward: 110,
        difficulty: 'Associate',
      },
      {
        id: 's3-q2',
        stageId: 3,
        scenario:
          'An industrial IoT platform ingests 500,000 time-series writes per second (keyed by sensor_id and timestamp), requiring single-digit millisecond reads and writes and horizontal scaling to petabyte scale without multi-row SQL transactions. Which database should you choose?',
        options: [
          'Cloud SQL for MySQL with a 64 TB SSD disk and JOIN queries across the telemetry table.',
          'Firestore in Datastore mode executing global ACID transactions on every sensor heartbeat.',
          'Cloud Bigtable, with a well-distributed row key design to avoid hotspots and sustain high-throughput, low-latency time-series workloads.',
          'BigQuery issuing individual single-row INSERT statements for every sensor reading.',
        ],
        correctIndex: 2,
        explanation:
          'Cloud Bigtable is a NoSQL wide-column database engineered for massive IoT and time-series ingestion with single-digit millisecond latency. Designing a well-distributed row key prevents hotspots and enables linear horizontal scaling by adding nodes.',
        xpReward: 130,
        difficulty: 'Architect',
      },
      {
        id: 's3-q3',
        stageId: 3,
        scenario:
          'A global digital bank processes account transfers across three continents and requires standard SQL, ACID transactions with global external consistency, and a 99.999% availability SLA with zero data loss. Which option meets these requirements?',
        options: [
          'Cloud Bigtable with eventual cross-region replication, validating account balances strictly in the frontend tier.',
          'Cloud Spanner in a multi-region configuration, delivering relational SQL, global external consistency (TrueTime), and a 99.999% SLA.',
          'Cloud Storage with Object Versioning enabled, storing one JSON file per account.',
          'Memorystore for Redis without disk persistence in a single availability zone.',
        ],
        correctIndex: 1,
        explanation:
          'Cloud Spanner combines relational SQL semantics and ACID transactions with horizontal scalability and global external consistency powered by TrueTime. Its multi-region topology delivers the exact 99.999% availability SLA demanded by mission-critical banking workloads.',
        xpReward: 135,
        difficulty: 'Architect',
      },
      {
        id: 's3-q4',
        stageId: 3,
        scenario:
          'You need to build a streaming pipeline that ingests clickstream events from thousands of clients, handles duplicates and late-arriving data, computes 5-minute windowed aggregations, and writes results to a serverless data warehouse for SQL BI queries. Which service pipeline is best?',
        options: [
          'Store clickstream files in Filestore and run a daily bash script to import them into Cloud SQL.',
          'Email clickstream exports to Cloud Storage and run weekly Data Transfer Service jobs into Cloud Spanner.',
          'Upload logs via SFTP from each client to a Compute Engine VM and filter them with grep.',
          'Ingest events with Pub/Sub, process them in Dataflow (Apache Beam) using watermarks, event-time windowing, and deduplication, and sink aggregations into BigQuery.',
        ],
        correctIndex: 3,
        explanation:
          'Pub/Sub absorbs high-volume event streams reliably, while Dataflow (Apache Beam) excels at event-time windowing, late-arriving data handling, and deduplication. BigQuery completes the architecture as a serverless data warehouse optimized for SQL BI.',
        xpReward: 135,
        difficulty: 'Architect',
      },
    ],
  },
  {
    id: 4,
    key: 'reliability',
    name: 'SRE Outpost',
    subtitle: 'Reliability, DR, Observability & FinOps',
    guardianName: 'Captain Sol',
    guardianTitle: 'Guardian of Five Nines',
    themeColor: '#FB923C',
    passThreshold: 3,
    badgeName: 'Five-Nines Emblem',
    badgeIcon: '🔥',
    questions: [
      {
        id: 's4-q1',
        stageId: 4,
        scenario:
          'Your payments service experienced an outage that exhausted 100% of its monthly error budget for its 99.9% availability SLO. Following Google Cloud SRE practices, what action should the team take for the remainder of the period?',
        options: [
          'Immediately lower the SLO to 90% without consulting business stakeholders to create an artificially positive error budget.',
          'Temporarily freeze new feature launches (allowing only critical security and reliability fixes), conduct a blameless postmortem, and dedicate sprints to resilience and automated testing.',
          'Mute Cloud Monitoring alerts until next month to reduce on-call alert fatigue.',
          'Double CPU quotas across all regions even though the outage was caused by a bug in the latest deployment.',
        ],
        correctIndex: 1,
        explanation:
          'An error budget translates an SLO into an objective policy balancing release velocity and reliability. Once exhausted, teams halt non-critical feature rollouts and invest engineering capacity into reliability improvements and blameless postmortems.',
        xpReward: 130,
        difficulty: 'Architect',
      },
      {
        id: 's4-q2',
        stageId: 4,
        scenario:
          'A global e-commerce platform requires an RTO of less than 1 minute and an RPO near 0 in the event of a complete Google Cloud regional outage. Leadership prioritizes immediate service continuity over minimum cost. Which disaster recovery strategy should you design?',
        options: [
          'A multi-region Active-Active architecture with a Global External Application Load Balancer, backends across multiple regions, and a synchronously replicated multi-region database (such as Cloud Spanner).',
          'Cold backup using daily snapshots stored in Cloud Storage Archive and manual VM recreation via Terraform.',
          'A single-zone Compute Engine cluster with zonal persistent disks and an automated restart script.',
          'A Pilot Light strategy without continuous replication, restoring a weekly Cloud SQL backup after confirming a disaster.',
        ],
        correctIndex: 0,
        explanation:
          'Only a multi-region Active-Active design with global load balancing and synchronous data replication can deliver RTO < 1 minute and RPO ≈ 0 during a total regional failure. The Global External Application Load Balancer automatically routes traffic away from the impacted region.',
        xpReward: 140,
        difficulty: 'Architect',
      },
      {
        id: 's4-q3',
        stageId: 4,
        scenario:
          'In a microservices architecture spanning GKE and Cloud Run, the p99 latency of the /checkout endpoint jumped from 300 ms to 2.8 s with zero HTTP 5xx errors. The team cannot identify which service or downstream dependency is causing the delay. Which observability approach solves this?',
        options: [
          'Add more Cloud DNS records and manually restart all pods every hour.',
          'Restrict Cloud Logging to CRITICAL severity and inspect the billing export at month-end.',
          'Instrument services with OpenTelemetry exporting to Cloud Trace to inspect distributed request spans, paired with p99 SLO metrics in Cloud Monitoring and Cloud Profiler to pinpoint CPU or memory bottlenecks.',
          'Disable mTLS between services to shave off milliseconds without measuring where the latency originates.',
        ],
        correctIndex: 2,
        explanation:
          'Cloud Trace breaks down the time spent across every hop in a distributed request, isolating slow services or queries even when no 5xx errors occur. Pairing it with Cloud Monitoring and Cloud Profiler gives end-to-end visibility into latency, saturation, and code hotspots.',
        xpReward: 130,
        difficulty: 'Architect',
      },
      {
        id: 's4-q4',
        stageId: 4,
        scenario:
          'During a FinOps review, you identify two Compute Engine workloads: (A) a steady-state ERP running 24/7 for at least the next 3 years, and (B) fault-tolerant nightly batch simulations that save checkpoints and tolerate interruptions. How should you optimize costs for both?',
        options: [
          'Run the critical ERP on Spot VMs without backups and run the batch simulations on oversized on-demand GPU instances.',
          'Purchase 3-year Committed Use Discounts (CUDs) for the sporadic batch jobs and leave the ERP on on-demand pricing.',
          'Shut down the ERP every evening and execute the batch simulations inside multi-region Cloud Spanner.',
          'Apply 3-year Committed Use Discounts (CUDs) (after right-sizing) to the baseline ERP capacity, and run the fault-tolerant batch simulations on Spot VMs.',
        ],
        correctIndex: 3,
        explanation:
          'CUDs unlock substantial savings for predictable, long-term baseline capacity such as a 24/7 ERP. For checkpointed batch jobs that tolerate preemption, Spot VMs provide the deepest discount off on-demand pricing.',
        xpReward: 120,
        difficulty: 'Associate',
      },
    ],
  },
  {
    id: 5,
    key: 'boss-spire',
    name: "Architect's Spire (Final Boss)",
    subtitle: 'Multi-Constraint PCA Scenarios',
    guardianName: 'Drakon Cloud',
    guardianTitle: 'Grand PCA Examiner',
    themeColor: '#FF4D6D',
    passThreshold: 3,
    badgeName: 'Cloud Architect Crown',
    badgeIcon: '👑',
    questions: [
      {
        id: 's5-q1',
        stageId: 5,
        caseStudy: 'EHR Healthcare',
        scenario:
          'EHR Healthcare is migrating its SaaS electronic health records platform (subject to HIPAA and strict privacy rules) from a colocation data center. Requirements include redundant private connectivity, container portability, nodes without public IPs, customer-managed encryption keys, and full access auditing. Which architecture satisfies every constraint?',
        options: [
          'Publish health records on open Cloud Functions using only Google-managed encryption keys and connect clinics over SSH tunnels on the public internet.',
          'Connect data centers via redundant Partner/Dedicated Interconnect, deploy on private GKE with Workload Identity and VPC-SC, encrypt data with Cloud KMS (CMEK), and audit everything with immutable Cloud Audit Logs and least-privilege IAM.',
          'Migrate all databases to a single Windows VM in one project without a VPC or Organization Policies, sharing a roles/owner JSON key.',
          'Enable Cloud CDN to cache clinical records at the edge and disable audit logging to reduce costs.',
        ],
        correctIndex: 1,
        explanation:
          'Private GKE with Workload Identity and VPC-SC delivers container portability with no public node IPs and protected API boundaries. Combined with redundant Interconnect, Cloud KMS CMEK, Cloud Audit Logs, and least-privilege IAM, it meets all healthcare security and compliance mandates.',
        xpReward: 180,
        difficulty: 'Boss',
      },
      {
        id: 's5-q2',
        stageId: 5,
        caseStudy: 'EHR Healthcare',
        scenario:
          'EHR Healthcare must exchange hourly messages with dozens of legacy insurance carriers whose availability is unreliable, without letting a slow partner degrade its core API. It must also inspect/redact protected health information (PHI) and retain immutable audit logs for 7 years. How should you design this?',
        options: [
          'Decouple partner integrations with Pub/Sub (Dead-Letter Topics and exponential backoff) feeding Cloud Run/Dataflow, detect and redact PHI with Sensitive Data Protection (Cloud DLP), and export Cloud Audit Logs via Log Sinks to Cloud Storage with Bucket Lock (7-year retention) and to BigQuery.',
          'Block the core API synchronously for up to 15 minutes per insurer and store logs solely in container memory.',
          'Store unclassified PHI files in a public bucket and purge access logs every 30 days to save storage.',
          'Allow each insurer to write directly to the transactional database via an unauthenticated webhook using shared root credentials.',
        ],
        correctIndex: 0,
        explanation:
          'Pub/Sub with Dead-Letter Topics isolates the core API from downstream partner outages and prevents message loss. Sensitive Data Protection (Cloud DLP) minimizes PHI exposure, while a locked Cloud Storage retention policy (Bucket Lock) enforces legally immutable 7-year log retention.',
        xpReward: 180,
        difficulty: 'Boss',
      },
      {
        id: 's5-q3',
        stageId: 5,
        caseStudy: 'Helicopter Racing League',
        scenario:
          'Helicopter Racing League (HRL) livestreams global races and collects telemetry from helicopter sensors with intermittent connectivity. They need real-time AI race predictions, global HLS/DASH video delivery without overloading the origin, and a unified repository to retrain models on historical data. Which architecture should you recommend?',
        options: [
          'Process both video and telemetry on a single Compute Engine VM in us-central1 and stream directly from that VM worldwide.',
          'Use Filestore as a global video CDN and train computer vision models with SQL queries inside Cloud SQL.',
          'Ingest telemetry into Pub/Sub and process it via Dataflow to Vertex AI Endpoints for real-time inference, deliver transcoded video from Cloud Storage through Media CDN/Cloud CDN, and consolidate historical datasets in Cloud Storage and BigQuery for Vertex AI retraining.',
          'Replace Pub/Sub with hourly FTP uploads from each helicopter and serve video through Cloud NAT.',
        ],
        correctIndex: 2,
        explanation:
          'Separating streaming telemetry (Pub/Sub + Dataflow + Vertex AI Endpoints) from edge video delivery (Cloud Storage + Media CDN/Cloud CDN) eliminates origin bottlenecks and keeps global latency low. Consolidating historical data in Cloud Storage and BigQuery supports continuous Vertex AI retraining.',
        xpReward: 190,
        difficulty: 'Boss',
      },
      {
        id: 's5-q4',
        stageId: 5,
        caseStudy: 'Helicopter Racing League',
        scenario:
          'During 3-hour weekend races, HRL experiences 20x traffic spikes alongside DDoS attacks and scraping against its subscription API. They must avoid over-provisioning between events, protect the API, and maintain availability if a region fails. Which design integrates all of these demands?',
        options: [
          'Keep 20x peak capacity running 24/7 on on-demand instances in a single zone without a global load balancer or WAF.',
          'Apply manual limits in Cloud DNS and redirect subscribers to a static file in a private bucket during races.',
          'Run mission-critical streaming exclusively on Spot VMs with no multi-region failover or Cloud Armor policies.',
          'Deploy backends on multi-region GKE Autopilot or Cloud Run behind a Global External Application Load Balancer with Cloud Armor (DDoS and rate limiting), use scheduled pre-event warm-up scaling plus autoscaling, and maximize caching on Media CDN/Cloud CDN.',
        ],
        correctIndex: 3,
        explanation:
          'Multi-region deployment behind a Global External Application Load Balancer provides regional resilience, while Cloud Armor blocks DDoS and scraping at the edge before traffic reaches backends. Scheduled warm-up scaling paired with autoscaling and aggressive CDN caching absorbs 20x race spikes without paying for idle peak capacity between events.',
        xpReward: 200,
        difficulty: 'Boss',
      },
    ],
  },
];

export function getRankTitle(xp: number): string {
  if (xp >= 2100) return 'PCA Master';
  if (xp >= 1400) return 'Senior Architect';
  if (xp >= 800) return 'Network Engineer';
  if (xp >= 300) return 'GCP Explorer';
  return 'Cloud Apprentice';
}
