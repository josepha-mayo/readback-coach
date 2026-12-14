# Readback
Readback helps a VALORANT coach turn a scouting cue into a team rehearsal. What should your anchor call when a fallback cue appears, when it doesn't, and when nobody can verify it?

**Try it:** open Coach desk and load the two demo cases. Save a brief and import it from a second browser profile. Choose Anchor, make a call, and export the return under Team review. Back in the coach profile, open the return and preview the next cue. The examples are original and fictional, not statistics about any team.

**Build:** Python 3.10 or newer; no packages required. Run `python build.py dist/index.html`. Open the built file in a current browser or serve `dist` over HTTPS. No account, database or network connection is required. Browser crypto is used to match an anonymous role return to the coach's own case. The coach brief contains the authored answer; use it with cooperating practice participants, not for high-stakes testing.

**Scouting and rehearsal are separate.** Matching situation labels can prompt a coach to review clips; it does not establish a team tendency or automatically put a clip in practice. A coach defines the cutoff and what the player could observe. Missing evidence remains Unknown. A local clip's declared start and decoded duration must fit the cutoff; this cannot verify the source or its timing independently.

**Development tools.** Junie CLI 26.12.1 helped design regression checks covering duplicate conflicting returns and the review cutoff. We chose not to automate case assignment: the coach has to pick practice cases explicitly. ChatGPT/Codex assisted design, code and tests.

**Evidence boundary.** Scripted browser tests verify the workflow. We have not measured coaching benefit or player performance. No game client, match feed, organizer data, real-team assets or private returns are included.
