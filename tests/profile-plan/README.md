# Read-only profile review fixture

This is an offline review model, not the Lindy application or a new installer.
Run with Node.js 20+:

```sh
node --test tests/profile-plan/profile-plan.test.mjs
```

The test input contains only invented paths, a supplied text table, a profile ID,
and explicit directory/volume observations. The module has no filesystem,
device, process, shell, mount, network, or privilege APIs. It returns a
structured reviewable/blocked result; **neither result authorizes execution**.

## Scope and acceptance

- A known-good synthetic profile is reviewable; unknown volume/directory state,
  repeated or overlapping targets, existing profile IDs and ambiguous table
  syntax are blocked.
- Escaped spaces in a table target must compare against the same actual path,
  rather than a raw field string.
- No mutation of input and deterministic results on repeat evaluation.
- This deliberately conservative model handles a restricted table grammar.
  Unsupported rows and malformed markers block the entire review.

## Before any integration

This model is a shared fixture/specification, not a validated Rust preflight or
a production security boundary. The existing application has separate privileged
entry paths; the future implementation must enforce a single backend policy
across all of them, including automatic discovery and recovery. The next review
must implement the same fixture contract in Rust, compare the observations to
canonical paths and real device identity using trusted OS interfaces, distinguish
unknown/dirty/hibernated/read-only states, reject nonempty or ambiguous targets,
and ensure the observations cannot drift between preview and authorization.

Any future write operation needs an independently reviewed transactional design,
exact change scope, recovery strategy and no broad unrelated mount actions.
A disposable VM with synthetic disk images and snapshots is needed to verify
failure/cancellation/restart behavior before a release. No real devices, live
mount tables, elevated operations or VM mount tests were accessed for this
proposal. The fixture does not establish production safety or support coverage.
