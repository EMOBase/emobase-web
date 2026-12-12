import React, { useEffect, useState } from "react";
import { twMerge } from "tailwind-merge";
import {
  SidebarHeader,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { SidebarProps } from "./types";
import genomicsService, { type VersionItem } from "@/utils/services/genomics";
import { useVersionStore } from "@/states/versionStore";
import { withVersionOverride } from "@/utils/version";
import { Icon } from "@/components/ui/icon";
import { iconData } from "@/utils/constants/icon";
import ChristmasHat from "@/components/common/ChristmasHat";

const isChristmasHoliday = (date: Date) => {
  const month = date.getMonth();
  const day = date.getDate();

  return (month === 11 && day >= 24) || (month === 0 && day <= 6);
};

const CustomSidebarHeader: React.FC<SidebarProps> = ({
  siteTitle,
  logoUrl,
  logoIcon,
  forceCollapsed,
}) => {
  const { state } = useSidebar();
  const [availableVersions, setAvailableVersions] = useState<VersionItem[]>([]);
  const [versionsLoading, setVersionsLoading] = useState(true);
  const [showChristmasHat, setShowChristmasHat] = useState(false);
  const { selectedVersion, setSelectedVersion, hydrateFromCookie } =
    useVersionStore();

  useEffect(() => {
    hydrateFromCookie();
  }, []);

  useEffect(() => {
    setShowChristmasHat(isChristmasHoliday(new Date()));
  }, []);

  const isLogoCollapsed = forceCollapsed || state === "collapsed";

  const handleVersionChange = (version: string) => {
    setSelectedVersion(version);
    // Selecting a version is explicit, so replace any temporary version from
    // a shared link with the new saved preference.
    const url = new URL(window.location.href);
    url.searchParams.delete("version");
    window.location.assign(`${url.pathname}${url.search}${url.hash}`);
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const { fetchPublicVersions } = genomicsService();
        const versions = await fetchPublicVersions();
        if (cancelled) return;
        setAvailableVersions(versions);
        if (versions.length === 0) return;

        const { selectedVersion, setSelectedVersion } =
          useVersionStore.getState();
        const stillValid =
          selectedVersion && versions.some((v) => v.name === selectedVersion);

        if (!stillValid) {
          // Stale cookie: drop it (mirror the server's validation), then show
          // the default in the UI without persisting a cookie the user didn't pick.
          if (selectedVersion) setSelectedVersion(null);
          const defaultVer = versions.find((v) => v.isDefault) ?? versions[0];
          setSelectedVersion(defaultVer.name, { persist: false });
        }
      } catch {
        if (!cancelled) setAvailableVersions([]);
      } finally {
        if (!cancelled) setVersionsLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SidebarHeader>
      <div className="relative flex items-center justify-end gap-3 min-h-11">
        <div
          className={twMerge(
            "absolute left-0 w-full flex items-center gap-3 transition-opacity duration-200",
            state === "collapsed" && !forceCollapsed
              ? "opacity-0 invisible"
              : "opacity-100 visible",
          )}
        >
          <a
            href={withVersionOverride("/")}
            className={twMerge(
              "sidebar-logo relative inline-flex shrink-0 cursor-pointer",
              isLogoCollapsed && "[&_#logo]:size-8 [&_#logo]:rounded-lg",
            )}
          >
            {logoUrl ? (
              <div
                id="logo"
                className="size-10 flex items-center justify-center shadow-lg shadow-primary-light/20 text-white rounded-[0.7rem] overflow-hidden"
              >
                <img
                  src={logoUrl}
                  alt="Logo"
                  className="w-full h-full object-contain"
                />
              </div>
            ) : (
              <div
                id="logo"
                className="size-10 mustard-gradient flex items-center justify-center shadow-lg shadow-primary-light/20 text-white rounded-xl overflow-hidden"
              >
                <Icon
                  name={
                    logoIcon && iconData[`${logoIcon}-500`]
                      ? logoIcon
                      : "pest_control"
                  }
                  className="text-xl"
                />
              </div>
            )}
            {showChristmasHat && <ChristmasHat />}
          </a>
          <div
            className={twMerge(
              "flex-1 flex flex-col transition-all duration-200",
              forceCollapsed
                ? "w-0 overflow-hidden opacity-0 invisible"
                : "w-auto opacity-100 visible",
            )}
          >
            <h1 className="text-sidebar-title text-xl font-bold leading-tight tracking-tight font-display text-nowrap">
              {siteTitle}
            </h1>
            <div className="flex items-center gap-1 min-h-[1.25rem]">
              {versionsLoading ? (
                <span className="text-sidebar-muted text-xs font-normal">
                  Loading...
                </span>
              ) : availableVersions.length > 0 ? (
                <Select
                  value={selectedVersion ?? undefined}
                  onValueChange={handleVersionChange}
                >
                  <SelectTrigger
                    size="sm"
                    className="h-auto border-none bg-transparent !px-0 !py-0 text-sidebar-muted text-xs font-normal shadow-none hover:text-sidebar-foreground transition-colors [&_svg]:hidden"
                  >
                    <SelectValue placeholder="Select version" />
                  </SelectTrigger>
                  <SelectContent align="start" sideOffset={4}>
                    {availableVersions.map((v) => (
                      <SelectItem key={v.id} value={v.name} className="text-xs">
                        {v.name}
                        {v.isDefault ? " (default)" : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <span className="text-sidebar-muted text-xs font-normal">
                  No versions
                </span>
              )}
            </div>
          </div>
        </div>
        {!forceCollapsed && (
          <SidebarTrigger className="relative z-1 -right-2 group-data-[collapsible=icon]:right-0 group-data-[collapsible=icon]:left-[3px]" />
        )}
      </div>
    </SidebarHeader>
  );
};

export default CustomSidebarHeader;
