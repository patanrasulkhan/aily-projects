## 2026-12-25 — Return to search with Escape

Press Escape on a task title or note result to return to global search,
Search tasks or Search notes with the query and filters intact. The shortcut
guide and screen-reader hints explain the return trip. Storage and backup
formats are unchanged.

All 175 tests passed in Node in America/New_York and Pacific/Auckland.
Three new keyboard simulations cover focus, query retention, composition
and modified keys. Native browser and screen-reader behavior remains unverified.

## 2026-12-24 — Reach task and note results with Enter

Press Enter in Search tasks or Search notes to focus the first visible
task edit button or note button. Press Enter again to open it. With no
matches, focus stays in search. The shortcut guide and screen-reader
descriptions now explain this behavior. Storage and backups are unchanged.

All 172 tests passed in Node in America/New_York and Pacific/Auckland,
including three new keyboard simulations. Native browser and screen-reader
behavior remains unverified.

## 2026-12-23 — Keep the chosen note folder during autosave

Switching folders immediately after editing a note could silently return
the picker to All folders. Daylight now remembers the selection before
saving rebuilds the folder options. After a successful save, the list and
count reflect the chosen folder and focus returns to the picker. A failed
save keeps the draft and previous filter in place for retry. Storage and
backup formats are unchanged.

The new regression test reproduced the incorrect count before the fix.
All 169 tests passed in JavaScriptCore in America/New_York and Pacific/Auckland.
Node did not respond during validation. Native browser and screen-reader
behavior remain unverified.

## 2026-12-22 — Clear task filters from Board or List

When the last task leaves a filtered project, the project picker now shows
the selected project with “(no tasks)” instead of displaying “All projects”.
Clear task filters resets search, date, priority and project together, keeps
the current view and returns keyboard focus to task search. The toolbar
wraps on narrow screens. Storage and backups are unchanged.

All 167 tests passed in Node in America/New_York and Pacific/Auckland.
Three new simulations cover escaping, reset, focus and live counts.
Native browser layout and screen-reader behavior remain unverified.

# 2026-11-30

## 2026-12-18 — Reach global search results with Enter

Press Enter in global search to focus the first matching task title or note.
The shortcut also reopens a retained query after navigating back. With no
matches, focus stays in the field. The shortcut guide and search field
description explain the action. Storage and backups are unchanged.

All 164 tests passed in Node in America/New_York and Pacific/Auckland,
including three new keyboard simulations. Native browser and screen-reader
behavior remains unverified.

## 2026-12-17 — Keep unfinished Quick Add titles during Overview refreshes

Timer completion and updates from another tab no longer erase a title in
progress. A focused field also retains its selection. Failed submissions keep
the text for retry. Successful submission or workspace replacement clears it.
The draft lasts only within Overview. Storage and backups are unchanged.

All 161 tests passed in JavaScriptCore in America/New_York and Pacific/Auckland,
including three new simulations covering refreshes, focus and save retry.
Native keyboard and screen-reader testing remains open.

## 2026-12-16 — Keep global search stable during keyboard composition

Choosing characters in global search now leaves the current view in place until
the text is committed. Background updates use the last applied query for results
and screen-reader announcements. Storage and backup formats are unchanged.

All 158 tests passed in JavaScriptCore in America/New_York and Pacific/Auckland.
The appended event simulation checks cancellation, navigation, duplicate input,
focus, cross-tab updates and absence of storage writes. Native input method and
screen-reader testing remains open.

## 2026-12-15 — Preserve keyboard composition in task and note search

Task and note searches now wait until composition ends before filtering.
This keeps the field in place while choosing characters and avoids announcing
intermediate counts. A duplicate final input event leaves the caret in place.
Storage and backups are unchanged.

All 157 tests passed in JavaScriptCore in America/New_York and Pacific/Auckland.
Two appended event simulations cover interim text, committed text, focus,
caret position, duplicate events and clearing the query. Native IME and
screen-reader behavior still need a browser walkthrough.

## 2026-12-14 — Announce task and note filter counts

