import { scopedThreadKey, scopeThreadRef } from "@t3tools/client-runtime/environment";
import type { ScopedThreadRef, ThreadId } from "@t3tools/contracts";
import { useNavigate } from "@tanstack/react-router";
import { useGT } from "gt-react";
import { Maximize2Icon, XIcon } from "lucide-react";

import type { SideChatParentPanel } from "~/lib/sideChatPane";
import { threadSurface } from "../../rightPanelStore";
import { useQuietThreadShell } from "../../state/entities";
import { buildThreadRouteParams } from "../../threadRoutes";
import { useUiStateStore } from "../../uiStateStore";
import { Button } from "../ui/button";
import SideThreadPane from "./SideThreadPane";

export function chatGridDimensions(cellCount: number): { columns: number; rows: number } {
  const columns = cellCount <= 1 ? 1 : cellCount <= 4 ? 2 : 3;
  return { columns, rows: Math.ceil(cellCount / columns) };
}

export function ChatGridCell(props: {
  readonly hostRef: ScopedThreadRef;
  readonly threadId: ThreadId;
  readonly parentPanel: SideChatParentPanel;
}) {
  const { hostRef, threadId } = props;
  const gt = useGT();
  const navigate = useNavigate();
  const threadRef = scopeThreadRef(hostRef.environmentId, threadId);
  const shell = useQuietThreadShell(threadRef);
  const close = () =>
    useUiStateStore.getState().removeChatGridThread(scopedThreadKey(hostRef), threadId);
  return (
    <div
      data-chat-grid-cell={threadId}
      className="flex min-h-0 min-w-0 flex-col overflow-hidden bg-background"
    >
      <div className="flex h-9 shrink-0 items-center gap-1 border-b border-border pr-1 pl-3">
        <h2 className="min-w-0 flex-1 truncate text-xs font-medium">
          {shell?.title ?? gt("Chat")}
        </h2>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={gt("Open this chat full size")}
          onClick={() => {
            close();
            void navigate({
              to: "/$environmentId/$threadId",
              params: buildThreadRouteParams(threadRef),
            });
          }}
        >
          <Maximize2Icon />
        </Button>
        <Button variant="ghost" size="icon-xs" aria-label={gt("Close this pane")} onClick={close}>
          <XIcon />
        </Button>
      </div>
      <div className="min-h-0 flex-1">
        <SideThreadPane
          parentRef={hostRef}
          surface={threadSurface(threadId)}
          parentPanel={props.parentPanel}
          onClose={close}
        />
      </div>
    </div>
  );
}
