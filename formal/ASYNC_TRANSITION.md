# Explore delayed fencing publications and stale lease releases

One lock, three authentic issued tokens, durable allocation and resource fence. Asynchronous fence publications can be withheld, reordered or replayed. Release requires matching live owner. Resource can accept old token until newer fence is actually published; this is the handover point. No distributed clock, authentication implementation, or persistent I/O claim.

Run `node formal/async-transition.mjs`. Baseline must pass, non-vacuity counters must be nonzero, and each deliberately unsafe mutation must produce its expected violation. This is an executable finite host model; native runtime refinement is separate.
