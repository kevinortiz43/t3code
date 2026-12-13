import { EnvironmentId, ThreadId } from "@t3tools/contracts";
import { threadContextRecord } from "@t3tools/shared/composerContextReferences";
import { describe, expect, it } from "vite-plus/test";
import { droppedThreadContextRecord, resolveThreadDropAction } from "./threadContextDrop.logic";

describe("droppedThreadContextRecord", () => {
  it.each([null, { title: "Cached title" }])(
    "uses the search result title even when the sidebar shell is %s",
    (shell) => {
      const ref = {
        environmentId: EnvironmentId.make("remote"),
        threadId: ThreadId.make("search-result"),
        title: "Search result",
      };
      expect(droppedThreadContextRecord(ref, shell)).toEqual(threadContextRecord(ref, ref.title));
    },
  );

  it("uses the sidebar title for a drag without search metadata", () => {
    const ref = {
      environmentId: EnvironmentId.make("local"),
      threadId: ThreadId.make("sidebar-thread"),
    };
    expect(droppedThreadContextRecord(ref, { title: "Sidebar thread" })).toEqual(
      threadContextRecord(ref, "Sidebar thread"),
    );
    expect(droppedThreadContextRecord(ref, null)).toBeNull();
  });
});

describe("resolveThreadDropAction", () => {
  const local = EnvironmentId.make("local");
  const open = { environmentId: local, threadId: ThreadId.make("open") };
  const dropped = { environmentId: local, threadId: ThreadId.make("dropped") };

  it("opens a sidebar thread dropped on the chat beside the current thread", () => {
    expect(resolveThreadDropAction(open, dropped)).toEqual({
      kind: "panel",
      host: open,
      threadId: dropped.threadId,
    });
    const remote = { environmentId: EnvironmentId.make("remote"), threadId: dropped.threadId };
    expect(resolveThreadDropAction(open, remote)).toEqual({ kind: "navigate", threadRef: remote });
    expect(resolveThreadDropAction(open, open)).toEqual({ kind: "navigate", threadRef: open });
  });

  it("opens a dropped thread on the main screen when no chat is open", () => {
    expect(resolveThreadDropAction(null, dropped)).toEqual({
      kind: "navigate",
      threadRef: dropped,
    });
  });
});
