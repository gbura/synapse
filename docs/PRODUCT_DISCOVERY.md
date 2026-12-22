# Product priorities

Build features around tasks a visitor can finish. Validate each change against the actual application. Keep the existing 3D node design.

## Return to a useful topic · v0.8.1

Open a topic, choose **Save topic**, then reopen it through **Saved** beside Search. Toggle **Saved** in the topic panel to remove it. Saved results support the existing category filter, partial names and keyboard navigation.

Bookmarks live in browser storage on this device. Clearing site data removes them. There is no account or cross-device sync. When storage is unavailable, the panel warns that changes are temporary.

## Understand why topics connect

All ten local edges include a short explanation. The label changes with direction while the explanation stays the same.

## Find a way back

The sticky panel header keeps Back to and Overview available while reading. The global Saved button opens the filtered search dialog directly.

## Explore without a query

Discover offers three routes through the local graph covering math and AI, the biological inspiration for neural networks, and fairness in AI. Each step explains the link to the next topic. A route is an exploration order, not a prerequisite chain. Progress lasts until the visitor exits, leaves the route or reloads.

## Next priority

Define consistent type, spacing, focus states and contrast across search, navigation and topic panels while keeping the current 3D node design.

## Engineering checks

- Save, reload, open from Saved, remove, reload and verify the empty state.
- Combine category and text filters with Saved. Clearing filters should restore the full graph list.
- Confirm cancelling search preserves the current selection. Check keyboard navigation, layout on narrow screens and storage failure handling.
