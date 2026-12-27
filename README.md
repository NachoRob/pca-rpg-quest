# 🏛️ PCA Quest: Cloud Architect Realm

![PCA Quest Banner](public/og-card.jpg)

A **16-bit pixel-art 2D RPG** to prepare for the **Google Cloud Professional Cloud Architect (PCA)** certification exam. Walk across 5 floating cloud strongholds, battle exam Guardians with real multi-constraint PCA scenarios and official case studies, unlock gates, earn badges, and climb the live Firebase leaderboard.

👉 **Play Live:** [https://pca-rpg-quest-2026.web.app](https://pca-rpg-quest-2026.web.app)

---

## ✨ Features

- **2D Top-Down Retro RPG World:** Explore 5 interconnected strongholds (`WASD` / Arrow keys, click-to-walk, or mobile D-pad) with custom 16-bit pixel-art sprites, stronghold floor art, ambient particles, and physical energy gates that unlock as you clear each domain.
- **60 Realistic PCA Exam Scenarios (Randomized Pool):** 5 strongholds × 12 original questions covering all official PCA exam domains and the 4 official case studies (*Mountkirk Games*, *TerramEarth*, *EHR Healthcare*, *Helicopter Racing League*). Every attempt draws 4 fresh randomized questions (prioritizing unmastered ones) and shuffles options `A–D`:
  1. **Architecture Citadel** (`Arch. Aria`) — Design, Migration & Case Studies
  2. **VPC Fortress** (`Sentinel Kael`) — Hybrid Networking, Security & IAM
  3. **Compute & Data Sanctum** (`Oracle Vega`) — GKE, Cloud Run, Spanner, Bigtable, BigQuery & Dataflow
  4. **SRE Outpost** (`Captain Sol`) — SLOs, Error Budgets, DR, Observability & FinOps
  5. **Architect's Spire — Final Boss** (`Drakon Cloud`) — Multi-Constraint PCA Boss Scenarios
- **JRPG Dialogue & Progression:** Pre-battle typewriter Guardian intros, dynamic reaction quips on every answer, detailed **Architectural Rationale** after each choice, XP + streak bonuses, 5 Architect Ranks, unlockable badges, and 8-bit Web Audio synth SFX.
- **Firebase Auth + Cloud Firestore Leaderboard:** 1-click Google Sign-In with per-user progress sync (`players/{uid}`), live top-10 leaderboard, strict Firestore Security Rules, and automatic local fallback for guest play.
- **Zero-Cost Hosting & Cloud Run Ready:** Deployed on Firebase Spark Plan (\$0) with a multi-stage `Dockerfile` + `nginx.conf` (port `8080`) ready for Cloud Run.

![Gameplay Screenshot](docs/gameplay.png)

---

## 🚀 Quick Start (Local)

```bash
git clone https://github.com/NachoRob/pca-rpg-quest.git
cd pca-rpg-quest
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:5173`. Even without configuring Firebase in `.env.local`, the game runs immediately in **Local Mode** (saving progress in `localStorage`).

### Enable Google Sign-In + Firestore Sync

1. Create a free Firebase project (Spark Plan) with **Google Sign-In** and **Cloud Firestore** enabled.
2. Fill in your web app keys in `.env.local` (see `.env.example`).
3. Deploy the included security rules and app:

```bash
npm run build
firebase deploy --only auth,firestore,hosting
```

### Deploy to Cloud Run (Optional)

```bash
gcloud run deploy pca-rpg-quest \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```

---

## 🤝 Contributing

Want to add more PCA exam questions, new GCP case studies, Guardian quips, or even a new Stronghold? PRs are super welcome!

See [CONTRIBUTING.md](CONTRIBUTING.md) for the exact question schema and quick checklist.

---

## 📄 License

[MIT](LICENSE) © 2026 [Ignacio Robles](https://nachorobles.dev)
