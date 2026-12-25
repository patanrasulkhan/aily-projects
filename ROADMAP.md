# Daylight roadmap

One personal productivity app, improved a little each day. Data remains local
in the user's browser and existing backups must remain compatible.

## Shipped

- [x] Responsive overview dashboard with task and focus statistics
- [x] Task board with priorities, projects, due dates, editing, search, and drag/drop
- [x] Daily habit check-ins, seven-day history, and streaks
- [x] Notes with autosave and pinning
- [x] Persistent focus timer with pause/resume, breaks, and session history
- [x] Global search and JSON backup import/export
- [x] Versioned state validation and regression tests

## Next, in priority order

- [x] Add task list view and an overdue/today filter, preserving board functionality (2026-10-27)
- [x] Add habit editing and weekly completion targets (2026-10-28)
- [x] Add keyboard shortcuts with a discoverable accessible shortcut guide (2026-10-29)
- [x] Add note folders or tags and note-specific search (2026-10-30)
- [x] Add focus session history by week with a clear accessible chart (2026-10-31)
- [x] Add daily and weekly task recurrence with tested calendar boundaries (2026-11-01)
- [x] Extend task recurrence with custom day intervals (1–365 days) (2026-11-05)
- [x] Add monthly task recurrence with an explicit month-end rule (2026-11-07)
- [x] Add an accessible light/dark theme setting that persists (2026-11-08)
- [x] Add an onboarding tour with explicit demo-data controls (2026-11-10)
- [x] Add optional CSV export for tasks and focus history (2026-11-11)
- [ ] Improve accessibility based on a keyboard-only walkthrough
  - [x] Preserve keyboard focus across workspace renders and editor save/delete; visible workspace fallback (2026-11-12)
  - [x] Expose timer duration selection and state to assistive technology without per-second announcements; preserve mode on failed saves (2026-11-13)
  - [x] Retain unsaved note drafts when navigation saves fail; add explicit save retry (2026-11-14)
  - [x] Make Skip to workspace focus the current view without hash routing or draft replacement (2026-11-15)
  - [x] Include unsaved note drafts in recovery backups and request a leave-page warning after failed saves (2026-11-16)
  - [x] Restore the applied note search after a failed draft save (2026-11-17)
  - [x] Preserve pending note drafts when a focus timer completes (2026-11-18)
  - [x] Restore the applied global search after a failed draft save (2026-11-19)
  - [x] Preserve pending note drafts when another tab updates the workspace (2026-11-20)
  - [x] Give overview task and habit links descriptive visible names (2026-11-21)
  - [x] Give note list buttons concise accessible names with title, folder, and pin state (2026-11-22)
  - [x] Give global search note results concise accessible names with title, folder, and pin state (2026-11-24)
  - [x] Identify task title buttons as edit actions in overview, task list, and search (2026-11-28)
  - [x] Protect unsaved note drafts before replacing a workspace or importing a backup (2026-11-29)
  - [x] Keep today habit toggle names stable while exposing their pressed state (2026-11-30)
  - [x] Identify board task edit buttons as edit actions; keep drag feedback stable and clear on cancellation (2026-12-01)
  - [x] Preserve focus on the selected habit history date across workspace refreshes (2026-12-03)
  - [x] Retain focus on the Overview quick-add button after submitting a task (2026-12-05)
  - [x] Restore tour opener focus after a background workspace refresh (2026-12-06)
  - [x] Restore shortcut guide opener focus after a background workspace refresh (2026-12-07)
  - [x] Announce global search result counts in a persistent status region (2026-12-08)
  - [x] Move keyboard focus directly to the note title when opening a global search result (2026-12-10)
  - [x] Move keyboard focus into the destination workspace when navigating between views (2026-12-13)
  - [x] Keep task and note filter counts in a persistent polite status region (2026-12-14)
  - [x] Keep task and note search inputs mounted during keyboard composition (2026-12-15)
  - [x] Defer global search navigation and announcements until composition finishes (2026-12-16)
  - [x] Preserve unfinished Quick Add titles and keyboard selection during Overview refreshes (2026-12-17)
  - [x] Focus the first global search result with Enter (2026-12-18)
  - [x] Keep empty project filters visible and clear all task filters with focus returned to search (2026-12-22)
  - [x] Keep the requested note folder and picker focus when switching folders triggers a draft save (2026-12-23)
  - [x] Focus the first matching task or note with Enter from its search field (2026-12-24)
  - [x] Return from task titles and note results to the corresponding search field with Escape (2026-12-25)
  - [ ] Complete a native browser keyboard and screen-reader walkthrough

