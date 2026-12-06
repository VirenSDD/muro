"use client";

import { createContext, use, useCallback, useState, useTransition, type ReactNode } from "react";
import type { ActionState } from "../../../../_server/ActionState";

interface EditorActions {
  postId: string;
  isSaving: boolean;
  lastError: string | null;
  run: (action: () => Promise<ActionState>) => Promise<ActionState>;
}

const EditorActionsContext = createContext<EditorActions | null>(null);

export function EditorActionsProvider({ postId, children }: { postId: string; children: ReactNode }) {
  const [isSaving, startSaving] = useTransition();
  const [lastError, setLastError] = useState<string | null>(null);

  const run = useCallback(
    (action: () => Promise<ActionState>) =>
      new Promise<ActionState>((resolve) => {
        startSaving(async () => {
          const outcome = await action();
          setLastError(outcome.error);
          resolve(outcome);
        });
      }),
    [],
  );

  return <EditorActionsContext value={{ postId, isSaving, lastError, run }}>{children}</EditorActionsContext>;
}

export function useEditorActions(): EditorActions {
  const actions = use(EditorActionsContext);
  if (!actions) {
    throw new Error("useEditorActions must be used inside EditorActionsProvider");
  }
  return actions;
}