Tasks and Notes now update a polite status region outside the workspace so
filtering no longer replaces the live region itself. Visible counts remain in
place. Switching between board and list with the same count stays quiet.
Storage and backups are unchanged.

All 155 tests passed in Node and JavaScriptCore in America/New_York and
Pacific/Auckland. Two appended regressions cover combined filters, empty
results, clearing filters, failed note saves, view switches and navigation.
The tests verify DOM updates. Native screen-reader speech remains unverified.

## 2026-12-13 — Focus the destination after workspace navigation

Opening another workspace view from a link or through browser history moves
focus to the destination's main landmark, so the next Tab enters that view.
Typing into global search keeps focus in the search field as results open.
Open dialogs retain focus during route changes, and a failed note save still
keeps the draft and current view available for retry.

All 153 tests passed in Node and JavaScriptCore in America/New_York and
Pacific/Auckland. Three appended regressions cover destination focus and
same-view events, search and history navigation, and modal focus. The native
browser keyboard and screen-reader walkthrough remains open.

## 2026-12-10 — Focus the note opened from search

Opening a note from global search moves keyboard focus directly to its title
field, so typing or tabbing can resume from the note editor. Opening a result
clears the Notes filters to reveal it. If a pending draft fails to save, the
editor retains the draft and focus so saving can be retried.

All 150 tests passed in JavaScriptCore in America/New_York and Pacific/Auckland.
Three appended regressions cover the focus handoff, filter reset without a
storage write, and failed draft save and retry. The native keyboard and
screen-reader walkthrough remains open.

## 2026-12-08 — Announce global search results

Global search now reports task and note counts in a persistent polite status
region as the query changes, including empty queries and searches with no
matches. The status clears on leaving search and avoids rewriting an unchanged
message on unrelated renders. Focus and visible search results are unchanged.

Validation: all 147 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. The appended browser-boundary regression covers matching,
empty, and no-result queries, navigation, status markup, and no storage writes.
Native browser and screen-reader inspection remains open. Version 1 storage and
backups remain unchanged.

## 2026-12-07 — Keep shortcut guide focus after updates

Closing the keyboard shortcut guide now restores focus to the corresponding
workspace control when a background update replaced its original opener. If
the control is gone, focus falls back to the workspace; connected openers still
receive focus directly. This also supports the guide opened by its keyboard
shortcut while a workspace control has focus.

Validation: all 146 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. Two appended browser-boundary tests cover replaced, connected,
and missing openers and background focus retention. Native browser keyboard and
screen-reader inspection remains open. Storage, version 1 backups, and the
browser-local data policy are unchanged.

## 2026-12-06 — Restore tour focus after workspace updates

When another tab refreshes the workspace while the tour is open, closing the
tour now returns focus to the replacement opener. If that control is gone, focus
moves to the workspace. An unchanged opener retains its existing behavior.
Workspace data, persistence, and backups are unchanged.

Validation: all 144 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. Three appended regressions cover replacement, an unchanged
opener, and the workspace fallback. These use the existing browser boundary;
native keyboard and screen-reader inspection remains open.


- Kept the accessible name of today’s habit toggle stable across check-ins; its existing pressed state communicates completion. This applies on Overview and Habits.
- Added a regression for both states and escaped habit titles. All 137 tests passed in JavaScriptCore in America/New_York and Pacific/Auckland. Native browser keyboard and screen-reader walkthrough remains open. Storage and backups are unchanged.

# Changelog


## 2026-12-05 — Keep quick-add keyboard focus

The Overview quick-add button now retains focus after a successful task submission,
so keyboard users can continue from the same control after the workspace refreshes.
The existing focus-restoration mechanism identifies its replacement by a stable ID.

Validation: all 141 tests passed in JavaScriptCore under America/New_York and
Pacific/Auckland, including an appended submission and focus regression. The
dependency-free browser harness models the render; native keyboard and screen-reader
inspection remains open. Stored data, version 1 backups, and local-only behavior
are unchanged.

## 2026-12-03 — Habit history keyboard focus

