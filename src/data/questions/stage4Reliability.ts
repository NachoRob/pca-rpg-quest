import type { PcaQuestion } from '../../types/game';

export const STAGE_4_QUESTIONS: PcaQuestion[] = [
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
  {
    id: 's4-q5',
    stageId: 4,
    scenario:
      'An SRE team running a 99.9% availability API suffers constant paging from transient 1-minute error spikes, yet a slow 0.4% error rate recently went unnoticed for days until it drained half the monthly error budget. Which alerting policy follows Google SRE best practices?',
    options: [
      'Trigger a high-priority page whenever any single HTTP 500 error appears in Cloud Logging.',
      'Replace all SLO alerts with a single CPU utilization threshold set at 85% across all pods.',
      'Configure multi-window, multi-burn-rate SLO alerts in Cloud Monitoring: fast-burn alerts that page on-call immediately and slow-burn alerts that open tickets before the error budget is exhausted.',
      'Disable alerting overnight and review uptime dashboards once a week during sprint planning.',
    ],
    correctIndex: 2,
    explanation:
      'Multi-window, multi-burn-rate alerting evaluates both short and long lookback windows so transient blips self-heal without paging, while sustained rapid burn wakes on-call immediately. Pairing fast-burn pages with slow-burn tickets catches subtle leaks before they exhaust the monthly error budget.',
    xpReward: 145,
    difficulty: 'Architect',
  },
  {
    id: 's4-q6',
    stageId: 4,
    scenario:
      'A platform team promotes containerized GKE services across dev, staging, and prod. They want progressive canary rollouts (10%, 50%, 100%), automated verification checks at each phase, manual approval before production, and fast rollback if SLOs regress. Which Google Cloud service best standardizes this pipeline?',
    options: [
      'Cloud Deploy with a canary deployment strategy, automated verification jobs, approval gates on the prod target, and built-in rollback.',
      'Manual `kubectl apply` commands executed from engineers’ laptops with SSH access to the prod cluster.',
      'Cloud Build running an unapproved `kubectl set image` directly against production on every git commit.',
      'Compute Engine instance templates rebuilt quarterly without progressive traffic shifting.',
    ],
    correctIndex: 0,
    explanation:
      'Cloud Deploy provides declarative continuous delivery to GKE and Cloud Run with built-in promotion sequences, approval gates, canary traffic progression, verification phases, and one-step rollbacks. This keeps deployments auditable and minimizes the blast radius of defective releases.',
    xpReward: 135,
    difficulty: 'Architect',
  },
  {
    id: 's4-q7',
    stageId: 4,
    scenario:
      'An internal corporate analytics portal can tolerate an RTO of 4 hours and an RPO of 24 hours in the event of a regional outage. Finance requires keeping standby infrastructure spend as close to zero as possible. Which disaster recovery pattern fits best?',
    options: [
      'Multi-region active-active deployment running duplicate GKE clusters and Cloud Spanner at 100% capacity in both regions.',
      'Warm standby keeping scaled-down database replicas and running application servers active 24/7 in the secondary region.',
      'No backups at all, relying exclusively on zonal live migration during a regional failure.',
      'Cold (backup-and-restore) DR: store automated daily backups and exports in multi-region or dual-region Cloud Storage and provision compute in the recovery region with Terraform only when needed.',
    ],
    correctIndex: 3,
    explanation:
      'A cold backup-and-restore pattern aligns cleanly with a 4-hour RTO and 24-hour RPO while avoiding idle standby compute costs. Infrastructure as Code (Terraform) ensures deterministic recovery when restoring from durable cross-region backups.',
    xpReward: 125,
    difficulty: 'Architect',
  },
  {
    id: 's4-q8',
    stageId: 4,
    scenario:
      'Security requires centralizing Data Access audit logs and VPC Flow Logs from every project in the Organization into an immutable BigQuery dataset and archive bucket, while preventing verbose `DEBUG` application logs from inflating ingestion bills. You also need an alert when a specific error code exceeds 50 occurrences per minute. How should you configure Cloud Logging?',
    options: [
      'Create separate manual log export scripts in each project and lower retention on all buckets to 1 day.',
      'Create an aggregated Organization-level Log Sink (with child projects included) routing audit/flow logs to BigQuery and locked Cloud Storage, add an exclusion filter for `DEBUG` logs on `_Default`, and create a log-based metric powering a Cloud Monitoring alert.',
      'Forward all raw logs including `DEBUG` messages to Pub/Sub and run a cron job inside GKE to grep them.',
      'Disable Cloud Logging on production projects and rely exclusively on container stdout files on local disk.',
    ],
    correctIndex: 1,
    explanation:
      'Aggregated Organization-level sinks enforce centralized, tamper-resistant log collection automatically for both current and future projects. Exclusion filters eliminate costly noise before ingestion, while log-based metrics convert recurring error patterns into alertable time series in Cloud Monitoring.',
    xpReward: 140,
    difficulty: 'Architect',
  },
  {
    id: 's4-q9',
    stageId: 4,
    scenario:
      'A Go microservice on GKE exhibits normal request latency for 17 hours, then suffers gradual heap memory growth until Kubernetes OOMKills the pod around hour 18. You need low-overhead continuous visibility in production to identify the exact function allocating and retaining memory. Which tool should you use?',
    options: [
      'Cloud Profiler, enabling continuous heap profiling with flame graphs to locate the leaking call paths in production.',
      'Cloud Armor request rate logs filtered by client IP address.',
      'Cloud Trace sampling 100% of health-check endpoints while ignoring Go runtime memory metrics.',
      'Cloud DNS query logging correlated with node disk IOPS in Cloud Monitoring.',
    ],
    correctIndex: 0,
    explanation:
      'Cloud Profiler runs continuously in production with minimal overhead and collects heap, alloc, and CPU profiles visualized as flame graphs. It directly identifies which functions retain memory over time, unlike tracing or network logs.',
    xpReward: 130,
    difficulty: 'Architect',
  },
  {
    id: 's4-q10',
    stageId: 4,
    scenario:
      'A rapidly evolving SaaS company runs Compute Engine VMs, GKE Autopilot, and Cloud Run workloads across several machine families and frequently shifts architecture every quarter. They have a predictable minimum baseline compute spend for the next 12 months and want discounts without locking into a single machine family or region. What should they purchase?',
    options: [
      'Three-year resource-based CUDs tied strictly to a single N2 machine family in one zone.',
      'On-demand billing exclusively with zero commitments and manual shutdowns on weekends.',
      'One-year spend-based (flexible) Committed Use Discounts covering eligible compute services across regions and machine families, paired with Spot VMs for fault-tolerant batch jobs.',
      'Dedicated Sole-Tenant Nodes reserved across three continents for every stateless microservice.',
    ],
    correctIndex: 2,
    explanation:
      'Spend-based (flexible) CUDs trade a modest discount reduction for agility, applying automatically across supported regions, machine families, and compute platforms such as GKE Autopilot and Cloud Run. Combining them with Spot VMs for interruptible batch jobs maximizes savings without architectural lock-in.',
    xpReward: 130,
    difficulty: 'Architect',
  },
  {
    id: 's4-q11',
    stageId: 4,
    scenario:
      'A FinOps team needs granular cost attribution across 40 product squads, visibility into idle resources, anomaly warnings when daily spend jumps unexpectedly, and SQL-backed executive dashboards. Which setup should you implement?',
    options: [
      'Download monthly PDF invoices manually and split costs evenly across all 40 squads in a spreadsheet.',
      'Enable Detailed Usage Cost export to BigQuery, enforce standardized cost labels (`squad`, `env`, `app`), visualize spend in Looker Studio, set Cloud Billing budgets/alerts, and review Active Assist Recommender insights.',
      'Place all 40 squads into one unlabeled project so total spend appears on a single invoice line.',
      'Write a custom scraper to poll the Google Cloud Console pricing calculator hourly.',
    ],
    correctIndex: 1,
    explanation:
      'Detailed BigQuery billing exports provide resource-level usage and cost data suitable for SQL chargeback and Looker Studio dashboards. Pairing standardized labels with billing budgets and Active Assist Recommender turns reactive reporting into continuous FinOps governance.',
    xpReward: 120,
    difficulty: 'Architect',
  },
  {
    id: 's4-q12',
    stageId: 4,
    scenario:
      'Before peak holiday traffic, an SRE team wants to verify that their multi-region failover automation, database read-only degradation mode, and on-call runbooks actually meet a 5-minute RTO target without triggering an uncontrolled production outage. Which practice should they follow?',
    options: [
      'Delete a production primary database randomly at noon with no prior notice to test how fast on-call reacts.',
      'Skip failover testing entirely and rely on theoretical uptime SLAs published in vendor documentation.',
      'Run failover tests only once during initial project launch and never re-test after architecture updates.',
      'Execute planned Game Days with staged fault injection—starting in staging, then applying tightly scoped production tests with live SLO monitoring, abort triggers, and follow-up blameless reviews.',
    ],
    correctIndex: 3,
    explanation:
      'Planned Game Days and controlled chaos engineering validate real recovery timing, automation, and runbook accuracy while bounding blast radius via abort conditions. Running blameless reviews afterward ensures gaps are closed before a real peak-season incident occurs.',
    xpReward: 140,
    difficulty: 'Boss',
  },
];
