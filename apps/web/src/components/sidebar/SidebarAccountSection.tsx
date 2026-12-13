import { useGT } from "gt-react";
import { SearchIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "~/lib/utils";
import { ProviderInstanceIcon } from "../chat/ProviderInstanceIcon";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../ui/tooltip";
import { SidebarInput } from "../ui/sidebar";
import { LimitWindows } from "../usage/UsageLimits";
import { useEnvironmentProviders } from "../../state/environments";
import { resolveSidebarAccountUsage } from "../Sidebar.logic";
import type { SidebarProviderEntry } from "./SidebarThreadRow";

export function SidebarAccountSection(props: {
  entry: SidebarProviderEntry;
  threadCount: number;
  open: boolean;
  onToggle: (accountId: string) => void;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  children: ReactNode;
}) {
  const { entry, open } = props;
  const gt = useGT();
  const providersByEnvironment = useEnvironmentProviders();
  const usage = open
    ? resolveSidebarAccountUsage(entry.instanceId, providersByEnvironment.values())
    : null;
  const header = (
    <button
      type="button"
      data-sidebar-account-id={entry.instanceId}
      aria-pressed={open}
      data-focused={open || undefined}
      onClick={() => props.onToggle(entry.instanceId)}
      className={cn(
        "flex h-8 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md px-2 text-left text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        open
          ? "bg-sidebar-row-active text-sidebar-foreground ring-1 ring-inset ring-sidebar-border/70"
          : "text-sidebar-muted-foreground hover:bg-sidebar-row-hover hover:text-sidebar-foreground",
      )}
    >
      <ProviderInstanceIcon
        driverKind={entry.driverKind}
        displayName={entry.displayName}
        accentColor={entry.accentColor}
        acpRegistryAgentId={entry.acpRegistryAgentId}
        acpRegistryIconUrl={entry.acpRegistryIconUrl}
        className="size-4 shrink-0"
        iconClassName="size-4"
      />
      <span className="min-w-0 flex-1 truncate">{entry.displayName}</span>
      <span className="shrink-0 tabular-nums opacity-70">{props.threadCount}</span>
    </button>
  );
  return (
    <li data-sidebar-account-section={entry.instanceId} className="list-none">
      <Tooltip>
        <TooltipTrigger render={header} />
        <TooltipPopup side="bottom">{entry.displayName}</TooltipPopup>
      </Tooltip>
      {open && usage?.usageLimits && usage.usageLimits.windows.length > 0 ? (
        <div data-sidebar-account-usage={entry.instanceId} className="px-2 pt-1 pb-2">
          <LimitWindows
            stacked
            driver={usage.driver}
            accentColor={entry.accentColor}
            windows={usage.usageLimits.windows}
            now={Date.parse(usage.usageLimits.checkedAt)}
          />
        </div>
      ) : null}
      {open ? (
        <div className="flex h-7 items-center gap-2 rounded-md px-2 text-xs text-sidebar-muted-foreground focus-within:bg-sidebar-row-hover focus-within:text-sidebar-foreground focus-within:ring-1 focus-within:ring-inset focus-within:ring-ring/70">
          <SearchIcon className="size-3.5 shrink-0 text-(--sidebar-icon-color)" />
          <SidebarInput
            nativeInput
            type="search"
            data-sidebar-account-search={entry.instanceId}
            value={props.searchQuery}
            onChange={(event) => props.onSearchQueryChange(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") props.onSearchQueryChange("");
            }}
            placeholder={gt("Search {account} chats", { account: entry.displayName })}
            aria-label={gt("Search {account} chats", { account: entry.displayName })}
            className="h-7 min-w-0 flex-1"
          />
        </div>
      ) : null}
      {open ? (
        <ul role="presentation" className="flex flex-col gap-px">
          {props.children}
        </ul>
      ) : null}
    </li>
  );
}