Workspace refreshes now return keyboard focus to the same habit history date,
including after an update from another tab. If the habit is removed, focus falls
back to the workspace landmark. Stored data and backup formats are unchanged.

Validation: all 140 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. An appended regression covers cross-tab refresh and removal.
Native browser keyboard and screen-reader inspection remains outstanding.


## 2026-12-01 — Board drag feedback and edit names

Board drag highlighting now stays visible while the pointer moves between a
column and its contents, and clears when a drag ends or a drop occurs. Board
edit buttons identify their action as “Edit task” consistently with other task
views; task titles remain escaped. Keyboard status controls remain available.

Validation: all 139 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. Two appended tests cover drag boundary and cancellation
feedback and escaped board edit names. Native browser drag, keyboard, and
screen-reader inspection remain outstanding. Stored data, version 1 backups,
and the browser-local data policy are unchanged.

## 2026-11-29 — Protect drafts before workspace replacement

Loading samples, starting fresh, or importing a backup now saves a pending note
before asking to replace the workspace. If saving fails, the draft stays open,
replacement stops, and feedback points to backup export. Canceling a later
replacement leaves the saved note intact. The file input resets after selection
so the same backup can be chosen again after a failure. Settings and recovery
backup export remain available.

Validation: all 136 tests passed in JavaScriptCore under America/New_York and
Pacific/Auckland. Two appended regressions exercise failed saves, retry,
cancellation, import, and file selection reset. Native browser keyboard and
screen-reader inspection remains outstanding. Storage version 1 and backup
format remain unchanged.

## 2026-11-28 — Clear task edit button names

Task title buttons in the overview, task list, and global search now announce
“Edit task” along with the task title, making their action clear to screen-reader
users while preserving the visible title and existing editor behavior. Special
characters in titles remain escaped.

Validation: all 134 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. The appended regression covers all three views, escaped titles,
editor opening, and no storage writes. Native browser keyboard and screen-reader
inspection remains open. Stored data and version 1 backups are unchanged.

## 2026-11-24

- Made global search note result names concise for assistive technology: title, folder (or Unfiled), and pin state replace the full body preview in the accessible name. The visible preview and search behavior remain intact.
- Appended a regression covering escaped text, pinned and unfiled notes, visible previews, and no storage writes. All 133 tests passed in JavaScriptCore under America/New_York and Pacific/Auckland. Native browser keyboard and screen-reader inspection remains outstanding. Persistence and backups are unchanged.

## 2026-11-22 — Concise note list names

Note list buttons now have accessible names containing the note title, folder,
and pin state. This keeps potentially long note previews from being read as part
of every button name while preserving visible previews and selection states.
Names escape user text; unfiled notes are identified as such.

Validation: all 132 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. The appended regression covers escaped titles and folders,
pinned and unfiled notes, visible previews, selected state, and no storage writes.
Native browser keyboard and screen-reader inspection remains outstanding.
Persistence, backups, and the browser-local data policy are unchanged.

## 2026-11-21 — Descriptive overview navigation

The overview links to tasks and habits now say “View all tasks” and “View all
habits” so their destinations are clear both visually and when navigating a
list of links. Decorative arrows are hidden from assistive technology. Existing
routes and browser-local workspace data are unchanged.

Validation: all 131 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland, including an appended regression for both links and no storage
writes. Native browser keyboard, screen-reader, and visual inspection remain
outstanding.

## 2026-11-20

- Preserve unsaved note drafts when another tab updates the workspace. Incoming
  changes are retained; concurrent changes or deletion of the edited note produce
  a separate draft note. Failed saves keep the editor available for retry. When
  the incoming workspace is at the 1,000-note limit, saving is blocked and the
  user is directed to export a draft backup before reloading.
- Validation: all 130 tests passed in JavaScriptCore under America/New_York and
  Pacific/Auckland, including four appended cross-tab regressions. The tests use
  a browser boundary harness; native multi-tab and screen-reader behavior were
  not inspected. Version 1 storage and backup formats remain unchanged.

## 2026-11-19 — Restore global search after a failed save

