import type { ScopedThreadRef, ThreadId } from "@t3tools/contracts";
import { threadContextRecord } from "@t3tools/shared/composerContextReferences";

export type ThreadContextDropRef = ScopedThreadRef & { readonly title?: string };

export function droppedThreadContextRecord(
  ref: ThreadContextDropRef,
  shell: { readonly title: string } | null,
) {
  const title = ref.title ?? shell?.title;
  return title === undefined ? null : threadContextRecord(ref, title);
}

export type ThreadDropAction =
  | { readonly kind: "panel"; readonly host: ScopedThreadRef; readonly threadId: ThreadId }
  | { readonly kind: "navigate"; readonly threadRef: ScopedThreadRef };

export function resolveThreadDropAction(
  openThread: ScopedThreadRef | null,
  dropped: ScopedThreadRef,
): ThreadDropAction {
  if (
    openThread !== null &&
    openThread.environmentId === dropped.environmentId &&
    openThread.threadId !== dropped.threadId
  ) {
    return { kind: "panel", host: openThread, threadId: dropped.threadId };
  }
  return { kind: "navigate", threadRef: dropped };
}
