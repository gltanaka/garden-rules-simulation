# Trace workday payment, recovery and license revocation · Adopted 2020/2021

As a Rinconada gardener, I want to see what follows a payment, illness or repeat notice, so that I can distinguish coordinator decisions from specified consequences.

## Acceptance criteria

1. **workday-payment** The lifecycle assessment recognizes the allowed $140 payment for four hours ($35 per hour) on day 20 after first notice, given physical inability, special circumstances and zero hours worked. It returns "donation_allowed" under VI.A.1. The contribution is distinct from work performed.
2. **illness-grace** After notification and a four-week recovery grant, an unmaintained plot is "within_grace" on day 21. Day 29 requires a "coordinator_decision" on relinquishment under VI.A.4.
3. **third-notice** After two timely cures and a third maintenance notice in the same calendar year, the recorded revocation sends the plot to the next waitlisted applicant. Complete cleanup by day 7 meets the III.B.3 cleanup condition. The deposit rule remains "cleanup_conditional" and VI.B specifies no reentry duration.
