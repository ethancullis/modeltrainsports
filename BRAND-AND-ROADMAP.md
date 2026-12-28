# ModelTrain — brand and launch guide

## Identity
Parent brand: ModelTrain. Research/corporate brand: ModelTrain Analytics. Consumer product: ModelTrain Sports. Engine: ModelTrain Core (replaces the provisional name Locomotive; not trademark-cleared, so no registered-mark symbol). Shown in site navigation as "Engine". Tagline: Every game teaches us something.
Primary domain: modeltrainanalytics.com; sports domain: modeltrainsports.com.
Voice: quantitative, transparent, restrained. Never promise guaranteed outcomes or claim unmeasured accuracy.
Palette: Carbon #101916, Forest #19382D, Signal Green #53C99B, Off White #F1F5F3, Slate #84938D, Graphite #26332E. UI uses a lighter muted text for contrast. Typography: Barlow Condensed (700, 800) for headings and big numbers, Barlow (400, 600) for text, self-hosted from public/fonts under the SIL Open Font License. Layout: full-width Signal Green, Carbon and Forest blocks with square corners; no cards, rounded panels or small uppercase labels. Where a block shows a share, its width is the number. The included SVG is an initial logo concept, not trademark-cleared.

## Cloudflare Pages
Create a Pages project (not a Workers-only project), connect the corresponding GitHub repository, select main, framework preset None, leave build command empty, set output directory to public, root directory to repository root. No environment variables needed. Deploy and test the pages.dev URL. In Custom domains add the matching apex domain and follow DNS verification; optionally add www and redirect it to apex. Repeat for the second repository. Verify HTTPS and cross-site links. Preview locally with python -m http.server 8000 --directory public.

## Roadmap
1. Verify trademarks, social handles and data licensing. Select NHL as a proposed first league; confirm scope and provider before paying for data.
2. Ingest historical schedules, scores, team IDs and timestamped pregame features. Store raw immutable snapshots; deduplicate and validate.
3. Build a baseline Elo or Poisson model. Use chronological train/validation/test splits; avoid future information and tune only on validation data. Compare to simple baselines.
4. Implement ModelTrain Core as a separate Python service or scheduled training job. Version datasets, features, parameters and artifacts. Retrain after finalized results, evaluate on held-out games, promote only if predefined criteria pass, retain rollback artifacts.
5. Publish versioned forecasts before games with timestamp, model version, probabilities and input provenance. Score all eligible forecasts using Brier score, log loss, calibration and accuracy; include sample size and baseline comparison. Keep historical forecasts immutable.
6. Serve validated forecast JSON through a read-only API or static snapshot. Suggested fields: game_id, league, start_utc, generated_at, model_version, home_team, away_team, home_win_probability, away_win_probability, simulation_count. Define overtime and tie treatment per league. Keep credentials server-side. Add freshness checks, monitoring, rate limits and failure handling.
7. Add public Track Record, methodology and data source attribution; review privacy, terms, accessibility and applicable gambling-related rules before monetization.
8. Launch only after data validation, reproducibility, mobile/browser tests and deployment smoke tests. Consider subscriptions/API later.

## Current scope
Static launch sites only. Sports includes a browser-based independent Poisson regulation-score demonstration using manually entered expected goals; it is not trained, not live, and does not account for overtime. No actual prediction history, API, scheduled training, accounts or payments are implemented. No analytics trackers or personal data collection are included. Both repositories are public: never commit credentials or proprietary licensed data.