Each daily run should finish one meaningful item or fix an observed bug,
add regression coverage, and describe the change in CHANGELOG.md. Avoid busywork,
new dependencies, remote APIs, accounts, payments, or storing data in the repository.
Keep the current UI polished and responsive. Do not delete or weaken existing tests.

## Latest validation — 2026-12-25

All 175 tests passed in Node in America/New_York and Pacific/Auckland.
Three new simulations cover Escape in global search, Board, List and Notes,
including focus round trips and ignored keys. Native browser and screen-reader
testing remains open.

## Previous validation — 2026-12-24

All 172 tests passed in Node in America/New_York and Pacific/Auckland.
Three new keyboard simulations cover Board and List, note body matches,
no results, composition, repeated keys and modifiers. Native browser and
screen-reader testing remains open.

## Previous validation — 2026-12-23

All 169 tests passed in JavaScriptCore in America/New_York and Pacific/Auckland.
Two new simulations cover folder selection during a draft save, result count,
focus, storage failure and retry. The native walkthrough remains open.

## Previous validation — 2026-12-22

All 167 tests passed in Node in America/New_York and Pacific/Auckland.
Three new simulations cover missing project labels, combined filter reset,
list retention, search focus and live counts. Native walkthrough remains open.

## Previous validation — 2026-12-18

All 164 tests passed in Node in America/New_York and Pacific/Auckland.
Simulated keyboard checks cover pending navigation, retained queries, task
and note focus, no matches and composition. Native walkthrough remains open.

## Previous validation — 2026-12-17

All 161 tests passed in JavaScriptCore in America/New_York and Pacific/Auckland.
Simulations cover Quick Add during cross-tab refresh, timer completion and save
retry. Native keyboard and screen-reader testing remains open.

## Previous validation — 2026-12-16

All 158 tests passed in JavaScriptCore in America/New_York and Pacific/Auckland.
Simulated global search composition covered cancellation, navigation, duplicate
input, focus and result counts during cross-tab refresh. Native testing remains open.

## Previous validation — 2026-12-15

Task and note filters wait for composition to finish before replacing the workspace.
All 157 tests passed in JavaScriptCore in America/New_York and Pacific/Auckland.
Native keyboard and screen-reader testing remains open.

## Previous validation — 2026-12-14

Task and note counts survive workspace replacement and clear on leaving those
views. All 155 tests passed in Node and JavaScriptCore in America/New_York and
Pacific/Auckland. Native keyboard and screen-reader testing remains open.

## Previous validation — 2026-12-13

Hash navigation between views focuses the destination workspace. Same-view
events, typing into global search, and open dialogs keep their current focus.
All 153 tests passed in Node and JavaScriptCore in America/New_York and
Pacific/Auckland. The native browser keyboard and screen-reader walkthrough
remains open.

## Previous validation — 2026-12-10

Opening a note from global search focuses the selected note’s title. All 150
tests passed in JavaScriptCore in America/New_York and Pacific/Auckland,
including three regressions for focus, filter reset, and failed draft saves.
The native browser keyboard and screen-reader walkthrough remains open.

## Previous validation — 2026-12-08

Global search announces task and note result counts through a persistent polite
status region. All 147 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. Native browser keyboard and screen-reader inspection remains
open. Persistence and backups are unchanged.

## Previous validation — 2026-12-07

Shortcut guide close restores focus to its replacement workspace opener after a
background refresh, or to the workspace if the opener is gone. All 146 tests
passed in JavaScriptCore in America/New_York and Pacific/Auckland. Native browser
keyboard and screen-reader inspection remains open. Persistence and backups are
unchanged.

## Previous validation — 2026-12-06

Tour close restores focus to its replacement opener after a workspace refresh,
or to the workspace if the opener is gone. All 144 tests passed in JavaScriptCore
in America/New_York and Pacific/Auckland. Native browser keyboard and screen-reader
inspection remains open. Persistence and backups are unchanged.

## Previous validation — 2026-12-05

