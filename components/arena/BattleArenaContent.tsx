"use client";

import { useMemo, useCallback } from "react";
import { type OnMount } from "@monaco-editor/react";
import { BattleHeader } from "./BattleHeader";
import { SidebarPanel } from "./SidebarPanel";
import { EditorPanel } from "./EditorPanel";
import { PreviewPanel } from "./PreviewPanel";
import { SuccessDialog } from "./SuccessDialog";
import { BottomTabsPanel } from "./BottomTabsPanel";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import { lockedCode } from "@/lib/battleDrafts";
import { buildFileTree } from "@/lib/fileUtils";
import { getLanguageFromFilename } from "@/lib/utils";
import { useIsNarrow } from "@/hooks/useIsNarrow";
import { useBattle } from "@/hooks/useBattle";
import { hasDevServer } from "@/lib/content/types";
import { LAYOUT } from "@/lib/config/constants";
import { ErrorToast } from "@/components/ui/error-toast";

/**
 * Battle Arena Content - Main arena UI
 * Consumes BattleContext for all state and actions
 */
export function BattleArenaContent() {
  const {
    challenge,
    fileContents,
    activeFile,
    setActiveFile,
    updateFileContent,
    createFile,
    deleteFile,
    renameFile,
    runTests,
    isRunning,
    isEnvReady,
    previewUrl,
    iframeKey,
    refreshPreview,
    setTerminal,
    testOutput,
    reviewData,
    attemptCount,
    setMonacoInstance,
    activeBottomTab,
    setActiveBottomTab,
    source,
    resetCode,
    isSuccessOpen,
    closeSuccess,
    isVersusMode,
  } = useBattle();

  const isNarrow = useIsNarrow();

  // Build the tree structure efficiently
  const fileTree = useMemo(() => {
    // Boilerplate marked hidden stays out of the way
    return buildFileTree(
      Object.keys(fileContents).filter((path) => !challenge?.files[path]?.hidden)
    );
  }, [fileContents, challenge]);

  const lockedPaths = useMemo(
    () => Object.keys(lockedCode(challenge?.files ?? {})),
    [challenge]
  );

  // Handle user typing
  const handleCodeChange = useCallback(
    (newContent: string | undefined) => {
      if (newContent === undefined) return;
      updateFileContent(activeFile, newContent);
    },
    [activeFile, updateFileContent]
  );

  // Capture Monaco instance on mount
  const handleEditorDidMount: OnMount = useCallback(
    (_editor, monaco) => {
      setMonacoInstance(monaco);
    },
    [setMonacoInstance]
  );

  const isCurrentFileReadOnly = challenge?.files[activeFile]?.readOnly || false;

  if (!challenge) return null;

  return (
    <main className="flex h-screen flex-col bg-zinc-950 text-white">
      <ErrorToast />
      <SuccessDialog
        challengeId={challenge.id}
        isDaily={source?.startsWith("daily") ?? false}
        isOpen={isSuccessOpen}
        onClose={closeSuccess}
      />
      <BattleHeader
        challengeTitle={challenge.title}
        onRunTests={runTests}
        isRunning={isRunning}
        disabled={!isEnvReady || isRunning}
        onReset={resetCode}
        showBack={!isVersusMode}
      />

      {/* Side by side, or stacked on phones. The key resets the panel sizes. */}
      <ResizablePanelGroup
        key={isNarrow ? "stacked" : "columns"}
        direction={isNarrow ? "vertical" : "horizontal"}
        className="flex-1 min-h-0"
      >
        <ResizablePanel
          defaultSize={isNarrow ? 30 : LAYOUT.SIDEBAR_DEFAULT_SIZE}
          minSize={LAYOUT.SIDEBAR_MIN_SIZE}
          maxSize={isNarrow ? 70 : LAYOUT.SIDEBAR_MAX_SIZE}
        >
          <SidebarPanel
            challenge={challenge}
            showHints={!isVersusMode}
            fileTree={fileTree}
            lockedPaths={lockedPaths}
            activeFile={activeFile}
            onSelectFile={setActiveFile}
            onCreateFile={createFile}
            onDelete={deleteFile}
            onRename={renameFile}
          />
        </ResizablePanel>

        <ResizableHandle withHandle={isNarrow} className="bg-zinc-800" />

        <ResizablePanel
          defaultSize={isNarrow ? 35 : LAYOUT.EDITOR_DEFAULT_SIZE}
          minSize={isNarrow ? 10 : LAYOUT.EDITOR_MIN_SIZE}
        >
          <EditorPanel
            activeFile={activeFile}
            content={fileContents[activeFile] || ""}
            language={getLanguageFromFilename(activeFile)}
            readOnly={isCurrentFileReadOnly}
            onChange={handleCodeChange}
            onMount={handleEditorDidMount}
          />
        </ResizablePanel>

        <ResizableHandle
          withHandle
          className="bg-zinc-800 hover:bg-zinc-700 transition-colors"
        />

        <ResizablePanel
          defaultSize={isNarrow ? 35 : LAYOUT.PREVIEW_DEFAULT_SIZE}
          minSize={LAYOUT.PREVIEW_MIN_SIZE}
        >
          <ResizablePanelGroup
            direction={isNarrow ? "horizontal" : "vertical"}
            className="h-full"
          >
            <ResizablePanel
              defaultSize={LAYOUT.BOTTOM_PANEL_DEFAULT_SIZE}
              minSize={LAYOUT.BOTTOM_PANEL_MIN_SIZE}
            >
              <PreviewPanel
                hasPreview={hasDevServer(challenge.files)}
                previewUrl={previewUrl}
                iframeKey={iframeKey}
                onRefresh={refreshPreview}
              />
            </ResizablePanel>

            <ResizableHandle className="bg-zinc-800 hover:bg-zinc-700 transition-colors" />

            <ResizablePanel
              defaultSize={LAYOUT.BOTTOM_PANEL_DEFAULT_SIZE}
              minSize={LAYOUT.BOTTOM_PANEL_MIN_SIZE}
            >
              <BottomTabsPanel
                activeTab={activeBottomTab}
                onTabChange={setActiveBottomTab}
                onTerminalReady={setTerminal}
                files={fileContents}
                testOutput={testOutput}
                reviewData={reviewData}
                attemptCount={attemptCount}
                challengeId={challenge.id}
                source={source}
              />
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </main>
  );
}
