/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { action, makeObservable, observable } from "mobx";

/**
 * Tiny UI-state store for the manual refresh flow. Owns only the in-flight
 * "refreshing" flag, read by IssueLayoutHOC to keep the skeleton visible
 * for at least the minimum duration enforced by the refresh button.
 */
export class NewIssuesStore {
  isRefreshing: boolean = false;

  constructor() {
    makeObservable(this, {
      isRefreshing: observable,
      setRefreshing: action,
    });
  }

  setRefreshing = (value: boolean): void => {
    this.isRefreshing = value;
  };
}

export const newIssuesStore = new NewIssuesStore();
