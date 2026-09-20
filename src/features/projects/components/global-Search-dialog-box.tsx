'use client';

import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandGroup,
  CommandItem,
  CommandEmpty,
} from '@/components/ui/command';
import { useFiles } from '../hooks/use-file';
import { Id } from '../../../../convex/_generated/dataModel';
import { useEditorStore } from '@/features/editor/store/useEditorStore';
import { FileIcon } from '@react-symbols/icons/utils';
import { buildPath } from '@/lib/utils';

export const GlobalSearchDialogBox = ({ projectId }: { projectId: Id<'projects'> }) => {
  const files = useFiles(projectId);
  const isOpen = useEditorStore((state) => state.isQuickOpenBoxOpen);
  const setIsOpen = useEditorStore((state) => state.setIsQuickOpenBoxOpen);
  const openFile = useEditorStore((state) => state.openFile);

  const fileMap = new Map(files?.map((file) => [file._id, file]));
  const onlyFiles = files?.filter((file) => file.type === 'file') ?? [];

  return (
    <CommandDialog open={isOpen} onOpenChange={setIsOpen}>
      <CommandInput placeholder="Search files by name or path..." />
      <CommandList className="max-h-80 overflow-y-auto">
        <CommandEmpty>No matching files found.</CommandEmpty>
        <CommandGroup heading={`Files (${onlyFiles.length})`}>
          {onlyFiles.map((file) => {
            const pathParts = buildPath(file._id, fileMap);
            const displayPath = pathParts.length > 1 ? pathParts.slice(0, -1).join('/') : '';

            return (
              <CommandItem
                key={file._id}
                value={`${file.name} ${displayPath}`}
                onSelect={() => {
                  openFile(projectId, file._id, { pinned: true });
                  setIsOpen(false);
                }}
                className="flex items-center justify-between gap-2 px-3 py-2 cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FileIcon fileName={file.name} className="size-4 shrink-0" />
                  <span className="font-medium text-xs text-foreground truncate">{file.name}</span>
                </div>

                {displayPath && (
                  <span className="text-[11px] font-mono text-muted-foreground truncate max-w-[200px]">
                    {displayPath}
                  </span>
                )}
              </CommandItem>
            );
          })}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
};
