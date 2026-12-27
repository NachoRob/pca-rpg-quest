import type { PcaQuestion } from '../../types/game';

export const STAGE_3_QUESTIONS: PcaQuestion[] = [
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
  {
    id: 's3-q5',
    stageId: 3,
    scenario:
      'A platform engineering team is deploying 25 microservices on Kubernetes. They do not need custom Linux kernel modules or privileged DaemonSets, and they want Google to manage node provisioning, scaling, OS patching, and security hardening while charging only for requested pod resources. Which GKE mode should they choose?',
    options: [
      'GKE Standard with manually sized regional node pools and SSH access enabled on worker nodes.',
      'GKE Autopilot, which manages nodes, scaling, upgrades, and security defaults automatically with pod-resource billing.',
      'Self-managed Kubernetes installed directly on Compute Engine instances in a single zone.',
      'App Engine Flexible with custom Dockerfiles disabled and static VM capacity.',
    ],
    correctIndex: 1,
    explanation:
      'GKE Autopilot eliminates node pool operations, applies hardened security defaults, and bills based on CPU, memory, and ephemeral storage requested by running pods. GKE Standard is only preferable when workloads strictly require node-level control such as privileged DaemonSets or custom kernel configurations.',
    xpReward: 120,
    difficulty: 'Architect',
  },
  {
    id: 's3-q6',
    stageId: 3,
    scenario:
      'A fintech team runs a containerized payment API that cannot tolerate cold starts during business hours and handles up to 80 concurrent requests per container. They also run a nightly 45-minute settlement script that exposes no HTTP port. How should they architect both workloads on Cloud Run?',
    options: [
      'Force the settlement script to sleep inside an HTTP request handler on the payment API service.',
      'Deploy both workloads as Cloud Run functions with a 60-minute HTTP timeout and scale-to-zero enabled.',
      'Run the API on Compute Engine Spot VMs and schedule the settlement script via cron inside the web container.',
      'Deploy the API as a Cloud Run service with tuned concurrency and minimum instances set during business hours, and run the 45-minute settlement script as a Cloud Run job.',
    ],
    correctIndex: 3,
    explanation:
      'Setting minimum instances keeps warm containers ready to eliminate cold starts, while high concurrency maximizes throughput per instance for I/O-bound APIs. Cloud Run jobs are purpose-built for run-to-completion batch scripts that do not serve HTTP requests and can run far longer than standard HTTP timeouts.',
    xpReward: 130,
    difficulty: 'Architect',
  },
  {
    id: 's3-q7',
    stageId: 3,
    scenario:
      'An enterprise runs a single-region PostgreSQL application that needs 100% PostgreSQL wire compatibility, significantly higher OLTP throughput than standard Cloud SQL, fast read pools, and integrated columnar acceleration for real-time HTAP reporting queries—without needing global multi-region active-active writes. Which database is the best fit?',
    options: [
      'AlloyDB for PostgreSQL, using its decoupled storage, read pools, and columnar engine for fast transactional and analytical workloads.',
      'Cloud Spanner in a global multi-region configuration rewritten to remove PostgreSQL extensions.',
      'Cloud SQL for MySQL with asynchronous cross-region read replicas.',
      'Cloud Bigtable queried through an external PostgreSQL foreign data wrapper.',
    ],
    correctIndex: 0,
    explanation:
      'AlloyDB for PostgreSQL provides full PostgreSQL compatibility with an intelligent storage engine built for demanding enterprise OLTP workloads and built-in columnar acceleration for analytical queries. Cloud Spanner is better reserved for globally distributed active-active scale with 99.999% multi-region availability.',
    xpReward: 135,
    difficulty: 'Architect',
  },
  {
    id: 's3-q8',
    stageId: 3,
    scenario:
      'A Cloud Bigtable cluster storing IoT events uses the row key `<ISO_TIMESTAMP>#<DEVICE_ID>`. Write latency has spiked and Key Visualizer reveals a bright diagonal band saturating a single node even after doubling the node count. How should you fix the hotspot?',
    options: [
      'Switch the cluster storage type from SSD to HDD to slow down ingestion evenly across nodes.',
      'Replace `<ISO_TIMESTAMP>` with an auto-incrementing integer sequence prefix.',
      'Redesign the row key to start with a high-cardinality prefix such as `<DEVICE_TYPE>#<HASH_OR_DEVICE_ID>#<REVERSE_TIMESTAMP>` so writes distribute across tablet splits.',
      'Move all recent writes into a single column family named `hot` to force Bigtable to pin them in RAM.',
    ],
    correctIndex: 2,
    explanation:
      'Monotonically increasing prefixes such as ISO timestamps or auto-incrementing integers route all concurrent writes to the same tablet and single node, causing hotspots regardless of cluster size. Prefixing with a well-distributed key (and optionally reversing timestamps to read latest rows first) spreads writes evenly for linear scaling.',
    xpReward: 140,
    difficulty: 'Architect',
  },
  {
    id: 's3-q9',
    stageId: 3,
    scenario:
      'A retail analytics team queries a 40 TB BigQuery `orders` table almost always filtered by `order_date` and frequently grouped by `region` and `store_id`. On-demand query bills are unpredictable and spike when analysts omit date filters. Which optimization strategy should you implement?',
    options: [
      'Export the table to CSV files in Cloud Storage and load them back into temporary unpartitioned tables nightly.',
      'Partition by `order_date` with `require_partition_filter` enabled, cluster by `region, store_id`, and migrate to a BigQuery Edition with autoscaling slot reservations.',
      'Shard the table into 10,000 separate tables by `store_id` and run wildcard queries across all datasets.',
      'Disable query caching and keep all queries on on-demand pricing with no project-level bytes-billed caps.',
    ],
    correctIndex: 1,
    explanation:
      'Date partitioning combined with `require_partition_filter` enforces partition pruning and prevents accidental full-table scans. Clustering by `region` and `store_id` further reduces scanned bytes, while BigQuery Editions with autoscaling slots give predictable cost control for spiky BI workloads.',
    xpReward: 135,
    difficulty: 'Architect',
  },
  {
    id: 's3-q10',
    stageId: 3,
    scenario:
      'A financial firm needs to migrate 150 existing on-premises Apache Spark and Hive batch jobs to Google Cloud within 8 weeks with minimal code changes. The jobs currently depend on HDFS, and the team wants to stop paying for idle cluster nodes between scheduled nightly runs. Which approach should you recommend?',
    options: [
      'Use ephemeral Dataproc clusters (or Serverless for Apache Spark) with data stored directly in Cloud Storage instead of HDFS, destroying clusters after each batch completes.',
      'Rewrite all 150 Spark and Hive jobs in Apache Beam on Dataflow before migrating any workload.',
      'Run a single permanent Dataproc cluster sized for peak load with persistent HDFS disks 24/7.',
      'Import raw HDFS blocks into Cloud SQL for PostgreSQL and execute Hive scripts via pg_cron.',
    ],
    correctIndex: 0,
    explanation:
      'Dataproc lets teams lift and shift existing Spark and Hive jobs with minimal refactoring to meet tight deadlines. Decoupling storage onto Cloud Storage allows clusters to be ephemeral (or serverless), eliminating idle compute costs while improving durability.',
    xpReward: 125,
    difficulty: 'Architect',
  },
  {
    id: 's3-q11',
    stageId: 3,
    scenario:
      'A media platform stores millions of archived video assets with highly unpredictable access patterns—most stay untouched for years, while older clips suddenly spike in popularity during news cycles. The team wants to minimize storage spend automatically without maintaining custom lifecycle rules or risking early-deletion charges. Which Cloud Storage feature should they enable?',
    options: [
      'Static Archive storage class with no lifecycle transitions and manual restoration scripts.',
      'Fixed lifecycle rules moving every object to Coldline after 7 days regardless of reads.',
      'Multi-region Standard storage for every asset indefinitely with Object Versioning disabled.',
      'Cloud Storage Autoclass, which transitions objects automatically across storage classes based on access patterns without retrieval or early-deletion fees.',
    ],
    correctIndex: 3,
    explanation:
      'Autoclass dynamically moves cold objects to lower-cost tiers (Nearline, Coldline, Archive) and immediately promotes read objects back to Standard without charging retrieval or early-deletion fees. It is ideal when access patterns are unknown or shift unpredictably.',
    xpReward: 115,
    difficulty: 'Architect',
  },
  {
    id: 's3-q12',
    stageId: 3,
    scenario:
      'An e-commerce API backed by Cloud SQL for PostgreSQL experiences heavy read contention on user session tokens and product catalog metadata during flash sales. You need sub-millisecond reads, automatic cross-zone failover for high availability, and private VPC-only connectivity. Which caching architecture fits best?',
    options: [
      'Store session tokens in a single-zone Memorystore for Redis Basic Tier instance without replication.',
      'Cache product metadata in BigQuery BI Engine and route every session lookup through SQL.',
      'Deploy Memorystore for Redis Standard Tier (with read replicas enabled) connected over private VPC access to offload hot sessions and catalog reads.',
      'Write session tokens as individual objects in Cloud Storage Nearline behind an external load balancer.',
    ],
    correctIndex: 2,
    explanation:
      'Memorystore for Redis Standard Tier delivers sub-millisecond in-memory caching with automatic cross-zone failover and read replicas for read-heavy bursts. Private VPC connectivity keeps traffic off the public internet while relieving Cloud SQL from repetitive lookups.',
    xpReward: 125,
    difficulty: 'Architect',
  },
];