- Fixed global search retaining an unapplied query when a pending note cannot be saved. The previous query and open draft remain in place; a later search retries the save.
- Validation: all 126 tests passed in JavaScriptCore in America/New_York and Pacific/Auckland, including an appended failure-and-retry regression. Native browser keyboard and screen-reader walkthrough remains outstanding. Storage and backup formats are unchanged.

## 2026-11-18 — Preserve note drafts at timer completion

Automatic focus timer completion now saves a pending note before updating the
workspace. If storage rejects the draft, the editor stays intact and completion
waits for a successful retry. The completed session is recorded once after the
save. Existing browser-local storage and version 1 backups are unchanged.

Validation: all 125 tests passed in JavaScriptCore under America/New_York and
Pacific/Auckland. Two appended browser-boundary regressions cover pending
title, body and folder, failed saves, retry and single session recording. Native
keyboard and screen-reader walkthroughs remain outstanding.

## 2026-11-17 — Keep note search consistent after a failed save

When a pending note draft cannot be saved, attempting to change note search
now restores the applied query in the search field. The displayed query and
results remain consistent, the draft stays open, and searching again after
storage recovers saves the draft and applies the new query.

Validation: all 123 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. One appended regression covers a nonempty existing search,
failed save, intact draft and results, and successful retry. Native keyboard
and screen-reader inspection remains outstanding. Stored data, version 1
backups, and the browser-local policy are unchanged.

## 2026-11-16 — Recover unsaved notes when storage fails

JSON workspace backups now include the note draft on screen even if its save
fails. Title, body, folder, identity, and pinning remain in a restorable version 1
backup alongside the rest of the workspace. Download feedback distinguishes this
recovery from a successful browser save; exporting leaves the draft available
for retry. Corrupt storage remains available verbatim, and blocked recovery reads
stop export with guidance rather than creating a misleading empty backup.

Closing or reloading requests the browser's leave-page warning if the final
note save fails. Successful saves and unchanged notes allow normal departure.
Browsers control prompt display; backups remain the reliable recovery option.

Validation: all 122 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. All 118 existing tests are unchanged; four appended regressions
exercise actual export and unload handlers, failed storage writes and retries,
full draft/workspace retention, version 1 normalization, Unicode and multiline
text, empty title/folder handling, no-op writes, local Blob download metadata,
URL cleanup, corrupt raw export, and failed recovery reads. Native browser
downloads/prompts, keyboard, screen-reader, and layout inspection remain
outstanding. Existing persistence, backups, local data policy, relative assets,
responsive styling, and themes are preserved. No dependencies or network calls.

## 2026-11-15 — Skip navigation without leaving the workspace

Fixed Skip to workspace routing to Overview from other views. Activating the
link now focuses the current workspace landmark without changing the hash,
replacing controls, or attempting a save. Search, filters, and unsaved note
fields stay intact. The link retains its native landmark target as a fallback
and uses the existing visible keyboard focus styling.

Validation: all 118 tests passed in JavaScriptCore under America/New_York and
Pacific/Auckland. All 115 existing tests remain unchanged; three appended
regressions cover all six routes, focus transfer and canceled default navigation,
no renders or writes, retained search and note drafts, and accessible link/landmark
markup with focus styles. Tests use the dependency-free browser boundary;
native keyboard, screen-reader, and layout inspection remain outstanding.
Version 1 persistence, stored data, backups, browser-local policy, relative
assets, responsive design, and themes are unchanged. No dependencies or network
calls were added.

## 2026-11-14 — Keep failed note drafts through navigation and retry

Fixed an observed draft-loss path: workspace keyboard shortcuts and global
search no longer replace the note editor after an autosave failure. Sidebar
navigation also stops; hash navigation (including Back/Forward) returns to the
current view without rerendering the draft, including on the resulting hash
event. Title, body, and folder stay available for retry. Pin and delete now stop
if the pending draft cannot be saved, avoiding a follow-up write or confirmation.
A visible Save now control retries the save without requiring another edit or
replacing the focused editor. Successful navigation still saves pending edits.

