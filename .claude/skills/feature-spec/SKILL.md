---
name: feature-spec
description: Start the next roadmap phase by writing its feature spec. Finds the next phase in specs/roadmap.md, asks the project owner about it, makes a branch, and creates specs/YYYY-MM-DD-feature-name/ with plan.md, requirements.md and validation.md. Use whenever the user wants to start or plan the next phase, asks "what's next on the roadmap" with a view to building it, or wants a spec for a new feature, even if they do not say "spec". Not for updating an existing spec or for building one that is already written.
argument-hint: "[phase or feature, if not the next one]"
---

# Feature spec

Turn the next phase of the roadmap into a spec that can be built and checked. The result is a branch with three new files, and nothing else: no code, no commit.

The project owner decides what the feature is. Ask first and write second, because a spec built on guesses costs more to correct than to write.

If the user named a phase or feature when starting this skill, use that instead of the next phase.

## 1. Find the phase

Run `git fetch` and `git status -sb` first. The local `main` is often out of date, so take the roadmap from GitHub's: `git show origin/main:specs/roadmap.md`. If the current branch has a newer roadmap, compare the two and say which one you follow.

The next phase is the first one that is not marked done, with ✅ or a ticked box. If a phase has parts, treat each part as a phase. A part that is built and merged but not ticked does not block the next one: mention it and carry on. Before settling on it, check two things:

- **Does it already have a spec?** An open phase may be specified, or even built, on some branch, because it is ticked last. Look at `specs/*/requirements.md` on `origin/main`, on the current branch, and on branches that are not merged yet (`git branch -a --no-merged origin/main`). The first lines name the phases, and `**Status:**` in `plan.md` says how far it got.
- **Is there a phase left?** The roadmap may list ideas for later, but they are not phases until the owner chooses one.

If the phase has a spec, or none is left, do not write one yet. Say where things stand and ask with `AskUserQuestion` what to do, separately from the questions in step 3: usually finish the open spec, choose an idea for later, or stop. Carry on only if the answer gives you something new to specify.

Then read what the spec has to fit:

- `specs/mission.md`: who it is for, what success means, and what is left out.
- `specs/tech.md`: the stack and the rules every feature follows. If it has moved, look for the tech spec under `specs/`.
- The newest folders in `specs/`: decisions that still apply, notes left for later, and the style to match.
- The code the phase touches. Questions about what exists are yours to answer, not the owner's.

## 2. Check the starting point

The new branch normally starts from `origin/main`.

- If there is uncommitted work, stop and ask. It would follow you to the new branch.
- If the phase builds on a branch that is not merged yet, ask whether to wait for the merge or to start from that branch.

## 3. Ask

Use the `AskUserQuestion` tool, in one call, before creating the branch or any file. Cover all three files, and use their names as the headers so the owner sees what each answer shapes:

| Header | Ask about |
| --- | --- |
| `Requirements` | Scope: what is in, what is out, and behaviour the roadmap leaves open. Use two questions here if needed; the tool takes four in all. |
| `Plan` | The order or size of the work, such as whether to build it in one go or in parts. |
| `Validation` | How to prove it works beyond the automated tests. Usually several can be chosen. |

Good questions are ones where a different answer leads to a different spec:

- Offer real choices with their consequences, and put your recommendation first. "Fixed one-hour times: simple, no overlaps" is useful; "Should booking work well?" is not.
- Do not ask what the mission, tech spec, an earlier decision or the code already settles.
- Say in the question what the owner needs to know. They may not see the text above it.

If the answers contradict each other or change the scope, ask again before writing. Settle smaller gaps yourself, and record them as decisions.

If the tool is not available, ask the same questions in the chat and stop until they are answered.

## 4. Make the branch and the folder

- Branch, from `origin/main` unless step 2 decided otherwise: `phase-<number>-<feature-name>`, or `phase-<first>-to-<last>-<feature-name>` when one spec covers several phases. A feature outside the roadmap is just `<feature-name>`. Create it with `git switch --no-track -c`, so that a later push cannot go to `main`.
- Folder: `specs/YYYY-MM-DD-<feature-name>/`, with today's date from `date +%F`. The name says what the visitor gets, in two or three words, such as `working-clinic`. It differs from the names of earlier parts.

## 5. Write the three files

Write for someone who was not in this conversation. Use short sentences and plain words, and match the tone of the newest spec. Length follows from the feature, so leave out what nobody needs. Each file links to the other two, and says each thing once.

### requirements.md: what and why

```markdown
# <Feature>: requirements

<Which phase of the [roadmap](../roadmap.md) this is. Links to the [plan](plan.md) and [validation](validation.md).>

## Goal
<One or two sentences: what someone can do afterwards that they cannot do now.>

## Context
<What exists today, and which earlier decisions and rules matter here, with links.>

## In scope
<Grouped by area. Each point is behaviour that can be checked, including wrong input and empty states.>

## Out of scope
<What someone might expect but will not get, and which phase has it, if any.>

## Decisions
| Decision | Reason |
| --- | --- |
<Every choice made here. Mark the owner's as "Chosen by the project owner".>

## Constraints
<Limits on how it is built, such as new dependencies. Refer to the tech spec instead of repeating it.>

## For later phases
<Only if there is something: what this work leaves for a later phase to know or do.>
```

### plan.md: in which order

- Open with a line on how to use the plan, then `**Status:** not started.`
- Follow with numbered task groups (`## 1. Database`), each with numbered steps. A group is a piece that can be built, tested and reviewed on its own, in the order it is needed.
- Start each group with its failing tests, and name what they cover. The project works test-first.
- End with a group for finishing: work through `validation.md`, bring the tech spec and README in line, let the owner do their checks and run `/changelog`, and last of all mark the phase ✅ in the roadmap. If it has parts, mark this part, and the whole phase only when no part is open.

### validation.md: how to know it is done

Unticked boxes (`- [ ]`), each something a person can check and answer yes or no:

1. **Automated checks:** the command that must pass, and the behaviour the tests must cover. Every point in scope appears here or in the next part.
2. **In the browser:** the widths, keyboard use and other checks that the tech spec asks for.
3. **Checks by the project owner:** what they chose, with enough detail to do it without asking.
4. **Ready to merge:** nothing out of scope was added, the docs match the code, the changelog is up to date, the branch merges cleanly, and the roadmap is ticked last, once every other box is.

## 6. Check and hand over

Read the three files once more as the person who will build from them:

- Every answer from the owner is in the spec, and nothing contradicts it.
- Every requirement has a task group that builds it and a box that checks it.
- Relative links lead to files that exist, and `git status --short` shows only the new folder.

Leave the roadmap, tech spec and code as they are. If one of them is out of date, say so instead of changing it.

Finish with a short summary: the branch, the folder, the main points in and out of scope, and the decisions you made yourself, so that the owner can correct them. Then ask whether to commit the spec and start on the first task group.
