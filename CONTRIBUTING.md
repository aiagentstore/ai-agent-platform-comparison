# Updating AI Agent Platform Comparison

Start with a dated primary source for the specific product. Share the access tier, country limits and your affiliation. Vendor pages document availability. Report hands-on observations separately using the [trial protocol](trials/README.md).

- Keep platform IDs stable. Add the source URLs to the platform's ordered `sources` array. Use a zero-based source index and a short original explanation for each `proof` entry. Preserve source indices when updating earlier records.
- Leave a check absent if the evidence is inconclusive. Use a scheduled job for repeat, a concrete external trigger for event and an actual bot-to-bot handoff for route. A team subscription alone cannot establish delegation.
- Two-way voice requires conversational audio. Dictation alone belongs in the caveats. Shared access requires multiple people directing the same agent. Coordinating several agents and reviewing their work are distinct.
- Give an example access plan in USD and state what usage it includes. Use null for an unverified base price. Zero is reserved for documented free entry. Verify both bundled limits and incremental charges.
- Keep the 18 scored checks comparable across all platforms. Propose new requirements as extras first. Explain the decision affected by the new field. Coordinate schema changes with the chart, method and tests.
- An optional platform `workflow` illustrates one existing `job`. Include a buyer's `question`, the practical `value`, ordered `steps` with a `title` and an `action`, `limits`, a vendor `source` index, a public `guide` with review details and the date `reviewed`. Examples have no effect on scores or trial outcomes.
- Run `node build.mjs` and `node --test`. Check the generated HTML on mobile and desktop. Include a short explanation of changed results and link any evidence. No secrets, cookies, personal data or proprietary source code.
