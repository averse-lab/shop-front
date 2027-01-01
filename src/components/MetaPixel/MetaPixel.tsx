"use client";

import { FC, useEffect } from "react";

import { usePathname } from "next/navigation";

import { clearCampaignTags, storePendingCampaignTags } from "@lib/campaign-tags";
import { useConsent } from "@lib/hooks";
import { revokePixelConsent, trackPixelEvent } from "@lib/meta-pixel";

export const MetaPixel: FC = () => {
  const consent = useConsent();
  const pathname = usePathname();

  useEffect(() => {
    if (consent === "granted") {
      storePendingCampaignTags();
      trackPixelEvent("PageView");
    } else {
      revokePixelConsent();
      clearCampaignTags();
    }
  }, [consent, pathname]);

  return null;
};
