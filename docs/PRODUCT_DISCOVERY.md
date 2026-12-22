# Product priorities

Build features around tasks a visitor can finish. Validate each change against the actual application. Keep the existing 3D node design.

## Return to a useful topic · v0.8.1

Open a topic, choose **Save topic**, then reopen it through **Search → Saved**. Toggle **Saved** in the topic panel to remove it. Saved results support the existing category filter, partial names and keyboard navigation.

Bookmarks live in browser storage on this device. Clearing site data removes them. There is no account or cross-device sync. When storage is unavailable, the panel warns that changes are temporary.

## Next priorities

1. **Understand why two topics connect.** Start with Neural Networks and Linear Algebra. The current panel says “Depends on”. Add one concrete explanation per relation and show the same factual meaning from either direction. For example, a neural network layer multiplies a vector of inputs by a matrix of weights.
2. **Find a way back.** Make saved topics, the previous topic and the overview easy to distinguish on desktop and mobile. Consider recent topics separately from intentional saves.
3. **Explore without a query.** Offer a starting topic and a short route through related ideas. Preserve manual exploration and avoid treating every relationship as a prerequisite.

## Engineering checks

- Save, reload, open from Saved, remove, reload and verify the empty state.
- Combine category and text filters with Saved. Clearing filters should restore the full graph list.
- Confirm cancelling search preserves the current selection. Check keyboard navigation, layout on narrow screens and storage failure handling.
