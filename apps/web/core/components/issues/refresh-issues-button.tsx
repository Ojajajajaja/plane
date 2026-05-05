/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { useState } from "react";
import { observer } from "mobx-react";
import { RefreshCw } from "lucide-react";
// plane imports
import { useTranslation } from "@plane/i18n";
import { IconButton } from "@plane/propel/icon-button";
import { Tooltip } from "@plane/propel/tooltip";
import { EIssuesStoreType } from "@plane/types";
import { cn } from "@plane/utils";
// hooks
import { usePlatformOS } from "@/hooks/use-platform-os";
// store
import { highlightFilterStore } from "@/store/issue/highlight-filter.store";
import { newIssuesStore } from "@/store/issue/new-issues.store";

const SKELETON_MIN_DURATION_MS = 1000;
const COOLDOWN_MS = 3000;

type Props = {
  storeType: EIssuesStoreType;
  /** Provided by the parent header — wraps the right fetch call (signatures differ across stores). */
  refetch: () => Promise<unknown>;
};

export const RefreshIssuesButton = observer(function RefreshIssuesButton({ storeType: _storeType, refetch }: Props) {
  const { isMobile } = usePlatformOS();
  const { t } = useTranslation();
  const [isOnCooldown, setIsOnCooldown] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const handleClick = async () => {
    if (isOnCooldown) return;
    setIsOnCooldown(true);
    setIsFetching(true);
    newIssuesStore.setRefreshing(true);
    const clickedAt = Date.now();
    try {
      const minDuration = new Promise<void>((resolve) => setTimeout(resolve, SKELETON_MIN_DURATION_MS));
      await Promise.all([refetch(), minDuration]);
      highlightFilterStore.rollForwardOnRefresh();
    } finally {
      newIssuesStore.setRefreshing(false);
      setIsFetching(false);
      const remaining = Math.max(0, COOLDOWN_MS - (Date.now() - clickedAt));
      setTimeout(() => setIsOnCooldown(false), remaining);
    }
  };

  return (
    <Tooltip isMobile={isMobile} tooltipContent={t("common.refresh") ?? "Refresh"} position="bottom">
      <IconButton
        variant="tertiary"
        size="lg"
        onClick={handleClick}
        loading={isOnCooldown}
        disabled={isOnCooldown}
        aria-label="Refresh issues"
        icon={RefreshCw}
        iconClassName={cn({ "animate-spin": isFetching })}
      />
    </Tooltip>
  );
});
