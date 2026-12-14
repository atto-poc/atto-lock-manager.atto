# Distributed safety obligations

One authenticated lock/resource authority, durable allocator and fence. A write is admitted only at the published token. Expiry alone is not revocation; publish is the handover point. No network or disk qualification.

Run `z3 formal/distributed-safety.smt2`. Expected results: unsat, unsat, sat, sat, sat. UNSAT checks exclude invariant violations under the stated assumptions; SAT checks are positive or weakened-rule witnesses, not production test receipts. Integer arithmetic is mathematical, with explicit bounds where modeled. These are abstract safety obligations, not a compiler refinement proof.
