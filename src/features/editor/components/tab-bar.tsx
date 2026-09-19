import { Maximize2, PinIcon, XIcon } from 'lucide-react';
import { Fragment } from 'react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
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
const TabItem = ({
  activeId,
  pinned,
  tabId,
  projectId,
}: TabItemProps) => {
  const { closeTab, setActiveTab } = useEditorStore();
  const file = useFile(tabId, projectId);
  const tabName = file?.name;
  const isActive = activeId === tabId;
  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    closeTab(projectId, tabId);
  };
  return (
    <div
      onClick={() => {
        setActiveTab(projectId, tabId);
      }}
      className={cn('flex group items-center cursor-pointer px-2 py-1 text-xs border-r border-border/40 hover:bg-muted/60 transition-colors', { 'bg-muted text-foreground font-medium': isActive, 'text-muted-foreground': !isActive })}
    >
      <div className="flex items-center gap-1.5">
        <span>{tabName}</span>
        <XIcon
          onClick={handleClose}
          className="size-3.5 p-0.5 rounded-sm opacity-0 group-hover:opacity-100 hover:bg-accent hover:text-foreground transition-opacity"
        />
        {pinned && <PinIcon className="size-2.5 text-muted-foreground" />}
      </div>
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
  const { tabs } = useEditorStore();

  const tabBars = tabs.get(projectId)?.openTabs;
  const activeTabId = tabs.get(projectId)?.activeTabId;
  const files = useFiles(projectId);
  const fileMap = new Map(files?.map((file) => [file._id, file]));
  let path;
  if (activeTabId) {
    path = buildPath(activeTabId, fileMap);
  }

  return (
    <div className="flex  flex-col">
      <div className="flex flex-row  ">
        {tabBars?.map((tab, index) => (
          <TabItem
            key={index}
            activeId={activeTabId ?? null}
            pinned={false}
            tabId={tab}
            projectId={projectId}
          />
        ))}
        <div className="ml-auto flex items-center gap-1 rounded-sm p-1 m-1.5 hover:bg-gray-500">
          <Maximize2 className="ml-auto  size-3.5" />
        </div>
      </div>

      {path && (
        <div className="flex  bg-muted border-b items-center gap-2">
          <Breadcrumb className="m-1">
            <BreadcrumbList>
              {path.map((name, index) => {
                const isLast = index === path.length - 1;
                return (
                  <Fragment key={index}>
                    <BreadcrumbItem>
                      {isLast ? (
                        <BreadcrumbPage>{name}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink href="#">{name}</BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                    {!isLast && <BreadcrumbSeparator />}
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
