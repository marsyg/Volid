import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import CustomButton from './Button';
import { LucideIcon } from 'lucide-react';

type Option = {
  value: string;
  label: string;
};

type CustomSelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  className?: string;
  icons?: LucideIcon;
};

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder,
  className,
  icons,
}: CustomSelectProps) {
  const currentLabel =
    options.find((opt) => opt.value === value || opt.label === value)?.label ??
    value ??
    placeholder ??
    '';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild className={className}>
        <CustomButton name={currentLabel} Icon={icons} />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-48 text-xs" align="start">
        {options.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onSelect={() => onChange(option.value)}
            className="flex items-center justify-between text-xs cursor-pointer py-1.5"
          >
            <span>{option.label}</span>
            {(value === option.value || value === option.label) && (
              <span className="size-1.5 rounded-full bg-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
