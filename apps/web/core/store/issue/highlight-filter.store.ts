/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { action, makeObservable, observable } from "mobx";

const STORAGE_KEY = "plane:highlight-filter";

interface PersistedState {
  since: string | null;
  autoUpdateOnRefresh: boolean;
  autoUpdateOffsetSeconds: number;
}

const DEFAULT_AUTO_UPDATE_OFFSET_SECONDS = 5;

export class HighlightFilterStore {
  /**
   * The single source of truth for the highlight filter — issues whose
   * `latest_activity_at` is strictly after this timestamp are highlighted.
   * Null means the filter is off.
   */
  since: string | null = null;
  /** When true, the refresh button advances `since` to (now - offset). */
  autoUpdateOnRefresh: boolean = false;
  /**
   * Number of seconds to subtract from "now" when advancing the threshold.
   * Lets activity that landed during the refetch round-trip stay highlighted
   * instead of falling exactly on the cutoff. User-configurable.
   */
  autoUpdateOffsetSeconds: number = DEFAULT_AUTO_UPDATE_OFFSET_SECONDS;

  constructor() {
    makeObservable(this, {
      since: observable,
      autoUpdateOnRefresh: observable,
      autoUpdateOffsetSeconds: observable,
      setSince: action,
      setAutoUpdateOnRefresh: action,
      setAutoUpdateOffsetSeconds: action,
      rollForwardOnRefresh: action,
    });
    this.loadFromStorage();
  }

  get effectiveSince(): string | null {
    return this.since;
  }

  setSince = (value: string | null): void => {
    this.since = value;
    this.persist();
  };

  setAutoUpdateOnRefresh = (value: boolean): void => {
    this.autoUpdateOnRefresh = value;
    this.persist();
  };

  setAutoUpdateOffsetSeconds = (value: number): void => {
    // Clamp to a sane range — negative is meaningless, very large defeats the purpose.
    const clamped = Math.max(0, Math.min(3600, Math.floor(value || 0)));
    this.autoUpdateOffsetSeconds = clamped;
    this.persist();
  };

  /**
   * Called by the refresh button after a refetch. When `autoUpdateOnRefresh`
   * is on, advance `since` to (now - offset).
   */
  rollForwardOnRefresh = (): void => {
    if (!this.autoUpdateOnRefresh) return;
    const next = new Date(Date.now() - this.autoUpdateOffsetSeconds * 1000).toISOString();
    this.setSince(next);
  };

  private persist(): void {
    if (typeof window === "undefined") return;
    try {
      const data: PersistedState = {
        since: this.since,
        autoUpdateOnRefresh: this.autoUpdateOnRefresh,
        autoUpdateOffsetSeconds: this.autoUpdateOffsetSeconds,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage errors (quota, disabled, etc.)
    }
  }

  private loadFromStorage(): void {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw) as Partial<PersistedState>;
      if (typeof data.since === "string" || data.since === null) {
        this.since = data.since ?? null;
      }
      if (typeof data.autoUpdateOnRefresh === "boolean") {
        this.autoUpdateOnRefresh = data.autoUpdateOnRefresh;
      }
      if (typeof data.autoUpdateOffsetSeconds === "number" && Number.isFinite(data.autoUpdateOffsetSeconds)) {
        this.autoUpdateOffsetSeconds = Math.max(0, Math.min(3600, Math.floor(data.autoUpdateOffsetSeconds)));
      }
    } catch {
      // corrupt storage; ignore
    }
  }
}

export const highlightFilterStore = new HighlightFilterStore();
