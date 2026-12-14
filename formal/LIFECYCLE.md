# Model delayed renewals and expiration notifications across lease handover

One lease, bounded logical clock 0–4, three never-reused authentic tokens. Renew requests and expiration notifications can be replayed after a later grant or renewal. Expiration compares both token and observed deadline. No physical clock, network implementation or durable I/O claim.

Run `node formal/lifecycle.mjs`. Baseline must pass with nonzero coverage, and deliberately weakened guards must yield the named invariant violations. Bounded host model only.
