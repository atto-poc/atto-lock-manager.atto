# Durable state model

Run `node formal/durable-state.mjs`. Local result: `{"states":768,"edges":1939,"rejectedStale":560,"mutations":["fence or issuance regression","stale write accepted"]}`.

One lock and one protected resource, three issued tokens, four clock ticks. Publication is the fencing linearization point: old tokens can write before the resource observes a new fence; expiry alone does not revoke access. Authenticated token delivery and durable allocator/resource state are assumed, not implemented.

This is a bounded host model, not a compiled-guest refinement or production implementation.