Validation: all 115 tests passed in JavaScriptCore under America/New_York and
Pacific/Auckland. All 110 existing tests remain unchanged; five appended tests
exercise failed keyboard/sidebar/search navigation, hash rollback and its return
event, pin/delete failure guards, successful navigation/pinning, and explicit
save retry with all fields and backup compatibility. Tests use the existing
dependency-free browser harness; native browser history, keyboard, screen-reader,
and layout inspection remain outstanding. Version 1 persistence, existing stored
data and backups, local URLs, browser-local data policy, responsive CSS, and themes
are preserved. No dependencies or network calls were added.

## 2026-11-13 — Accessible focus timer selection and status

Focus duration buttons now announce their minute lengths and selected state in
a named group. The countdown is labeled Time remaining with timer semantics;
it does not announce every second. A visible summary identifies the mode,
duration, and Ready/Running/Paused state. A persistent atomic polite status
region reports changes without repeated announcements on unrelated renders or
ticks. Completion retains its existing feedback. Failed duration saves now keep
the previous in-memory mode, preventing later renders from showing an unsaved
choice.

Validation: all 110 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. All 105 existing tests are unchanged; five appended regressions
cover accessible selection, timer actions, quiet ticks, restored/completed timers,
failed saves and subsequent renders, and cross-tab state. Validation uses the
existing dependency-free browser harness; native keyboard and screen-reader
inspection remains outstanding. Storage version 1, backups, stored records,
relative URLs, browser-local policy, responsive styling, and themes are preserved.
No dependencies or network calls were added.

## 2026-11-12 — Keep keyboard focus through workspace updates

Workspace updates now return focus to the replacement control instead of leaving
keyboard users at the document body. Timer start, pause, resume, reset, duration
changes, and automatic completion keep a useful keyboard position. Text controls
retain their selection; background updates leave header controls and dialogs alone.
Task and habit editors return focus to their opener after save or cancellation,
including a replacement opener after rendering. When a task is deleted or its
control disappears from the current filters, the workspace receives focus with
a visible theme-aware outline. Failed saves keep the editor focused and available.
Imported record IDs are compared literally rather than interpolated into selectors.

Validation: all 105 tests passed in JavaScriptCore under America/New_York and
Pacific/Auckland. All 98 existing tests remain unchanged; seven appended browser
boundary regressions model detached controls and cover editor save/cancel/delete,
creation, failed writes, timer operations/completion, selection, background updates,
and imported ID punctuation. Native browser keyboard and screen-reader inspection
remains outstanding. Version 1 persistence, backups, stored data, relative assets,
responsive design, and the browser-local policy remain unchanged. No dependencies
or network calls were added.

## 2026-11-11 — Task and focus CSV exports

Download all tasks or all completed focus history as separate CSV files from
Workspace & backups. Exports include every stored record regardless of view
filters or selected week. Task columns retain notes, dates, status, completion
history, and repeat settings; focus history keeps individual session dates and
exact decimal minutes. Breaks and the active timer are excluded. Empty workspaces
produce reports with column headers.

Quoted cells preserve commas, quotes, multiline text, and Unicode; downloads
include a UTF-8 BOM. Formula-like spreadsheet text receives a protective
apostrophe, explained beside the controls. CSV is a spreadsheet report; JSON
workspace backups remain the restore format. Downloads stay local, release their
Blob URLs, and never save workspace data. Unreadable storage blocks misleading
empty CSV exports and directs users to the existing raw JSON recovery backup.
Version 1 persistence, backups, local-only policy, local asset URLs, and existing
responsive appearance remain unchanged. No dependencies or network calls added.

Validation: all 98 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. All 93 existing tests are unchanged. Five appended regressions
cover complete task/recurrence data, CSV escaping, formula protection, decimal
focus minutes, empty reports, backup compatibility, download events, BOM/MIME,
filenames, filter-independent scope, URL cleanup, no storage writes, and corrupt
storage recovery guidance. UI events use the dependency-free harness; native
browser downloads, spreadsheet applications, visual layout, and screen-reader
behavior were not inspected.