Overview quick-add now restores focus to its Add task button after a successful
submission. All 141 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. Native browser keyboard and screen-reader inspection remains
open. Persistence and backups are unchanged.

## Previous validation — 2026-12-03

Habit history controls retain focus on the same date after a workspace refresh;
if the habit disappears, focus falls back to the workspace. All 140 tests passed
in JavaScriptCore in America/New_York and Pacific/Auckland. Native browser
keyboard and screen-reader inspection remains open. Persistence and backups are
unchanged.

## Previous validation — 2026-12-01

Board edit buttons now identify the task edit action. Drag highlighting remains
visible while moving within a column and clears when a drag ends or is dropped.
All 139 tests passed in JavaScriptCore in America/New_York and Pacific/Auckland.
Native browser keyboard, screen-reader, and drag inspection remain open.
Persistence and backups are unchanged.

## Previous validation — 2026-11-30

Today habit toggles now retain the same accessible name when checked or unchecked;
aria-pressed reports their state. All 137 tests passed in JavaScriptCore in
America/New_York and Pacific/Auckland. Native browser keyboard and screen-reader
inspection remains open. Persistence and backups are unchanged.

## Previous validation — 2026-11-29

Workspace replacement and backup import now save a pending note before asking
for confirmation; failed saves retain the draft and offer backup guidance. The
backup file input resets so the same file can be selected again. All 136 tests
passed in JavaScriptCore in America/New_York and Pacific/Auckland. Native browser
keyboard and screen-reader inspection remains open. Persistence and backups
remain compatible.

## Previous validation — 2026-11-28

Task title buttons in overview, list, and search now identify their edit action
to assistive technology. All 134 tests passed in JavaScriptCore in
America/New_York and Pacific/Auckland, including an appended regression. Native
browser keyboard and screen-reader inspection remains open. Persistence and
backups are unchanged.

## Previous validation — 2026-11-24

Global search note results now expose title, folder, and pin state without
announcing the full preview. All 133 tests passed in JavaScriptCore in
America/New_York and Pacific/Auckland. Native browser keyboard and screen-reader
inspection remains open. Persistence and backups are unchanged.

## Previous validation — 2026-11-22

Note list buttons expose concise names with title, folder, and pin state rather
than reading the full preview. All 132 tests passed in JavaScriptCore in
America/New_York and Pacific/Auckland. Native browser keyboard and screen-reader
inspection remains open. Persistence and backups are unchanged.

## Previous validation — 2026-11-21

Overview links now name their task and habit destinations in visible text, and
their decorative arrows are hidden from assistive technology. All 131 tests
passed in JavaScriptCore in America/New_York and Pacific/Auckland, including an
appended overview regression. Native browser keyboard, screen-reader, and visual
inspection remain open. Persistence and backups are unchanged.

## Previous validation — 2026-11-20

Cross-tab workspace updates preserve an open note draft. Unrelated updates are
merged; concurrent edits or deletion of the same note retain the incoming
version and save the draft as a separate note. Failed writes leave the draft open
for retry. If the incoming workspace already has 1,000 notes, the draft remains
open and saving is blocked with backup-before-reload guidance. All 130 tests
passed in JavaScriptCore in America/New_York and Pacific/Auckland. Native browser
keyboard and screen-reader inspection remains open.

## Previous validation — 2026-11-19

Fixed global search after a failed note save: the header restores its last
accepted query, keeping it consistent with the current view while preserving
the draft. A later search retries the save. All 126 tests passed in JavaScriptCore
in America/New_York and Pacific/Auckland, including an appended regression. Native
keyboard and screen-reader inspection remains open. Persistence and backups are
unchanged.

## Previous validation — 2026-11-18

Automatic focus timer completion now saves a pending note before rendering. If
the note cannot be saved, completion waits and retries, keeping the editor and
timer intact. All 125 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland, including two appended regressions. Native keyboard and
screen-reader inspection remains open. Storage and backups remain compatible.

## Previous validation — 2026-11-17

Fixed note search after a failed draft save: the search field returns to the
applied query, so its value matches the visible results. The draft remains open
and a later search retries the save. All 123 tests passed in JavaScriptCore in
America/New_York and Pacific/Auckland, including an appended regression for the
failure and retry. Native keyboard and screen-reader inspection remains open.
Persistence, backups, and browser-local data are unchanged.

## Previous validation — 2026-11-16

