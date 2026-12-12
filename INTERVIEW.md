# NEPHORA interview guide

## Resume bullets
- Built a strict TypeScript and React dashboard for 72 synthetic AWS resources across four regions with ECharts trends and regional filtering.
- Implemented least-squares spend projections and tested trend extrapolation, zero bounds and missing CPU handling using Vitest.
- Created a Vite production demo with hash routing, browser-persisted review actions and a separate FastAPI integration path.

## Two-minute walkthrough
I built Nephora to investigate three questions that come up in cloud operations. What do we run, what does it cost, and which resources deserve attention first? I designed a deterministic dataset so a reviewer can reproduce an investigation without connecting an AWS account.

I start with the overview. A user can compare daily spend across time windows, open a resource and check its utilization. One important edge case is missing CPU data. A missing metric might mean collection failed. I exclude those resources from the low-utilization rule because recommending a smaller instance on that basis could harm reliability.

I separated the public portfolio from the API. The public build stores synthetic decisions in the browser. The local stack sends actions to FastAPI, where the server checks roles before writing to MySQL. For example, a financial analyst can set a budget. A cloud engineer can acknowledge an alert. An administrator can assign roles. Redis stores expiring sessions and supports the Celery forecast job.

For the cost forecast I chose a simple regression because its assumptions are easy to explain. I train on the earlier observations and evaluate the last week separately. I would compare it against a seasonal baseline on real billing data before using it for financial planning.

I also built an optional read-only discovery adapter. It checks identity through STS and keeps partial results when a service denies access. I keep discovery separate from simulation so a missing permission cannot silently turn into fabricated inventory. The next production steps would include tenant isolation, real CloudWatch time series, stronger account recovery and operational testing.

## Questions
1. **Why simulate?** Deterministic fixtures support repeatable investigations with no account dependency.
2. **How are refreshes handled?** Hash routes leave the static document path unchanged.
3. **What persists?** Local users and actions live in MySQL. Demo decisions stay in the browser.
4. **How does authentication work?** Argon2 checks the password and Redis holds a hash of the expiring random bearer token.
5. **Where are permissions enforced?** The API loads the current user before handling each action.
6. **Why use Beat?** It schedules the periodic regression independently of web requests.
7. **What does MAE measure?** Mean absolute daily forecast error in dollars on the held-out week.
8. **Why split by date?** Random splits can leak future observations into training.
9. **Why might projections fail?** Planned migrations and seasonal peaks can break a linear trend.
10. **How is idle compute identified?** Known CPU below 20% triggers review. One sample cannot prove sustained idleness.
11. **Does accepting change AWS?** It records a review decision only.
12. **What happens on permission failure?** The discovery adapter records the affected operation and continues after service errors.
13. **How are long inventories handled?** SDK paginators fetch supported operations. The UI progressively reveals rows.
14. **What does Terraform export?** A provider-free HCL inventory reference. No infrastructure changes are made.
15. **What would you harden first?** Add workspace keys to every authorization query and test negative cross-tenant cases before onboarding another team.