## 2026-11-10 — Workspace tour and explicit sample choices

Take an optional five-step tour from Overview or Workspace & backups. Learn
where to plan tasks, track habits, capture notes, focus, find keyboard shortcuts,
and back up browser-local data. Move backward or forward, close at any time,
and replay whenever needed. The native modal has named controls, step-heading
focus, opener restoration, and scrolling on short screens, using the existing
light/dark palette.

New visits begin with an empty workspace. Existing saved workspaces are kept.
The final step offers Export workspace backup, Load sample workspace, Start a
fresh workspace, and Keep workspace & finish. Samples and fresh starts explicitly
confirm replacement of the workspace; canceling or a failed save retains saved
data. Failed recovery resets also retain corruption protection. Successful
replacement resets stale filters and history browsing. Taking the tour never
writes workspace data or changes the current view; no tracking key is stored.
Version 1 backups, storage keys, local URLs, and dependencies are unchanged.

Validation: all 93 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. All 87 existing tests are unchanged. Six appended regressions
cover empty first visits, tour navigation/replay/focus, unchanged records and
timers, replacement confirmation and cancellation, failed-save retry, corrupt
storage recovery, other-tab updates, accessible markup, and responsive styling.
UI events use the dependency-free harness; native browser layout, modal keyboard
trapping, and screen-reader behavior were not inspected.

## 2026-11-08 — Persistent appearance settings

Choose System, Light, or Dark under Appearance in Workspace & backups. System
follows your device automatically; explicit choices persist across reloads.
The dark palette covers every workspace view, dialogs, native form controls,
charts, status messages, and keyboard focus while retaining the responsive layout.
Appearance loads before styles to avoid showing the wrong saved theme first.

The preference stays on this device, separate from version 1 workspace backups.
Changes synchronize across tabs without saving or rerendering workspace data.
Unavailable storage falls back safely; failed preference saves keep the prior
choice and show a retry message. Existing data, backups, local URLs, dependencies,
and the browser-local data policy are unchanged.

Validation: all 87 tests passed in JavaScriptCore under America/New_York and
Pacific/Auckland. All 82 prior tests remain unchanged. Five appended regressions
cover defaults, malformed preferences, persistence, storage failures, cross-tab
updates, settings events, workspace isolation, labeled controls, early loading,
system appearance CSS, native controls, and keyboard focus. Browser behavior was
exercised through the dependency-free harness; native visual layout and
screen-reader behavior were not inspected.

## 2026-11-07 — Monthly repeating tasks

Choose Monthly in the task editor. The schedule keeps its original day of the
month, uses the last day in shorter months, then returns to the original day:
January 31 → February 28 → March 31. Task labels show the scheduled day and
short-month rule. Changing the due date resets that day; other edits keep it.
Undated tasks keep the day they are saved as monthly and advance from their
local completion month. Late tasks advance one occurrence at a time.

Completed history, duplicate prevention, and atomic saves apply through every
completion control. Optional repeatMonthDay metadata survives version 1 backup
restore; malformed schedules are discarded while keeping the task. Existing
storage keys, legacy records, local-only data policy, relative assets, and
dependencies remain unchanged.

Validation: all 82 tests passed in JavaScriptCore in America/New_York and
Pacific/Auckland. All 76 existing tests remain unchanged. Six appended tests
cover month-end recovery, leap/year/DST boundaries, undated/late completion,
backups and malformed metadata, editing/stopping, editor guidance and labels,
all completion paths, failed-write retry, duplicate prevention, task limits,
and calendar overflow. UI handlers were exercised through the dependency-free
browser harness; native browser layout and screen-reader behavior were not
inspected.

## 2026-11-05 — Custom repeating task intervals

Choose Every N days in the task editor and set a whole-day interval from 1 to
365. Schedule labels appear wherever task rows are shown. Completion preserves
the finished task and creates one next occurrence with the same interval and
details, advancing from its due date or today's local date if undated. Late
tasks advance once. Reopening does not create duplicates; edit the next open
task to change or stop repeats. The editor scrolls on short screens.

