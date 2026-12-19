# App Studio

Open Guide/index.html to explore this project. Maintain its content in Guide/design.js.
Keep this Guide usable offline. Preserve the project's own instructions, local
drafts, stable IDs, reviewer decisions and unrelated edits.

Use the floating bar on any topic to prepare a request. Open **+** for quick requests or to edit them. Enter or the up arrow prepares a draft for review. The field clears and the request stays under **+** with its original topic. Use **Review draft** to reopen the proposal, **Edit copy** to start another request or **Dismiss** to remove the saved copy. **Build it** prepares a separate draft for implementation after review. Shift + Enter adds a line. When offline, copy the prepared prompt into the project chat.

## Discovery

Read the actual project, its tests, manifests and delivery scripts. Follow the
main user journey between screens, including empty, loading, denied and failed
states. Explain what someone can do and how they know it worked. Treat the
generated checks as unverified until exercised. Keep platform-specific behavior
separate where it differs. Avoid real customer data, credentials and production
writes. Never run project scripts simply because the Guide was opened.

## Proposal and build

For a proposal, edit only the Guide. Capture the request, alternatives, impact,
open decisions and acceptance checks in a Proposed entry. Wait for the reviewer
to select a direction. For “Build it”, implement just the reviewed scope, run
relevant checks in isolation and update the linked entry. Cite exact outcomes,
failed or skipped checks and environment limits. Preserve prior evidence and
label stale screenshots. A build alone does not establish runtime behavior.

## Product Guide format 3

Keep the window.APP_GUIDE assignment and project id. The overview uses name, intro,
overview and accent. Design an introduction with useful links to the core paths.
Order chapters separately from entries. Each chapter has a title and an ordered
topics array of primary entry IDs. Its first topic is the landing page for searches
by chapter name. Share a primary topic by ID only where someone would start the
same task in either place. Give secondary actions a primary parent ID instead of a
sidebar placement. Primary topics use an empty parent. Avoid orphaned entries.

Choose an icon for every chapter and topic. Use a name from the navIcons
catalog in guide.js. Match the symbol at the destination's main navigation
control. Check alternate layouts and roles separately. Use only the name in
the icon field. The reader supplies the offline artwork.

Each entry has a stable lowercase id, title, summary, parent, search keywords,
related entry IDs, routes, content, checks and inspected relative source filenames.
Keep source paths and verification notes in Developer details. Preserve existing
media and evidence. Use local relative media paths with labels.

Use goals for natural searches that describe the action and the result in
the user's own words. Pair the action and object in a single phrase. Include
alternatives to the menu label. Distinguish checking the state of your request
from deciding someone else's request. Reserve a goal for the page that
completes it. Keep the independent questions separate.

For web projects, inventory.features records additional outcomes with a source
and target. Retain the cited source on the page explaining the outcome. When
moving a feature, check the implementation before updating the destination.
Preserve coverage of inventory.routes including redirects and nested paths.

The tasks array records independent search checks against the original product.
Each query should open the expected target first and explain its outcome. Review
the cited source when a feature changes. Preserve the independence of these tests.
Do not copy questions into search, relax checks or redirect a target to hide a
miss. Inspect the actual destination and fix missing coverage or ambiguous language.

The overview and content fields are inert HTML fragments. Use headings below h1,
paragraphs, lists, tables, figures, internal #id links, native details and summary.
Use grid, example, callout, steps, timeline, flow, compare and metrics as needed.
For tabs or a sequence use a div with that class and at least two details children
starting with summary. A sequence adds Previous and Next for progressive examples. Do not add scripts, styles, event attributes,
external resources or confidential data. Choose presentation for the feature.
Preserve evidence and distinguish plans from observed behavior.

Open the Guide offline at desktop and phone widths. Check the overview, search
using everyday terms, links, scroll position, keyboard, page controls, local
drafts and the proposal handoff. Sending and approving work are separate actions.
