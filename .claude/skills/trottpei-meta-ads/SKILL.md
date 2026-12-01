---
name: trottpei-meta-ads
description: "Design, set up (paused) and analyse TROTT'PÉI Meta ads (Facebook/Instagram) with structured A/B tests: campaign structure, audiences, ad copy variants, creative briefs, naming, budget, then reading results and picking winners. Use for 'pub Meta', 'Facebook ads', 'Instagram sponsorisé', 'test A/B', 'booster ce post', 'résultats des pubs'."
---

# Meta Ads TROTT'PÉI

Always load `trottpei-marque`, then read `03-meta/protocole-ab.md` (naming, method) and `03-meta/journal-tests.md` (past winners: start from them).

## Create
1. Goal → Meta objective: bookings/vouchers = Ventes or Trafic; companies/EVG = Prospects (instant form or Messages); awareness = Notoriété/Interactions.
2. Audience per persona: Réunion (974) for locals and companies (job titles/interests for decision makers where available), France metro + travel interests + "visiting La Réunion soon" for tourists, retargeting (site visitors, Instagram engagers, video viewers) as soon as volumes allow.
3. Write 2 variants differing on ONE variable (see test order in protocole-ab). For each: primary text (first line = hook), headline (≤ 40 characters), description, CTA button, creative brief (video of a real outing first; formats 4:5 and 9:16).
4. Name everything with the convention. State daily budget, duration and total.
5. If Alexandre gives the go to set up: use PlugKit (`create_campaign`, `create_ad_set`, `create_ad`) with status PAUSED, then `preview_ad` and show him. Activate only on a second explicit go mentioning the budget.

## Analyse
1. Pull results (PlugKit `get_ads_insights`) for the test period.
2. Compare variants on the decision metric chosen beforehand (cost per result). Under ~50 results per variant: call it a trend, not a winner.
3. Write the line in `03-meta/journal-tests.md` and update "Ce qui marche".
4. Recommend: cut the loser, next variable to test, budget change. Ask before changing anything live.

Never put payment details anywhere. Never raise budgets without his go. Monthly cap: 600 € for all ads combined, every month (Alexandre, 1 Dec 2026); always show the month total against it.
