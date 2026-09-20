'use client';

import {
  PinIcon,
  TerminalSquareIcon,
  XCircleIcon,
  XIcon,
} from 'lucide-react';
import { Fragment } from 'react';
import { FileIcon, FolderIcon } from '@react-symbols/icons/utils';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { useFile, useFiles } from '@/features/projects/hooks/use-file';
import { buildPath, cn } from '@/lib/utils';
import { type Id } from '../../../../convex/_generated/dataModel';
import { useEditorStore } from '../store/useEditorStore';

interface TabItemProps {
  activeId: Id<'files'> | null;
  pinned: boolean;
  tabId: Id<'files'>;
  projectId: Id<'projects'>;
}

const TabItem = ({ activeId, pinned, tabId, projectId }: TabItemProps) => {
  const { closeTab, setActiveTab, openFile } = useEditorStore();
  const file = useFile(tabId, projectId);
  const tabName = file?.name ?? 'file';
  const isActive = activeId === tabId;

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    closeTab(projectId, tabId);
  };

  const handleAuxClick = (e: React.MouseEvent) => {
    // Middle-click to close tab
    if (e.button === 1) {
      e.preventDefault();
      e.stopPropagation();
      closeTab(projectId, tabId);
    }
  };

  const handleDoubleClick = () => {
    // Double click to pin tab
    openFile(projectId, tabId, { pinned: true });
  };

  return (
    <div
      onClick={() => setActiveTab(projectId, tabId)}
      onAuxClick={handleAuxClick}
      onDoubleClick={handleDoubleClick}
      title={tabName}
      className={cn(
        'group flex h-9 shrink-0 items-center gap-1.5 border-r border-border/60 px-3 text-xs select-none transition-colors cursor-pointer',
        isActive
          ? 'border-t-2 border-t-primary bg-background text-foreground font-medium shadow-2xs'
          : 'border-t-2 border-t-transparent text-muted-foreground hover:bg-muted/40 hover:text-foreground',
      )}
    >
      <FileIcon fileName={tabName} className="size-3.5 shrink-0" />
      <span className="truncate max-w-[140px]">{tabName}</span>

      {pinned && <PinIcon className="size-2.5 text-primary shrink-0 ml-0.5" />}

      <button
        type="button"
        onClick={handleClose}
        className={cn(
          'ml-1 rounded-xs p-0.5 hover:bg-accent hover:text-foreground transition-opacity',
          isActive ? 'opacity-70 hover:opacity-100' : 'opacity-0 group-hover:opacity-100',
        )}
        title="Close tab (Middle click)"
      >
        <XIcon className="size-3" />
      </button>
    </div>
  );
};

export const TabBar = ({
  projectId,
}: {
  activeTab?: 'code' | 'preview';
  setActiveTab?: (tab: 'code' | 'preview') => void;
  projectId: Id<'projects'>;
}) => {
  const { tabs, closeAll, toggleTerminal } = useEditorStore();

  const tabBars = tabs.get(projectId)?.openTabs ?? [];
  const activeTabId = tabs.get(projectId)?.activeTabId;
  const files = useFiles(projectId);
  const fileMap = new Map(files?.map((file) => [file._id, file]));

  let path: string[] | undefined;
  if (activeTabId) {
    path = buildPath(activeTabId, fileMap);
  }

  return (
    <div className="flex flex-col border-b border-border/80 bg-sidebar/50">
      {/* Top Tab Bar Row */}
      <div className="flex h-9 items-center justify-between overflow-hidden">
        {/* Scrollable Tabs */}
        <div className="flex flex-1 items-center overflow-x-auto no-scrollbar">
          {tabBars.map((tab) => (
            <TabItem
              key={tab}
              activeId={activeTabId ?? null}
              pinned={false}
              tabId={tab}
              projectId={projectId}
            />
          ))}

          {tabBars.length === 0 && (
            <div className="px-3 text-xs text-muted-foreground italic select-none">
              No files open
            </div>
          )}
        </div>

        {/* Tab Bar Action Controls */}
        <div className="flex items-center gap-0.5 px-2 border-l border-border/60 shrink-0">
          {tabBars.length > 0 && (
            <button
              type="button"
              onClick={() => closeAll(projectId)}
              className="p-1 rounded-sm text-muted-foreground hover:bg-accent/60 hover:text-foreground transition-colors cursor-pointer"
              title="Close all tabs"
            >
              <XCircleIcon className="size-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => toggleTerminal()}
            className="p-1 rounded-sm text-muted-foreground hover:bg-accent/60 hover:text-foreground transition-colors cursor-pointer"
            title="Toggle terminal (Ctrl+`)"
          >
            <TerminalSquareIcon className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Breadcrumbs Bar */}
      {path && path.length > 0 && (
        <div className="flex h-6 items-center border-t border-border/50 bg-background/60 px-3 text-[11px] text-muted-foreground">
          <Breadcrumb>
            <BreadcrumbList className="gap-1 sm:gap-1 text-[11px]">
              {path.map((name, index) => {
                const isLast = index === path.length - 1;
                return (
                  <Fragment key={index}>
                    <BreadcrumbItem className="gap-1">
                      {isLast ? (
                        <BreadcrumbPage className="flex items-center gap-1 font-medium text-foreground">
                          <FileIcon fileName={name} className="size-3 shrink-0" />
                          <span>{name}</span>
                        </BreadcrumbPage>
                      ) : (
                        <span className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors">
                          <FolderIcon folderName={name} className="size-3 shrink-0" />
                          <span>{name}</span>
                        </span>
                      )}
                    </BreadcrumbItem>
                    {!isLast && <BreadcrumbSeparator className="text-muted-foreground/60" />}
                  </Fragment>
                );
              })}
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      )}
    </div>
  );
};
