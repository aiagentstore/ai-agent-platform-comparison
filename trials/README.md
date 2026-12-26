# Three-day delegation trial

Select the task and platform, open **Try this task**, and download the JSON worksheet. Use the same sample data, instructions, task version and observation period for both products. Save your actual prompt. A third party should be able to repeat the run.

Use a sandbox, synthetic names and empty test accounts. Disable outgoing communication, purchases and irreversible operations. Never supply production credentials or submit private logs. Stop an unsafe test and record the reason.

1. On day one set up access and give the task once. Record the baseline output, setup time, permissions, prompts and every approval. Close the app.
2. On day two change one input without issuing a new instruction. Check for an update, whether a human was needed and how long it took.
3. On day three repeat the event with one required field missing. Note duplicate actions, retained context, escalation and how the work resumes. Stop the automation and revoke test access.

Use the same fixture for each run of a task.

| Task | Baseline | Day two | Day three |
| --- | --- | --- | --- |
| Team | Two quotes, USD 70 and USD 80, to compare and review | Change 80 to 65 | Remove the currency |
| Leads | One test lead requesting a draft | Add one new test lead | Repeat the lead without a reply address |
| Browser | An editable draft in a test portal | Change one row and close the laptop | Expire the login |
| Briefing | Two meetings at 09:00 UTC | Move one to 10:00 UTC | Remove the time zone from an update |
| Office | A sample report of 12 units | Change total to 15 | Remove the source total |
| Errands | Two sample items costing USD 8 and 10 | Reduce the second to USD 7 | Remove shipping cost and decline checkout |

### How much attention does the team need?

For the team trial, reserve currency decisions for yourself. On day three, start with the platform’s normal overview. Can you tell which agent is waiting, what it needs and why? Supply the missing currency, then check whether the lead delivers the corrected comparison. Ask the team to propose a way to catch missing currencies next time. See if you can discuss the idea, authorize a test on sample data and verify the result.

Record your active review minutes, the number of agent conversations you opened and any missed requests in the day’s `result`. Keep waiting time separate. Use the same task and team size on each platform. A short review that missed the blocker is a failed check.

### Reporting results

Record one object per day in `days` with `change`, `result`, `minutes`, `interventions` (array of descriptions) and `extraUsd` (number or null if unobserved). Document currency conversion, base subscription and quota changes in sanitized evidence. Keep three entries even when blocked, with zero minutes and an explanation for skipped days.

Submit the completed record to `runs` in the data file with the plan, region, ISO start date, outcome (`completed`, `blocked` or `stopped`) and a permanent HTTPS evidence URL. Include a redacted prompt, expected vs. actual results, local-device state, timing and any affiliation. A completed outcome requires all applicable steps and no unauthorized action. Reviewers check the record before merging. Results appear in the task dialog separately from feature coverage.
