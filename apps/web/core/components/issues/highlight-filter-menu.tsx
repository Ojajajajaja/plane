/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { observer } from "mobx-react";
import { ChevronDown } from "lucide-react";
// plane imports
import { IconButton } from "@plane/propel/icon-button";
import { Popover } from "@plane/propel/popover";
import { cn } from "@plane/utils";
// store
import { highlightFilterStore } from "@/store/issue/highlight-filter.store";

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Convert an ISO timestamp ⇄ the `datetime-local` input format. */
const toLocalInputValue = (iso: string | null): string => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

const fromLocalInputValue = (value: string): string | null => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};

export const HighlightFilterMenu = observer(function HighlightFilterMenu() {
  const { since } = highlightFilterStore;
  const isActive = !!since;

  return (
    <Popover>
      <Popover.Button
        render={
          <IconButton
            variant={isActive ? "primary" : "tertiary"}
            size="lg"
            icon={ChevronDown}
            aria-label="Highlight filter settings"
          />
        }
      />
      <Popover.Panel side="bottom" align="end" className="z-[99999]" positionerClassName="z-[99999]">
        <div className="w-80 rounded-md border border-subtle bg-layer-1 p-3 text-13 shadow-raised-200">
          <div className="mb-2 font-medium">Highlight changes since</div>
          <p className="mb-3 text-12 text-tertiary">
            Issues with activity after this date will be highlighted. Clear to turn off.
          </p>
          <input
            id="highlight-since"
            type="datetime-local"
            value={toLocalInputValue(since)}
            onChange={(e) => highlightFilterStore.setSince(fromLocalInputValue(e.target.value))}
            className="w-full rounded-sm border border-subtle bg-layer-2 px-2 py-1.5 text-13 text-primary outline-none focus:border-accent-strong"
          />
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-12 text-secondary">
            <input
              type="checkbox"
              checked={highlightFilterStore.autoUpdateOnRefresh}
              onChange={(e) => highlightFilterStore.setAutoUpdateOnRefresh(e.target.checked)}
              className="accent-accent-primary h-3.5 w-3.5 cursor-pointer"
            />
            <span>Advance on refresh</span>
          </label>
          <div
            className={cn("mt-2 ml-5.5 flex items-center gap-2 text-11 transition-opacity", {
              "opacity-40": !highlightFilterStore.autoUpdateOnRefresh,
            })}
          >
            <span className="text-tertiary">Roll back</span>
            <input
              type="number"
              min={0}
              max={3600}
              value={highlightFilterStore.autoUpdateOffsetSeconds}
              disabled={!highlightFilterStore.autoUpdateOnRefresh}
              onChange={(e) => highlightFilterStore.setAutoUpdateOffsetSeconds(Number(e.target.value))}
              className="w-16 rounded-sm border border-subtle bg-layer-2 px-2 py-0.5 text-12 text-primary outline-none focus:border-accent-strong disabled:cursor-not-allowed"
            />
            <span className="text-tertiary">seconds before "now"</span>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => highlightFilterStore.setSince(null)}
              className={cn("rounded-sm px-2 py-1 text-12 hover:bg-layer-1-hover", {
                "text-tertiary": !isActive,
                "text-secondary": isActive,
              })}
              disabled={!isActive}
            >
              Clear filter
            </button>
            <button
              type="button"
              onClick={() => highlightFilterStore.setSince(new Date().toISOString())}
              className="rounded-sm px-2 py-1 text-12 text-secondary hover:bg-layer-1-hover"
            >
              Set to now
            </button>
          </div>
        </div>
      </Popover.Panel>
    </Popover>
  );
});
