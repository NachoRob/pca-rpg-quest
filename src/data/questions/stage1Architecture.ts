import type { PcaQuestion } from '../../types/game';

export const STAGE_1_QUESTIONS: PcaQuestion[] = [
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
  {
    id: 's1-q5',
    stageId: 1,
    caseStudy: 'Mountkirk Games',
    scenario:
      'Mountkirk Games is migrating its stateful, UDP-based dedicated game server fleet from bare-metal hardware to Google Cloud. Players worldwide require low-latency matchmaking near their geographic region, rapid burst scaling during seasonal events, minimal idle compute costs off-peak, and standardized Linux container deployments. Which compute architecture should you choose?',
    options: [
      'Deploy every dedicated game server as a Cloud Run service behind a Global External Application Load Balancer to achieve UDP scale-to-zero.',
      'Provision a single-region Managed Instance Group sized for peak launch traffic with static external IPs and 3-year reservations.',
      'Run regional GKE clusters across target player geographies using Agones for game-server lifecycle orchestration, autoscaling node pools, and container images stored in Artifact Registry.',
      'Host all active match servers exclusively on Compute Engine Spot VMs in a single zone to maximize hourly compute discounts.',
    ],
    correctIndex: 2,
    explanation:
      'Dedicated multiplayer servers rely on stateful UDP sessions that Cloud Run does not support natively. Multi-region GKE clusters paired with Agones deliver low-latency regional placement, automated game-server scaling, and container portability while avoiding idle peak over-provisioning or mid-match Spot VM preemptions.',
    xpReward: 125,
    difficulty: 'Architect',
  },
  {
    id: 's1-q6',
    stageId: 1,
    caseStudy: 'TerramEarth',
    scenario:
      'TerramEarth is expanding its connected vehicle fleet into the European Union. Strict GDPR and national data residency rules require raw vehicle and driver telemetry from EU countries to remain stored and processed exclusively within EU regions, while US headquarters still needs daily aggregated, non-PII KPI dashboards. Which design meets these compliance and reporting constraints?',
    options: [
      'Apply the constraints/gcp.resourceLocations Organization Policy to EU folders to restrict ingestion and storage to EU regions, de-identify PII inside the EU with Sensitive Data Protection (Cloud DLP), and export only anonymized aggregates to the global BI dataset.',
      'Store raw EU telemetry in a Cloud Storage US multi-region bucket, apply IAM deny policies blocking non-EU users, and tag objects with region=eu labels.',
      'Deploy a single global VPC Service Controls perimeter across US and EU projects without setting resource location constraints so all raw records can replicate to headquarters.',
      'Encrypt raw EU vehicle logs with Cloud KMS Customer-Managed Encryption Keys (CMEK) and copy the encrypted raw files into a US BigQuery dataset for headquarters analysts.',
    ],
    correctIndex: 0,
    explanation:
      'The constraints/gcp.resourceLocations Organization Policy preventatively guarantees that resources and raw EU data stay in approved EU regions. Combining regional processing with Sensitive Data Protection (Cloud DLP) de-identification allows US headquarters to consume anonymized KPIs without violating data residency mandates.',
    xpReward: 130,
    difficulty: 'Architect',
  },
  {
    id: 's1-q7',
    stageId: 1,
    scenario:
      'A retail logistics company operates 45 legacy Java and PHP web applications on aging VMware virtual machines. Engineering leadership wants to move these workloads onto Google Kubernetes Engine (GKE) to standardize deployments and improve compute density, but developers do not have capacity to manually author Dockerfiles and Kubernetes manifests for all 45 apps before migrating. What is the most efficient approach?',
    options: [
      'Use Migrate to Virtual Machines to rehost all 45 servers as persistent Compute Engine VMs and run nested virtual machines inside GKE nodes.',
      'Freeze new product features for a year while developers rewrite all 45 applications from scratch as serverless Cloud Functions.',
      'Install Docker manually on each legacy VMware host, copy full OS disk snapshots to Cloud Storage, and run them directly on bare-metal Compute Engine instances.',
      'Use Migrate to Containers to extract compatible application components from the source VMs into container images and generated Kubernetes manifests for GKE, then iteratively optimize them post-migration.',
    ],
    correctIndex: 3,
    explanation:
      'Migrate to Containers automates the conversion of supported VM-based web and app servers directly into container images and Kubernetes deployment artifacts for GKE. This accelerates containerization and lets the team modernize CI/CD pipelines incrementally instead of rewriting 45 apps upfront.',
    xpReward: 120,
    difficulty: 'Architect',
  },
  {
    id: 's1-q8',
    stageId: 1,
    scenario:
      'A financial services firm relies on a 10-year-old order-processing monolith hosted on-premises that receives weekly revenue-critical updates. A big-bang rewrite carries unacceptable business risk, yet leadership must urgently modernize its bottlenecked pricing and reporting modules with zero downtime. Which migration pattern should you recommend?',
    options: [
      'Perform a lift-and-shift to a larger on-premises server cluster and schedule a 48-hour weekend outage to replace the entire monolith in one cutover.',
      'Apply the Strangler Fig pattern: place an API gateway or load balancer in front of the monolith, incrementally extract pricing and reporting into Cloud Run or GKE microservices, route matching paths to the new services, and synchronize data using CDC or Pub/Sub.',
      'Immediately split the monolith’s relational database across Cloud Spanner and Cloud Bigtable before migrating any application code or introducing an API routing layer.',
      'Decommission the reporting module during peak trading hours and migrate all monolith logic to stored procedures inside Cloud SQL.',
    ],
    correctIndex: 1,
    explanation:
      'The Strangler Fig pattern minimizes risk for revenue-critical legacy monoliths by migrating bounded contexts one at a time behind a unified API gateway or load balancer. Event-driven synchronization (Pub/Sub or Change Data Capture) keeps data consistent while traffic gradually shifts off the monolith with zero downtime.',
    xpReward: 140,
    difficulty: 'Boss',
  },
  {
    id: 's1-q9',
    stageId: 1,
    scenario:
      'An enterprise already uses an Organization → Folders → Projects hierarchy. However, project owners in the Sandbox folder repeatedly launch Compute Engine VMs with external IP addresses, create downloadable service account JSON keys, and deploy workloads in unapproved regions—violating security compliance. How should you prevent these violations centrally?',
    options: [
      'Revoke every developer’s compute and IAM permissions in Sandbox by assigning them roles/viewer permanently across all projects.',
      'Export Cloud Audit Logs to BigQuery and run a daily billing report script that emails project owners whenever non-compliant resources are detected.',
      'Enforce Organization Policy constraints (compute.vmExternalIpAccess, iam.disableServiceAccountKeyCreation, and gcp.resourceLocations) at the Organization or Sandbox folder level so child projects inherit preventative guardrails.',
      'Configure Cloud Billing budgets with 50% and 100% alert thresholds and instruct teams via wiki documentation to avoid unapproved regions.',
    ],
    correctIndex: 2,
    explanation:
      'Organization Policies act as preventative guardrails enforced at the API layer, stopping non-compliant configurations before resources are created. Applying them at the Organization or folder level lets project owners retain operational agility within Sandbox while guaranteeing consistent compliance across all child projects.',
    xpReward: 105,
    difficulty: 'Associate',
  },
  {
    id: 's1-q10',
    stageId: 1,
    scenario:
      'A manufacturing enterprise runs latency-sensitive factory floor control systems that must remain operational locally even if WAN connectivity to the cloud fails. Meanwhile, its ERP analytics and multi-plant forecasting require elastic cloud scale. IT wants a single Kubernetes management plane and consistent configuration policies across factories and Google Cloud. Which architecture fits best?',
    options: [
      'Run factory floor controllers on Google Distributed Cloud (on-premises) connected to a GKE Enterprise fleet with Config Sync for unified GitOps governance, while running forecasting and ERP analytics on GKE and BigQuery in Google Cloud over redundant Interconnect or HA VPN.',
      'Move all real-time factory programmable logic controller (PLC) loops into Cloud Run in a single cloud region with public internet failover.',
      'Deploy separate unmanaged Kubernetes clusters in each factory with local SSH-based bash scripts and keep all multi-plant forecasting spreadsheets on local file servers.',
      'Host both the factory controllers and ERP analytics exclusively in Google Cloud Compute Engine using Cloud Storage Archive for daily factory backups.',
    ],
    correctIndex: 0,
    explanation:
      'A hybrid design keeps disconnect-tolerant, latency-sensitive factory workloads local on Google Distributed Cloud while offloading elastic analytics to BigQuery and cloud GKE. Fleet management and Config Sync provide a unified Kubernetes control plane and declarative policy enforcement across both environments.',
    xpReward: 125,
    difficulty: 'Architect',
  },
  {
    id: 's1-q11',
    stageId: 1,
    scenario:
      'A genomics startup stores 800 TB of sequencing data in Cloud Storage. Files are accessed intensively during the first 30 days, roughly once a month during days 31–90, a couple of times a year during days 91–365, and less than once a year afterward during a mandatory 7-year compliance retention window. They also need automated deletion protection without running custom maintenance scripts. What should you configure?',
    options: [
      'Store all 800 TB permanently in the Standard storage class across a dual-region bucket and run a weekly cron job to copy snapshots to Filestore.',
      'Immediately write all newly ingested sequencing files to the Archive storage class to obtain the lowest per-GB price, even during the first 30 days of active processing.',
      'Disable lifecycle rules and instead assign developers manual Calendar reminders to move buckets between storage classes using gsutil.',
      'Use Object Lifecycle Management rules to transition objects from Standard to Nearline at 30 days, Coldline at 90 days, and Archive at 365 days, paired with a Bucket Lock retention policy or Soft Delete protection.',
    ],
    correctIndex: 3,
    explanation:
      'Aligning Object Lifecycle Management transitions with Cloud Storage minimum storage durations (30 days for Nearline, 90 days for Coldline, 365 days for Archive) avoids early-deletion fees while slashing long-term storage costs. Pairing it with a locked retention policy or Soft Delete enforces hands-free compliance and recovery protection.',
    xpReward: 110,
    difficulty: 'Associate',
  },
  {
    id: 's1-q12',
    stageId: 1,
    scenario:
      'Following two corporate acquisitions, a global enterprise must support three business entities that each have independent finance teams, compliance obligations, and DevOps units. The CIO requires a single enterprise Cloud Billing agreement, delegated IAM and Organization Policy control per entity, and automated chargeback reporting by entity and environment. How should you design the governance and billing model?',
    options: [
      'Maintain three completely separate Google Cloud Organizations with independent credit-card billing accounts and reconcile invoices manually in spreadsheets each quarter.',
      'Place each entity in its own top-level Folder under one corporate Organization with environment sub-folders, delegate scoped folder-level IAM and policy administration, and link projects to the consolidated Cloud Billing account with BigQuery billing exports and folder/label-based Looker Studio chargeback dashboards.',
      'Consolidate all three entities into a single shared project and grant every finance analyst roles/billing.admin and roles/orgpolicy.policyAdmin at the root Organization level.',
      'Isolate entities solely by deploying separate VPC networks inside one folder while routing all project costs into an untagged shared cost center.',
    ],
    correctIndex: 1,
    explanation:
      'A single Organization with dedicated top-level Folders balances consolidated enterprise billing with delegated governance and distinct compliance policies per acquired entity. Exporting Cloud Billing data to BigQuery enables automated, granular chargeback dashboards by folder, project, and label without granting excessive root-level IAM privileges.',
    xpReward: 140,
    difficulty: 'Boss',
  },
];
