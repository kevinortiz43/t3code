import { useNavigate } from "@tanstack/react-router";
import { T } from "gt-react";
import { useRef, type ComponentProps } from "react";

import { cn } from "~/lib/utils";
import { useThreadRouteRef } from "../../hooks/useThreadRouteTarget";
import { scopedThreadKey } from "@t3tools/client-runtime/environment";
import { useUiStateStore } from "../../uiStateStore";
import { buildThreadRouteParams } from "../../threadRoutes";
import { SidebarInset } from "../ui/sidebar";
import { threadContextDropTargetProps, useThreadContextDrop } from "./threadContextDrag";
import { resolveThreadDropAction } from "./threadContextDrop.logic";

export function ThreadDropInset({ children, ...props }: ComponentProps<typeof SidebarInset>) {
  const ref = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const openThread = useThreadRouteRef();
  useThreadContextDrop(
    ref,
    openThread?.environmentId ?? null,
    openThread?.threadId ?? "",
    (refs) => {
      const dropped = refs[0];
      if (dropped === undefined || openThread === null) return;
      
      // If dropping the same thread, ignore it
      if (dropped.environmentId === openThread.environmentId && dropped.threadId === openThread.threadId) {
        return;
      }
      
      // Always add to grid for same environment
      if (dropped.environmentId === openThread.environmentId) {
        useUiStateStore.getState().addChatGridThread(scopedThreadKey(openThread), dropped.threadId);
        return;
      }
      
      // Different environment: navigate
      void navigate({
        to: "/$environmentId/$threadId",
        params: buildThreadRouteParams(dropped),
      });
    },
  );
  return (
    <SidebarInset
      ref={ref}
      {...threadContextDropTargetProps()}
      {...props}
      className={cn("group/thread-drop", props.className)}
    >
      {children}
      <div
        data-thread-drop-target
        className="pointer-events-none absolute inset-0 z-50 hidden items-center justify-center bg-primary/10 text-sm font-medium text-primary ring-2 ring-inset ring-primary/60 group-data-[thread-context-over]/thread-drop:flex"
      >
        <T>Drop to add this chat to the grid</T>
      </div>
    </SidebarInset>
  );
}
