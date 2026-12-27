import type { PcaQuestion } from '../../types/game';

export const STAGE_5_QUESTIONS: PcaQuestion[] = [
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
  {
    id: 's5-q5',
    stageId: 5,
    caseStudy: 'Mountkirk Games',
    scenario:
      'Mountkirk Games is scaling its global multiplayer title and needs: bursty containerized matchmaking with zero manual node tuning, globally consistent player inventory across three continents, real-time anti-cheat scoring on player events, and edge protection with progressive regional rollouts. Which architecture meets every constraint?',
    options: [
      'Run matchmaking on a single-zone Managed Instance Group, store inventory in local SQLite files, and inspect gameplay logs weekly.',
      'Deploy Cloud SQL in one region with external IP access and push container updates simultaneously to all servers via SSH scripts.',
      'Run matchmaking on multi-region GKE Autopilot behind a Global External ALB with Cloud Armor, store inventory in multi-region Cloud Spanner, score events via Pub/Sub + Dataflow + Vertex AI, and ship updates progressively with Cloud Deploy.',
      'Store player inventory in Memorystore for Redis without persistence and run anti-cheat inference synchronously inside the client app.',
    ],
    correctIndex: 2,
    explanation:
      'Multi-region GKE Autopilot behind a Global External Application Load Balancer and Cloud Armor handles unpredictable matchmaking spikes securely with minimal node ops. Cloud Spanner delivers global strong consistency for player inventory, while Pub/Sub, Dataflow, Vertex AI, and Cloud Deploy cover real-time anti-cheat and safe multi-region releases.',
    xpReward: 170,
    difficulty: 'Boss',
  },
  {
    id: 's5-q6',
    stageId: 5,
    caseStudy: 'TerramEarth',
    scenario:
      'TerramEarth must provide 500 independent dealerships with self-service dashboards restricted strictly to their own vehicles’ data, continuously retrain predictive maintenance models without impacting telemetry ingestion, and connect dealer warranty APIs privately to an on-premises legacy ERP. Which design satisfies all requirements?',
    options: [
      'Ingest telemetry via Pub/Sub + Dataflow into BigQuery with row-level access policies per dealer, train models in Vertex AI Pipelines using curated BigQuery tables, and expose Cloud Run APIs linked privately over HA VPN or Dedicated Interconnect to the ERP.',
      'Create 500 separate copies of the entire raw dataset inside Cloud SQL and expose the legacy ERP directly to the public internet.',
      'Grant all dealers `roles/bigquery.dataViewer` on the unrestricted raw dataset and rely on frontend UI filters to hide other dealerships.',
      'Run predictive maintenance training directly against the transactional ERP database over an unencrypted public HTTP webhook.',
    ],
    correctIndex: 0,
    explanation:
      'BigQuery row-level access policies enforce tenant isolation at the data layer without duplicating tables 500 times or relying on fragile UI filters. Decoupling Vertex AI Pipelines from streaming ingestion protects operational throughput, while HA VPN or Dedicated Interconnect keeps ERP warranty calls private.',
    xpReward: 175,
    difficulty: 'Boss',
  },
  {
    id: 's5-q7',
    stageId: 5,
    scenario:
      'A retail enterprise must migrate a 12 TB on-premises PostgreSQL database to Cloud SQL for PostgreSQL with less than 2 minutes of write downtime, continuous replication during validation, and minimal operational risk before cutover. Which migration strategy should you choose?',
    options: [
      'Take a cold `pg_dump` over the weekend, transfer the file to Cloud Storage, and keep the storefront offline for 18 hours while restoring.',
      'Use Database Migration Service (DMS) with a continuous migration job (initial load plus ongoing CDC) over private VPN/Interconnect connectivity, validate parity on read replicas, then pause writes briefly to flush replication lag and promote the Cloud SQL target.',
      'Use Datastream to stream rows directly into Cloud Storage Archive and ask application teams to read JSON files during cutover.',
      'Modify the production application to synchronously dual-write to both databases over the public internet with no reconciliation logic.',
    ],
    correctIndex: 1,
    explanation:
      'Database Migration Service (DMS) automates the initial snapshot and continuous CDC stream for near-zero-downtime operational database cutovers. (By contrast, Datastream excels at continuous serverless CDC replication into analytical destinations like BigQuery or Cloud Storage rather than direct database promotion.)',
    xpReward: 165,
    difficulty: 'Architect',
  },
  {
    id: 's5-q8',
    stageId: 5,
    scenario:
      'A multinational fintech operates in the EU (GDPR strictly forbids raw PII leaving EU regions) and the US (SOX auditability). Executive leadership still needs global anonymized revenue dashboards across both regions. How should you enforce regulatory isolation preventively?',
    options: [
      'Put all EU and US resources in one global project with a multi-region US BigQuery dataset and rely on written engineer guidelines.',
      'Disable Cloud KMS encryption to make cross-region SQL joins faster and copy raw customer tables nightly to a shared bucket.',
      'Run all workloads inside `us-central1` and attach an `env=eu` resource label to European customer records.',
      'Separate EU and US into dedicated folders/projects enforcing `constraints/gcp.resourceLocations` Org Policies, regional Cloud KMS CMEK keys, and VPC-SC perimeters; export only Sensitive Data Protection (Cloud DLP) de-identified aggregates to a central analytics project.',
    ],
    correctIndex: 3,
    explanation:
      'Preventive controls—folders, `constraints/gcp.resourceLocations`, regional CMEK keys, and VPC Service Controls perimeters—guarantee EU PII cannot leave approved regions even during accidental misconfiguration. Exporting only DLP de-identified aggregates satisfies executive global reporting without violating residency laws.',
    xpReward: 180,
    difficulty: 'Boss',
  },
  {
    id: 's5-q9',
    stageId: 5,
    scenario:
      'A B2B SaaS platform serving 500 enterprise customers suffered a global outage when a shared GKE cluster upgrade coincided with a breaking database schema migration across all tenants. Leadership mandates strict blast-radius containment for future changes. Which redesign best isolates failures?',
    options: [
      'Adopt a cell-based architecture (isolated regional cells/projects with independent databases, GKE clusters, and IAM/VPC boundaries), roll out updates progressively across cells via Cloud Deploy with automated SLO bake checks, and require backward-compatible expand-and-contract schema migrations.',
      'Consolidate all 500 customers into one larger global GKE cluster and run database schema migrations inside container startup hooks.',
      'Keep a single shared database but split frontend DNS records into 500 CNAME aliases pointing to the same load balancer.',
      'Disable automated deployments completely and require manual production SSH upgrades once per year.',
    ],
    correctIndex: 0,
    explanation:
      'A cell-based architecture bounds any software bug, cluster upgrade issue, or database failure to a single shard of tenants rather than the entire fleet. Combining cell isolation with progressive Cloud Deploy gates and expand-and-contract migrations enables zero-downtime, reversible releases.',
    xpReward: 175,
    difficulty: 'Boss',
  },
  {
    id: 's5-q10',
    stageId: 5,
    scenario:
      'A regulated bank deploys credit-risk models to Vertex AI Endpoints. Compliance requires end-to-end lineage (dataset, code, and model version), VPC-only private inference with zero public internet exposure, manual promotion approvals, and automatic alerting on training-serving skew or prediction drift. Which combination satisfies every requirement?',
    options: [
      'Host serialized pickle files in a public Cloud Storage bucket and deploy them to unauthenticated Cloud Run URLs with no monitoring.',
      'Train models on developer laptops, upload weights via email to ops, and run monthly manual spot-checks in spreadsheets.',
      'Orchestrate training with Vertex AI Pipelines and Vertex ML Metadata, govern versions and approvals in Vertex AI Model Registry, serve over Private Service Connect / Private Endpoints, and enable Vertex AI Model Monitoring for skew and drift alerts.',
      'Convert credit-risk scoring into static SQL CASE statements inside BigQuery and disable Cloud Audit Logs to minimize storage overhead.',
    ],
    correctIndex: 2,
    explanation:
      'Vertex AI Pipelines with Vertex ML Metadata and Model Registry provide auditable lineage and gated promotions required by financial regulators. Serving via Private Endpoints eliminates public internet exposure, while Vertex AI Model Monitoring continuously detects data skew and prediction drift in production.',
    xpReward: 170,
    difficulty: 'Boss',
  },
  {
    id: 's5-q11',
    stageId: 5,
    caseStudy: 'Mountkirk Games',
    scenario:
      'After launching globally, Mountkirk Games wants to feed live purchase and match transactions from Cloud Spanner into BigQuery within seconds for anti-fraud and live-ops dashboards. They must avoid adding analytical query load to Spanner or introducing dual-write bugs inside the game server code. Which approach is best?',
    options: [
      'Run heavy `GROUP BY` dashboard queries directly against the Cloud Spanner primary database every 10 seconds.',
      'Refactor every game server to synchronously dual-write each transaction to both Cloud Spanner and BigQuery streaming inserts.',
      'Export the full Cloud Spanner database once every night via a cron job and accept 24-hour stale fraud alerts.',
      'Enable Cloud Spanner Change Streams and consume them with a Dataflow pipeline (using the managed template) writing continuously into partitioned and clustered BigQuery tables.',
    ],
    correctIndex: 3,
    explanation:
      'Cloud Spanner Change Streams capture committed mutations asynchronously without adding OLAP query load or requiring error-prone dual-write application logic. Feeding those streams through Dataflow into partitioned BigQuery tables keeps live-ops and anti-fraud analytics accurate within seconds.',
    xpReward: 160,
    difficulty: 'Architect',
  },
  {
    id: 's5-q12',
    stageId: 5,
    caseStudy: 'TerramEarth',
    scenario:
      'TerramEarth’s manufacturing plants run edge telemetry collectors that must buffer data locally if WAN links drop, authenticate to Google Cloud without long-lived service account JSON keys, ingest streams reliably for analytics, and retain 10 years of raw plant logs at minimum cost. Which design meets all constraints?',
    options: [
      'Embed a single shared `roles/editor` JSON key inside every factory collector and drop records whenever WAN connectivity flickers.',
      'Buffer events locally at plant edge collectors during outages, authenticate via Workload Identity Federation using short-lived tokens, ingest through Pub/Sub to BigQuery and Cloud Storage with lifecycle transitions to Archive storage for 10-year retention.',
      'Require every factory collector to open a direct JDBC connection to Cloud Spanner over the public internet using static passwords.',
      'Store all 10 years of raw plant logs uncompressed in Cloud SQL SSD volumes in a multi-region high-availability cluster.',
    ],
    correctIndex: 1,
    explanation:
      'Local edge buffering ensures zero telemetry loss across intermittent WAN outages, while Workload Identity Federation removes the security liability of static exported service account keys. Pub/Sub smoothly absorbs delayed bursts, and Cloud Storage Archive lifecycle policies make 10-year compliance retention highly cost-effective.',
    xpReward: 175,
    difficulty: 'Boss',
  },
];
