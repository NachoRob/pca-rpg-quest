export interface GuardianDialogue {
  introLines: [string, string];
  correctQuips: [string, string, string];
  wrongQuips: [string, string, string];
  victoryQuote: string;
  defeatQuote: string;
}

export const GUARDIAN_DIALOGUES: Record<number, GuardianDialogue> = {
  1: {
    introLines: [
      'Halt, traveler! Spaghetti monoliths shatter inside my Citadel walls.',
      'Prove your case-study wisdom, or stay trapped in legacy on-prem!',
    ],
    correctQuips: [
      'Sharp blueprint! Even Mountkirk players approve.',
      'Clean hierarchy! My folders salute your discipline.',
      'Spanner-grade precision. Proceed, architect!',
    ],
    wrongQuips: [
      'Whoa — lift-and-shift your thinking and check the SLAs!',
      'That design leaks like a single-region CSV pipeline.',
      'Not quite! Draw the folder boundaries before deploying.',
    ],
    victoryQuote:
      'The Blueprint Seal is yours! May your Org Policies stay inherited and your migrations calm.',
    defeatQuote:
      'Revisit the case studies, sketch the requirements, and storm the Citadel once more!',
  },
  2: {
    introLines: [
      'No packet passes my VPC Fortress without strict Zero-Trust clearance!',
      'Show me Shared VPC mastery — or get dropped by the default deny rule.',
    ],
    correctQuips: [
      'Zero open ports, maximum style. Clearance granted!',
      'Non-transitive peering can’t fool you. Solid route!',
      'Firewall rule honored. Kael nods behind his visor.',
    ],
    wrongQuips: [
      '0.0.0.0/0? My alarms just woke the entire SOC!',
      'Packet dropped! Check who owns the host project.',
      'Peering isn’t transitive — don’t let ghosts cross subnets.',
    ],
    victoryQuote:
      'Impressive defense! Take the Zero-Trust Shield — the internal routes now open before you.',
    defeatQuote:
      'Your packets bounced off my firewall. Tighten your IAM bindings and challenge me again!',
  },
  3: {
    introLines: [
      'Welcome to the Sanctum, where streaming data meets immutable compute.',
      'Pick the right managed alchemy, or drown in self-managed clusters!',
    ],
    correctQuips: [
      'Dataflow sings! Zero lag, pure analytical gold.',
      'Right database, right workload. True cloud alchemy!',
      'Autoscaled to perfection — not a single wasted vCPU.',
    ],
    wrongQuips: [
      'A relational join on a petabyte firehose? Bold choice.',
      'Watch out! You just brewed a hot-spot bottleneck.',
      'Managed services exist for a reason — try again!',
    ],
    victoryQuote:
      'Brilliant transmutation! Claim the Spanner Key and ride the pipeline to the SRE Outpost.',
    defeatQuote:
      'Your pipelines stalled under backpressure. Tune your tooling choices and return stronger!',
  },
  4: {
    introLines: [
      'Alert! Alert! PagerDuty rings only for architects who skip SLOs.',
      'Defend Five Nines under fire — burn your error budget and you’re out!',
    ],
    correctQuips: [
      'Green dashboards! The error budget lives another day.',
      'Blameless, measurable, resilient. Text-book SRE!',
      'Zero toil detected. Captain Sol salutes your uptime.',
    ],
    wrongQuips: [
      'Sev-1 incoming! Alert on symptoms, not noisy CPU spikes.',
      'Your error budget just vanished faster than a bad rollout.',
      'RTO blown! Rehearse your failover before sunrise.',
    ],
    victoryQuote:
      'Five Nines secured! Take this Emblem — only Drakon Cloud stands between you and the crown.',
    defeatQuote:
      'Every outage is a lesson. Run a blameless postmortem and march back into the Outpost!',
  },
  5: {
    introLines: [
      'So, a mortal dares climb my Spire to face the final PCA trial?',
      'Bring battle-tested architecture — hype slides melt in my dragonfire!',
    ],
    correctQuips: [
      'Impossible! That tradeoff analysis pierced my scales!',
      'A Grand Architect’s answer... my Spire trembles!',
      'Multi-region mastery? You earn a dragon’s respect.',
    ],
    wrongQuips: [
      'Haha! My dragonfire loves a single point of failure.',
      'Weak coupling saves lives — your design just melted!',
      'Exam traps bite hard! Weigh cost, security, and scale.',
    ],
    victoryQuote:
      'I yield, Grand Architect! Wear the Cloud Architect Crown — the entire Realm bows to you!',
    defeatQuote:
      'My scales still hold, yet your resolve burns bright. Reforge your strategy and face me again!',
  },
};
