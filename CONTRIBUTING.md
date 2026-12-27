# Contributing to PCA Quest

Thanks for helping make **PCA Quest: Cloud Architect Realm** an even better (and more fun) way to study for the Google Cloud Professional Cloud Architect exam!

## Ways to Contribute

1. **Add or improve PCA exam questions** in `src/data/questions/stage1Architecture.ts` .. `stage5BossSpire.ts`
2. **Add witty Guardian dialogue or reaction quips** in `src/data/guardianDialogues.ts`
3. **Add new features** (timed exam mode, question randomization, new GCP certifications like ACE / PDE / Security Engineer)
4. **Fix bugs or polish UI/accessibility**

---

## Adding New PCA Questions

Questions are organized by stronghold under `src/data/questions/` (`stage1Architecture.ts` through `stage5BossSpire.ts`) and assembled in `src/data/pcaStages.ts`. Each question follows the `PcaQuestion` interface in `src/types/game.ts`:

```ts
{
  id: 's1-q5',
  stageId: 1,
  caseStudy: 'Mountkirk Games', // optional
  scenario: 'Clear, realistic multi-constraint GCP scenario...',
  options: [
    'Option A...',
    'Option B...',
    'Option C...',
    'Option D...',
  ],
  correctIndex: 1, // 0-based index of the best GCP architectural answer
  explanation: '2-3 crisp sentences explaining WHY the right option wins and why distractors fall short.',
  xpReward: 120,
  difficulty: 'Architect', // 'Associate' | 'Architect' | 'Boss'
}
```

### Question Quality Guidelines
- **Original scenarios only:** Please write original practice questions inspired by Google Cloud best practices and official public case studies—never paste copyrighted exam dumps.
- **Official service names:** Use current Google Cloud product names (e.g., *Cloud Spanner*, *GKE Autopilot*, *VPC Service Controls*, *Cloud Run*, *BigQuery*).
- **Sharp explanations:** Every question must explain the architectural trade-off, not just name the answer.

---

## Pull Request Checklist

```bash
npm install
npm run build   # runs tsc -b && vite build (must pass with 0 errors)
npm run dev     # verify your changes locally in the browser
```

1. Fork the repo and create a feature branch (`feat/more-vpc-questions`, `fix/modal-layout`, etc.).
2. Keep PRs focused and verify `npm run build` passes cleanly.
3. Open a Pull Request describing what you added or improved!