Fixed a recovery bug found while reviewing the note-save failure flow: JSON
backup export now includes the current note title, body, and folder even when
browser storage rejects the save. The backup uses a read-only draft snapshot;
failed saves leave the stored workspace and open editor intact. Feedback explains
that the draft is in the backup and browser storage still needs attention.
Unreadable storage still exports verbatim; if reading that original fails, export
stops with retry guidance instead of downloading a misleading empty workspace.
Closing or reloading requests the native leave-page warning only when the final
note save fails. Successful retries and unchanged notes do not request a warning.

Validation: all 122 tests passed in JavaScriptCore under America/New_York and
Pacific/Auckland. All 118 existing tests remain unchanged; four appended tests
cover failed-save draft export, complete workspace retention, version 1 backup
normalization, Unicode/multiline text, blank title/folder handling, save retry,
no-op writes, local download metadata and URL cleanup, unload cancellation,
verbatim corrupt recovery, and blocked recovery reads. Tests use the existing
dependency-free browser boundary. Native downloads, leave-page prompts, keyboard,
screen-reader, and layout inspection remain outstanding; browsers control whether
a leave-page prompt is shown, so it is not a replacement for backups. The broader
walkthrough remains open. Persistence version, stored records, browser-local
policy, relative URLs, themes, and responsive CSS are preserved. No dependencies
or network calls were added.

## Previous validation — 2026-11-15


Fixed an observed keyboard navigation bug: Skip to workspace previously changed
its hash to #main, which the router interpreted as Overview. The link now cancels
that navigation and focuses the existing main landmark, retaining the current
view, search, filters, and unsaved note editor. It does not render or write data;
the native #main target remains as a fallback. Existing visible focus styles apply.

Validation: all 118 tests passed in JavaScriptCore under America/New_York and
Pacific/Auckland. All 115 previous tests remain unchanged; three appended tests
cover focus and canceled anchor navigation in all six routes, unchanged content
and search, zero writes/renders, unsaved note fields, and landmark/link markup
and focus styles. Checks use the dependency-free browser boundary; native browser
Tab/Enter, screen-reader, and layout inspection remain outstanding, so the broader
walkthrough stays open. Version 1 persistence, backups, browser-local policy,
relative URLs, responsive design, and themes are preserved. No dependencies or
network calls were added.

## Previous validation — 2026-11-14


Fixed draft loss observed while reviewing keyboard navigation: failed note saves
now stop workspace shortcuts, sidebar navigation, and global-search routing.
Hash navigation (including Back/Forward) returns to the rendered view without
replacing the editor; the compensating hash event also leaves the draft intact.
Pin and delete stop after an unsuccessful draft save rather than attempting a
second write. A visible Save now button lets users retry without editing again;
successful saves retain title, body, folder, identity, and version 1 backups.

Validation: all 115 tests passed in JavaScriptCore under America/New_York and
Pacific/Auckland. All 110 previous tests remain unchanged; five appended tests
cover failed navigation, hash rollback and its follow-up event, pin/delete guards,
successful navigation and pinning, and explicit save failure/retry with no-op
writes avoided. Event checks use the dependency-free browser boundary; native
browser history, keyboard, screen-reader, and layout inspection remain outstanding.
The broader walkthrough stays open. Existing storage keys, persistence version,
backups, browser-local policy, relative assets, themes, and responsive CSS remain
unchanged. No dependencies or network calls were added.

## Previous validation — 2026-11-13

Improved the Focus timer accessibility: duration choices form a named group,
include their minute lengths, and expose selection with aria-pressed. The
countdown has a time-remaining name and timer semantics with live updates off.
A visible mode/duration/state summary and a persistent, atomic polite status
region report Ready, Running, and Paused. The status region changes only when
that summary changes, keeping second-by-second countdown updates quiet. Existing
completion feedback remains available. Failed duration saves now retain the
previous in-memory choice as well as the stored workspace.

Validation: all 110 tests passed in JavaScriptCore under America/New_York and
Pacific/Auckland. All 105 previous tests remain unchanged; five appended tests
cover duration names and pressed states, start/pause/resume/reset, quiet ticks,
restored timers, completion, failed writes and later renders, and cross-tab state.
Checks use the dependency-free browser boundary; native browser and screen-reader
behavior has not been inspected, so the broader walkthrough remains open.
Version 1 persistence, backups, data policy, relative assets, and responsive theme
styling are unchanged. No dependencies or network calls were added.