Invalid intervals leave the editor open with feedback. Failed saves, task limits,
and calendar overflow preserve completion and successor creation together.
Version 1 backups retain optional custom interval metadata; legacy records keep
their shape. Malformed imported custom schedules are dropped while retaining
the task. Storage keys, relative URLs, browser-local data policy, and dependencies
are unchanged. Monthly schedules remain a roadmap follow-up.

Validation: all 76 tests passed in JavaScriptCore under America/New_York and
Pacific/Auckland. All 70 prior tests remain unchanged, with six appended tests
covering calendar boundaries, interval validation, backups, immutable history,
duplicate prevention, schedule edits/cancellation, editor labels and guidance,
all four completion paths, failed-write retry, task limits, and calendar overflow.
UI events were checked with the dependency-free browser harness; native browser
layout and screen-reader behavior were not inspected.

## 2026-11-01 — Daily and weekly repeating tasks

Choose Does not repeat, Daily, or Weekly in the task editor. Repeating tasks
show their schedule in the board, list, overview, and search. Completing one
keeps the completed task and creates the next To do occurrence, preserving its
title, notes, project, priority, and repeat schedule. Due dates advance one day
or one week from the task's due date; undated tasks use the local completion
date. Late tasks advance one occurrence at a time without flooding the board.
Reopening and recompleting does not generate duplicates. Stop future repeats
by editing the next open task. Editor guidance explains these rules.

Checkboxes, status controls, drag/drop, and editor completion share the same
behavior. Completion and successor creation save together; storage failures,
task limits, and unsupported calendar overflow preserve stored data and show
feedback. Optional metadata survives version 1 backup restore while older
records retain their shape. Storage keys, relative URLs, the browser-local data
policy, and dependencies remain unchanged. Monthly/custom schedules are deferred.

Validation: all 70 tests passed in JavaScriptCore, including America/New_York
and Pacific/Auckland time zones. The original 62 tests are unchanged; eight
appended regressions cover calendar boundaries, immutable history and copies,
backup compatibility, duplicate prevention, editing and stopping repeats, limits,
accessible editor markup and labels, every completion path, and failed saves
with retry. UI events use the dependency-free browser harness; visual layout
and native browser/screen-reader interactions were not inspected.

## 2026-10-31 — Weekly focus history

The Focus view now includes Monday–Sunday history with previous/next week
buttons and a This week shortcut. See daily focused-minute bars, a visible
accessible table of daily minutes and session counts, and weekly totals.
Browse through empty weeks back to the earliest session; future weeks are
unavailable and future days show a dash. Empty weeks offer a gentle prompt.
Controls have accessible names, table headers identify rows and columns, and
keyboard focus is restored after browsing, including at navigation limits.
The existing timer and recent-session list stay available.

History uses local calendar arithmetic and existing session records. Browsing
never saves workspace data. Version 1 backups, storage keys, relative assets,
and the browser-local data policy are unchanged. No dependencies or network
calls were added.

Validation: all 62 tests passed in JavaScriptCore, also with America/New_York
and Pacific/Auckland time zones. The 57 existing tests are unchanged; five
appended tests cover aggregation, fractional minutes, empty days and weeks,
future exclusion, calendar boundaries, immutable data and backup compatibility,
focus/break completion, accessible markup, navigation bounds, focus restoration,
and no storage writes. UI checks use the dependency-free browser harness;
visual layout and native browser/screen-reader behavior were not inspected.

## 2026-10-30 — Note folders and focused search

Notes now have an optional autosaved folder, with suggestions from existing
folders and an Unfiled option for older or uncategorized notes. Search titles
and text within Notes, combine search with folder filters, see result counts,
and clear filters with one button. Pinned notes remain first. New notes and
notes opened from global search are revealed even when Notes filters were set.
Folder controls and search have visible labels, selection is exposed to assistive
technology, and filters restore keyboard focus after updating the results.

