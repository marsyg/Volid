import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  FileCodeIcon,
  FolderIcon,
  LayersIcon,
  LucideIcon,
  PaperclipIcon,
} from 'lucide-react';
import { Id } from '../../../../../convex/_generated/dataModel';
import { useFiles, useFolderContent } from '../../hooks/use-file';
import CustomButton from './Button';

type ContextMenuProps = {
  projectId: Id<'projects'>;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  icons?: LucideIcon;
};

export const ContextMenu = ({
  projectId,
  onChange,
  value,
  placeholder = 'Attach Context',
  className,
  icons = PaperclipIcon,
}: ContextMenuProps) => {
  const files = useFiles(projectId);
  const folder = useFolderContent({ projectId });

  const onlyFiles = files?.filter((f) => f.type === 'file') ?? [];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild className={className}>
        <CustomButton name={value ? `Attached` : placeholder} Icon={icons} />
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-52 text-xs" align="start">
        <DropdownMenuItem
          onSelect={() => onChange('Codebase')}
          className="flex items-center gap-2 text-xs cursor-pointer"
        >
          <LayersIcon className="size-3.5 text-muted-foreground" />
          <span>Full Codebase</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onSelect={() => onChange('Current File')}
          className="flex items-center gap-2 text-xs cursor-pointer"
        >
          <FileCodeIcon className="size-3.5 text-muted-foreground" />
          <span>Current Active File</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onSelect={() => onChange('Selection')}
          className="flex items-center gap-2 text-xs cursor-pointer"
        >
          <span className="font-mono text-[11px] text-muted-foreground font-semibold">
            {'{ }'}
          </span>
          <span>Editor Selection</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {onlyFiles.length > 0 && (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="flex items-center gap-2 text-xs cursor-pointer">
              <FileCodeIcon className="size-3.5 text-muted-foreground" />
              <span>Project Files ({onlyFiles.length})</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="max-h-60 overflow-y-auto w-52 text-xs">
              {onlyFiles.map((file) => (
                <DropdownMenuItem
                  key={file._id}
                  onSelect={() => onChange(`file: ${file.name}`)}
                  className="flex items-center gap-2 text-xs cursor-pointer truncate"
                >
                  <FileCodeIcon className="size-3 text-muted-foreground shrink-0" />
                  <span className="truncate">{file.name}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}

        {folder && folder.length > 0 && (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="flex items-center gap-2 text-xs cursor-pointer">
              <FolderIcon className="size-3.5 text-muted-foreground" />
              <span>Project Folders</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="max-h-60 overflow-y-auto w-52 text-xs">
              {folder.map((item) => (
                <DropdownMenuItem
                  key={item._id}
                  onSelect={() => onChange(`folder: ${item.name}`)}
                  className="flex items-center gap-2 text-xs cursor-pointer truncate"
                >
                  <FolderIcon className="size-3 text-muted-foreground shrink-0" />
                  <span className="truncate">{item.name}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