## Previous validation — 2026-11-12

Fixed keyboard focus loss when workspace renders replace controls. Timer actions,
automatic completion, and other workspace updates restore the matching enabled
control using literal stable attribute values; text controls retain selection.
Background updates leave header controls and open dialogs focused. Editor close
(including Escape/cancel) returns to the connected opener or its replacement after
saving. If deletion or filtering removes the opener, focus moves to the workspace
landmark with a theme-aware visible outline. Task/habit creation returns to its
creation button. Storage failures keep the editor and its focus available.

Validation: all 105 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. All 98 previous tests remain unchanged; seven appended tests
exercise detached/replaced controls, task/habit saves, cancellation, deletion,
failed writes, timer start/pause/resume/reset/mode/completion, selection retention,
background updates, and punctuation in imported IDs. No storage schema, backup,
local URL, dependency, or browser-local policy changes. Code-path keyboard review
and a dependency-free browser harness were used; native browser Tab/Escape,
layout, and screen-reader behavior still need a walkthrough, so the broader
accessibility item remains open.

## Previous validation — 2026-11-11


Added separate Export all tasks (CSV) and Export all focus history (CSV) controls
in Workspace & backups. Reports include every stored record regardless of task
filters or selected week. Tasks include descriptions, statuses, dates, recurrence
metadata, and completion history; focus reports preserve individual session dates
and decimal minutes, excluding breaks and the active timer. Empty reports retain
column headers. Guidance distinguishes spreadsheet reports from restorable JSON
backups and explains date formats and protective apostrophes.

CSV uses quoted cells, escaped quotes, CRLF rows, a UTF-8 BOM for downloaded files,
and formula protection for potentially executable spreadsheet text. Downloads use
local Blob URLs with cleanup and no storage writes. Corrupt storage blocks CSV
rather than exporting misleading empty reports, while original JSON recovery
remains available. Version 1 persistence, existing backups, browser-local policy,
relative assets, dependencies, and responsive theme styling remain unchanged.

Validation: all 98 tests passed in JavaScriptCore under America/New_York and
Pacific/Auckland. All 93 previous tests remain unchanged; five appended tests
cover multiline/quoted/Unicode text, formula prefixes, recurrence and completed
records, backup compatibility, decimal minutes, empty exports, actual download
handlers, filter-independent scope, BOM/MIME/filenames, URL cleanup, read-only
storage, and corruption protection. UI checks use the dependency-free browser
harness; native browser downloads, spreadsheet applications, visual layout, and
screen-reader behavior were not inspected.

## Previous validation — 2026-11-10


Added a five-step, optional workspace tour from Overview and Workspace & backups.
It explains tasks, habits, notes, focus, keyboard help, local storage, and backups.
Back/Next, close/Escape, step-heading focus, opener restoration, and a scrollable
native modal support keyboard use and short screens. Replay starts at step one.
The tour never navigates away from the current view or saves workspace content.

New visits now start empty rather than implicitly loading samples. The final
tour step offers backup export, confirmed sample loading, confirmed fresh start,
and Keep workspace & finish. Existing sample workspaces stay intact. Replacement
failures keep data and the tour available for retry, including corruption
protection; successful replacements clear stale view filters. Version 1 backups,
storage keys, existing workspace records, relative assets, dependencies, and
browser-local policy remain unchanged. No onboarding tracking key was added.

Validation: all 93 tests passed in JavaScriptCore under America/New_York and
Pacific/Auckland. All 87 previous tests remain unchanged; six appended tests
cover first visits, bounded navigation, replay and focus, unchanged records and
timers, cancellation, replacement failure/retry, corrupt storage recovery,
cross-tab updates, modal markup, and responsive theme-aware styling. UI events
use the dependency-free browser harness; native browser layout, modal keyboard
trapping, and screen-reader behavior were not inspected.

## Previous validation — 2026-11-08


Added a labeled Appearance selector in Workspace & backups with System, Light,
and Dark choices. System follows device appearance changes automatically; an
explicit choice overrides the device. Appearance loads before styles, includes
native controls and visible keyboard focus, and covers all workspace views,
editors, notices, charts, and responsive navigation.