Pending edits save before filter or note selection changes. Failed saves retain
the draft and show a retry message; saved folders immediately appear in filter
options and suggestions. Folder names are escaped, trimmed, and limited to 60
characters. Optional folders round trip in version 1 backups; old notes remain
compatible without a storage rewrite. No dependencies, network access, storage
key changes, or changes to the browser-local policy were introduced.

Validation: all 57 tests passed in JavaScriptCore, including nine appended
regressions. All 48 existing tests remain unchanged. Coverage includes backup
compatibility and malformed folders, combined filters and ordering, immutable
selection, escaped accessible markup, autosave and pending drafts, failed
writes, note creation/global links, and immediate folder option updates.
Browser event checks use the dependency-free harness; no visual browser
walkthrough was available.

## 2026-10-29 — Keyboard shortcuts and accessible guide

Added Alt + Shift shortcuts (Option + Shift on Mac) for view navigation (1–5),
global search (S), new tasks (T), habits (H), notes (N), and shortcut help (K).
A visible ? button in the top bar opens a native modal guide with an accessible
name and description, key reference, Mac instructions, and Escape guidance.
Closing the guide returns focus to its opener. Navigation focuses the main
workspace; search selects the current query for replacement. Creation reuses
the existing editors, validation, limits, and save behavior.

Shortcuts leave typing and open dialogs undisturbed, ignore key repeats and
composition, and require both modifiers without Ctrl/Command. The guide notes
that browsers and assistive technology may reserve combinations. The local data
policy, storage key, backup version, relative assets, and dependencies are unchanged.

Validation: all 48 tests passed in JavaScriptCore. The original 41 tests remain
unchanged; seven appended tests cover navigation without writes, search focus,
creation and backup compatibility, editing/modal guards, guide focus restoration
and accessible markup, and failed saves. Browser boundary tests exercise actual
app event handlers; no visual or native modal browser walkthrough was available.


## 2026-10-28 — Habit editing and weekly goals

Added habit name editing and weekly targets from one to seven days. Habit
cards show labeled native progress bars, goal-met feedback, and the date range
for the current Monday–Sunday week. Each checked day counts once; future
check-ins do not count toward current progress. Existing daily streaks,
seven-day check-in controls, and full history are preserved. Check-in buttons
regain keyboard focus after updates. Editing keeps the habit identity and
history, and unsuccessful saves leave the editor open.

Version 1 backups and the storage key remain compatible: older habits default
to seven days per week without requiring a rewrite; new backups retain the
optional weeklyTarget field. All data remains in the browser, with local
relative assets and no new dependencies or network access.

Validation: all 41 tests passed using JavaScriptCore. All 32 existing tests
remain unchanged; nine appended tests cover legacy backups, target validation,
immutable editing, history retention, record limits, local calendar boundaries,
weekly progress, escaped editor fields, UI creation/editing, cancellation, and
storage failure. UI event coverage uses a dependency-free browser harness;
visual browser inspection was not available.

## 2026-10-27 — Task list and due-date filters

Added a responsive task list alongside the existing drag/drop board. Switch
views without losing search, priority, project, or due-date filters. New
Overdue, Today, and Overdue & today options show unfinished dated tasks, with
a visible result count and a helpful empty state. List rows support editing,
completion/reopening, and status changes, with project, priority, and due dates.
View buttons expose their selected state, controls are labeled, and focus
returns to the relevant control after changes. Workspace storage, version 1
backups, and the browser-local data policy remain unchanged.

Validation: all 32 tests passed in JavaScriptCore (25 existing tests unchanged
and seven appended regressions). Coverage includes local calendar/leap-year
boundaries, intersecting filters, completion/reopening, immutable selection,
backup round trips, escaped list content, board/list switching, empty results,
and no storage writes from view/filter changes.

## 2026-10-26 — Daylight 1.0

Replaced the daily tiny-project approach with one growing browser app. Added a
personal dashboard, task board, habits, notes, focus timer, global search, local
storage, and backup import/export. Added 25 behavioral regression tests and a
static asset/security/syntax check. Daily improvements are tested before push,
and GitHub Actions tests again before publishing to GitHub Pages.
