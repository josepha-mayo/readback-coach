# One failure mode, one regression test

During earlier Readback development, I used JetBrains Junie CLI 26.12.1 to review how repeated and conflicting JSON returns could distort the coach's count. It suggested testing both an identical copy and a contradictory copy of an existing return. The proposal was for an earlier version; it did not write the React rebuild.

I carried the test idea into the React release candidate and chose a narrower rule for a coach opening files one at a time: ignore an identical copy; if the same return ID arrives with a different call or role, keep the original and show a warning. An authentic return from a different rehearsal also stays out of the current count.

The browser regression in [integrity.py](.qa/integrity.py) sends a real practice return between two independent profiles, then checks each case against the coach's visible result. This check protects the tally from these file-handling mistakes; it does not authenticate players or prove competitive impact.