The separate daylight.theme.v1 key persists the device preference and follows
updates from other tabs. Invalid/missing preferences fall back to System;
blocked reads remain usable and failed writes retain the previous selection
with feedback. Theme changes do not render or save workspace content. Workspace
version 1, backups, existing storage keys, and the browser-local policy remain
unchanged. No dependencies or network calls were added.

Validation: all 87 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. All 82 existing tests are unchanged; five appended regressions
cover startup defaults, invalid preferences, persistence/reload, storage failure,
cross-tab updates/clearing, actual settings change events, workspace isolation,
accessible selector markup, early loading, system CSS, native controls and focus.
UI checks use the dependency-free browser harness; native browser visual layout
and screen-reader behavior were not inspected.

## Previous validation — 2026-11-07


Added Monthly to the task editor and schedule labels throughout task views.
Monthly schedules retain the original day, clamp to the last day of shorter
months, then return to the original day (January 31 → February 28 → March 31).
Changing the due date resets the scheduled day; other edits preserve it.
Undated tasks use the day they are saved as monthly and advance from the local
completion month. Late tasks advance once, retaining completed history and
duplicate prevention. Editor guidance explains the rule and stopping repeats.

Optional repeatMonthDay metadata round trips in version 1 backups. Malformed
monthly schedules are discarded without dropping tasks. Legacy data, storage
keys, relative URLs, browser-local policy, and dependencies are unchanged.
Completion and successor creation still save atomically.

Validation: all 82 tests passed in JavaScriptCore under America/New_York and
Pacific/Auckland. All 76 prior tests are unchanged; six appended regressions
cover month ends, leap/year/DST boundaries, original-day recovery, undated and
late completion, backup restoration, invalid metadata, schedule edits/stopping,
labels and editor guidance, all four completion paths, failed saves/retry,
duplicate prevention, task limits, and calendar overflow. UI events use the
existing dependency-free browser harness; native layout and screen-reader
behavior were not inspected.

## Previous validation — 2026-11-05


Added Every N days to the task editor with a labeled 1–365 whole-day interval,
visible schedule labels, and guidance. Custom schedules advance from the due
date, or local completion date if undated. Late tasks advance once; completed
history and duplicate prevention remain intact. All completion paths use the
same atomic save. The editor scrolls on short screens to keep save controls
reachable. Monthly schedules remain an explicit follow-up.

Optional repeat: custom and repeatEvery metadata round trip in version 1 backups.
Malformed imported custom schedules are discarded without dropping the task;
invalid creation/edit intervals report an error without saving. Legacy task
shapes, storage keys, local assets, and browser-local policy are unchanged.

Validation: all 76 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. All 70 existing tests are unchanged; six appended regressions
cover intervals, leap/year/month/DST boundaries, undated/late tasks, backup
normalization, history, stopping/editing, duplicate prevention, editor markup,
labels, every completion path, failed writes/retry, task limits and calendar
overflow. UI events use the dependency-free browser boundary; native browser
layout and screen-reader behavior were not inspected.

## Previous validation — 2026-11-01

Added optional daily and weekly repeats in the task editor, with visible repeat
labels in board, list, overview, and search task rows. Completing an open repeat
keeps its completed history and creates one new To do task with the same details.
The next due date advances from the original due date, or the local completion
date for undated tasks. Late tasks advance one occurrence at a time. Reopening
and recompleting an occurrence never generates another copy, even after backup
restore. To stop future repeats, change the next open task to Does not repeat.
Monthly/custom schedules remain a separate bounded follow-up.

Optional repeat and repeatGenerated fields round trip in version 1 backups;
legacy records keep their shape. Failed saves, task limits, and dates beyond the
supported calendar leave completion and successor creation unapplied together.
Status, checkbox, and drop errors show a message and restore the saved view.
Storage keys, relative assets, dependencies, and browser-local policy are unchanged.

Validation: all 70 tests passed in JavaScriptCore, including America/New_York
and Pacific/Auckland runs. All 62 existing tests remain unchanged; eight appended
regressions cover leap days, month/year/DST boundaries, undated and late tasks,
duplicate prevention, immutable updates, optional backup metadata, editing and
stopping repeats, task/calendar limits, accessible escaped editor markup, labels,
all four completion paths, and failed-write retry. UI validation uses the existing
dependency-free browser boundary; native browser layout and screen-reader behavior
were not inspected.

