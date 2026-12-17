# Trace workday payment, recovery and license revocation · Proposed November 24, 2026

As a Rinconada gardener, I want to see what follows a payment, illness or repeat notice, so that I can distinguish coordinator decisions from specified consequences.

## Acceptance criteria

1. **workday-payment** The lifecycle assessment recognizes the allowed $140 payment for four hours ($35 per hour) on day 20 after first notice, given physical inability, special circumstances and zero hours worked. It returns "review" because VIII.6 links timely payment to possible loss while IX allows 30 days to cure.
2. **illness-grace** After notification and a four-week recovery grant, an unmaintained plot is "within_grace" on day 21. Day 29 requires a "coordinator_decision" on relinquishment under VIII.3, with maintenance and notice findings under VI.A and IX.
3. **third-notice** After two timely cures and a third maintenance notice in the same calendar year, the recorded revocation sends the plot to the next waitlisted applicant. Even with complete cleanup by day 7 under V.A.3, IX specifies "termination_nonrefund" and a three-year reentry ban. IV.3 governs renewal.
