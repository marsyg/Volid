'use client';

import {
  AlertTriangleIcon,
  CheckIcon,
  FileCodeIcon,
  TerminalSquareIcon,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { FileIcon } from '@react-symbols/icons/utils';
import type { Id } from '../../../../convex/_generated/dataModel';
import { useFile, useUpdateFile, useFiles } from '../../projects/hooks/use-file';
import { useEditorStore } from '../store/useEditorStore';
import { CodeEditor } from './code-editor';
import { getContainer } from '@/lib/webcontainer';
import { getFilePath } from '@/lib/buildTree';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';

const DEBOUNCE_MS = 1200;

export const EditorView = ({ projectId }: { projectId: Id<'projects'> }) => {
  const { tabs, setIsQuickOpenBoxOpen, setTerminal } = useEditorStore();
  const activeTabId = tabs.get(projectId)?.activeTabId;

  const activeFile = useFile(activeTabId ?? undefined, projectId);
  const updateFile = useUpdateFile();
  const allFiles = useFiles(projectId);

  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });
  const [selectedChars, setSelectedChars] = useState(0);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isActiveFileBinary = activeFile && activeFile.storageID;
  const isActiveFileText = activeFile && !activeFile.storageID;

  // Cleanup pending debounced updates on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const getLanguageLabel = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'ts':
        return 'TypeScript';
      case 'tsx':
        return 'TypeScript React';
      case 'js':
        return 'JavaScript';
      case 'jsx':
        return 'JavaScript React';
      case 'json':
        return 'JSON';
      case 'css':
        return 'CSS';
      case 'html':
        return 'HTML';
      case 'md':
      case 'mdx':
        return 'Markdown';
      case 'py':
        return 'Python';
      case 'sh':
      case 'bash':
        return 'Shell';
      case 'yaml':
      case 'yml':
        return 'YAML';
      case 'sql':
        return 'SQL';
      default:
        return 'Plain Text';
    }
  };

  return (
    <div className="h-full flex flex-col bg-background overflow-hidden">
      <div className="flex-1 min-h-0 relative">
        {/* Empty State / Welcome Screen */}
        {!activeFile && (
          <div className="size-full flex flex-col items-center justify-center p-6 text-center select-none">
            <div className="flex flex-col items-center max-w-sm gap-4">
              <div className="relative p-3.5 rounded-2xl bg-secondary/60 border border-border/80 shadow-md">
                <Image
                  src="/logo-alt.svg"
                  alt="Volid"
                  width={42}
                  height={42}
                  className="opacity-90 dark:invert"
                />
              </div>

              <div>
                <h3 className="text-base font-semibold text-foreground tracking-tight">
                  Volid Code Editor
                </h3>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  Fast, in-browser development environment powered by WebContainers and AI.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 mt-1">
                <Button
                  size="sm"
                  onClick={() => setIsQuickOpenBoxOpen(true)}
                  className="h-8 text-xs gap-1.5 cursor-pointer shadow-xs"
                >
                  <FileCodeIcon className="size-3.5" />
                  <span>Open File</span>
                  <Kbd className="bg-primary-foreground/20 text-primary-foreground text-[10px] px-1 py-0.2">
                    ⌘P
                  </Kbd>
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setTerminal(true)}
                  className="h-8 text-xs gap-1.5 cursor-pointer"
                >
                  <TerminalSquareIcon className="size-3.5" />
                  <span>Terminal</span>
                  <Kbd className="text-[10px] px-1 py-0.2">Ctrl+`</Kbd>
                </Button>
              </div>

              {/* Keyboard Shortcuts Cheat Sheet */}
              <div className="mt-4 w-full rounded-lg border border-border/70 bg-card/60 p-3 text-left">
                <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Keyboard Shortcuts
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Quick open file</span>
                    <div className="flex items-center gap-1">
                      <Kbd className="text-[10px]">⌘</Kbd>
                      <Kbd className="text-[10px]">P</Kbd>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Toggle terminal</span>
                    <div className="flex items-center gap-1">
                      <Kbd className="text-[10px]">Ctrl</Kbd>
                      <Kbd className="text-[10px]">`</Kbd>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Jump to project</span>
                    <div className="flex items-center gap-1">
                      <Kbd className="text-[10px]">⌘</Kbd>
                      <Kbd className="text-[10px]">K</Kbd>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Global workspace search</span>
                    <div className="flex items-center gap-1">
                      <Kbd className="text-[10px]">⇧</Kbd>
                      <Kbd className="text-[10px]">⌘</Kbd>
                      <Kbd className="text-[10px]">F</Kbd>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Text Code Editor */}
        {isActiveFileText && (
          <CodeEditor
            key={activeFile._id}
            fileName={activeFile.name}
            intailValue={activeFile.content}
            onCursorChange={setCursorPos}
            onSelectionChange={setSelectedChars}
            onChange={(content: string) => {
              setSaveStatus('saving');

              if (allFiles && activeFile) {
                const path = getFilePath(allFiles, activeFile._id);
                if (path) {
                  getContainer().then((container) => {
                    container.fs.writeFile(path, content);
                  });
                }
              }

              if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
              }

              timeoutRef.current = setTimeout(() => {
                updateFile({ fileId: activeFile._id, content });
                setSaveStatus('saved');
              }, DEBOUNCE_MS);
            }}
          />
        )}

        {/* Binary File Notice */}
        {isActiveFileBinary && (
          <div className="size-full flex items-center justify-center p-6">
            <div className="flex flex-col items-center gap-3 max-w-sm text-center p-6 rounded-xl border border-border/80 bg-card">
              <AlertTriangleIcon className="size-8 text-amber-500" />
              <h4 className="text-sm font-semibold text-foreground">Binary File Detected</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                <span className="font-medium text-foreground">{activeFile.name}</span> cannot be
                displayed directly in the code editor because it is binary or encoded in an
                unsupported format.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Editor Status Bar */}
      {activeFile && (
        <div className="h-6.5 shrink-0 border-t border-border/70 bg-sidebar/90 px-3 flex items-center justify-between text-[11px] font-mono text-muted-foreground select-none">
          {/* Left: File info & Cursor */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-foreground/90 font-sans">
              <FileIcon fileName={activeFile.name} className="size-3.5 shrink-0" />
              <span className="font-medium text-[11.5px] truncate max-w-[160px]">
                {activeFile.name}
              </span>
            </div>

            <span className="text-border">|</span>

            <span>
              Ln {cursorPos.line}, Col {cursorPos.col}
            </span>

            {selectedChars > 0 && (
              <span className="text-primary font-medium">({selectedChars} selected)</span>
            )}
          </div>

          {/* Right: Encoding, Indentation, Language & Save status */}
          <div className="flex items-center gap-3">
            <span>Spaces: 2</span>
            <span>UTF-8</span>
            <span className="text-foreground/80">{getLanguageLabel(activeFile.name)}</span>

            <span className="text-border">|</span>

            <div className="flex items-center gap-1">
              {saveStatus === 'saved' ? (
                <>
                  <CheckIcon className="size-3 text-emerald-500" />
                  <span className="text-emerald-500 text-[10.5px]">Saved</span>
                </>
              ) : (
                <>
                  <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                  <span className="text-amber-500 text-[10.5px]">Saving...</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