## Previous validation — 2026-10-31

Added Monday–Sunday focus history with previous/next week browsing and a
This week control. Daily minute bars have a matching visible table with scoped
headers and a dated caption; weekly totals show minutes and session counts.
Empty weeks remain readable, future days are marked with a dash, and browsing
stops at the earliest recorded week and current week. Keyboard focus stays on
the navigation control or moves to the week summary when a control is disabled.
The timer and recent-session list remain available. History is derived from
existing sessions without writes; storage keys, version 1 backups, and the
browser-local policy remain unchanged.

Validation: all 62 tests passed in JavaScriptCore, including explicit runs with
America/New_York and Pacific/Auckland time zones. All 57 existing tests remain
unchanged; five appended regressions cover aggregation, fractional minutes,
zero-filled days, future exclusion, immutability and backup compatibility,
year/leap-day/DST boundaries, focus/break completion, accessible markup, empty
states, navigation bounds, focus restoration, and browsing without writes.
UI validation uses the dependency-free browser boundary; visual layout and
native browser/screen-reader interactions were not inspected in a browser.

## Previous validation — 2026-10-30

Added optional note folders with autosave and existing-folder suggestions,
Notes title/body search, combined All folders/Unfiled/folder filters, result
counts, and clear filters. New notes and global search links reveal their note
by clearing Notes filters. Pending edits save before filtering or selecting;
failed writes keep the draft available. Folder names are escaped and bounded
to 60 characters. Version 1 backups retain optional folders; legacy notes stay
Unfiled without a schema rewrite. Storage key and local-only policy are unchanged.

Validation: all 57 tests passed in JavaScriptCore. The original 48 tests are
unchanged; nine appended regressions cover legacy/new backups, malformed folder
values, combined filtering, ordering and immutability, accessible escaped
markup, autosave and pending edits, failed saves, creation/global links, and
immediate folder suggestions. UI checks use the dependency-free browser boundary;
visual layout and native browser interactions were not inspected in a browser.

## Previous validation — 2026-10-29


Added Alt + Shift shortcuts (Option + Shift on Mac): 1–5 navigate the five
workspace views, S focuses and selects global search, T/H/N create a task,
habit, or note, and K opens the guide. A visible help button opens a named,
described native modal with key references, typing rules, and Escape guidance.
Navigation focuses the workspace; closing the guide restores its opener.
Typing, editable controls, open dialogs, composition, repeats, and additional
Ctrl/Command modifiers suppress shortcuts. No single-character shortcuts or
persistence changes were introduced; version 1 backups remain compatible.

Validation: all 48 tests passed in JavaScriptCore. All 41 previous tests are
unchanged; seven appended regressions exercise navigation, search selection,
normal creation flows, modal/editing guards, guide markup and focus restoration,
and failed saves. Tests use the dependency-free browser boundary; native modal
Tab trapping, Escape behavior, and visual layout were not inspected in a browser.

## Previous validation — 2026-10-28

Habit names and weekly targets (1–7 days) can now be edited without losing
identity or check-in history. Habit cards show labeled progress for the local
Monday–Sunday week, with a goal-met message. Daily streaks and seven-day
check-in controls remain available. Legacy version 1 habits default to seven
days; optional weeklyTarget values survive backup import/export. Storage keys,
backup version, relative assets, and the browser-local policy are unchanged.

Validation: all 41 tests passed in JavaScriptCore, with the existing 32 tests
unchanged and nine regressions appended. Coverage includes immutable edits,
limits and invalid targets, old/new backups, year/leap-day/week boundaries,
future and duplicate check-ins, UI prefilling and escaping, creation, editing,
cancellation, and failed storage writes. Browser events were exercised through
the dependency-free test harness; no visual browser inspection was available.

## Previous validation — 2026-10-27

Task board and list now share search, priority, project, and due-date filters.
Overdue, Today, and Overdue & today select unfinished dated tasks; All dates
keeps completed and undated tasks available. List supports editing, completion,
and status changes; board retains drag/drop. View/filter changes do not write
workspace data. Version 1 storage and backups are unchanged.

Validation: 32 tests passed in JavaScriptCore, including seven appended
regressions for calendar boundaries, combined filters, completion/reopening,
backup compatibility, escaped list rendering, and view/filter interactions.
Keyboard focus is retained after view/filter and task-status changes.
