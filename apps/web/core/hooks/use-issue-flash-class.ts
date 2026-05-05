/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import type { TIssue } from "@plane/types";
import { useUser } from "@/hooks/store/user";
import { highlightFilterStore } from "@/store/issue/highlight-filter.store";

const isAfter = (timestamp: string | null | undefined, since: string): boolean => !!timestamp && timestamp > since;

/**
 * Returns the CSS class to apply to an issue block based on the active
 * highlight filter:
 *   - "issue-flash-mine" — issue had user activity since the threshold, by current user
 *   - "issue-flash"      — issue had user activity since the threshold, by another user
 *   - undefined          — filter disabled, no activity, or never had any activity
 *
 * Source of truth is **strictly** `latest_activity_at` (server-annotated max
 * of IssueActivity.created_at). We deliberately do NOT fall back to
 * `updated_at`: Django's `auto_now=True` bumps it on every save, including
 * framework-internal saves (subscription syncing, retrieval side-effects,
 * etc.) that have no user-visible meaning. Issues with no activity ever
 * recorded simply never light up — that's correct since "highlight what
 * changed" has no meaning if nothing was tracked.
 *
 * Must be called from an `observer` component to react to store changes.
 */
export const useIssueFlashClass = (issue: TIssue | undefined): string | undefined => {
  const { data: currentUser } = useUser();
  const since = highlightFilterStore.effectiveSince;
  if (!issue || !since) return undefined;

  if (!isAfter(issue.latest_activity_at, since)) return undefined;

  return issue.created_by === currentUser?.id ? "issue-flash-mine" : "issue-flash";
};
