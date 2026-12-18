import { FlaskConical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { DemoStateMode } from "@/types/work";

interface DemoStateControlProps {
  mode: DemoStateMode;
  onModeChange: (mode: DemoStateMode) => void;
}

const MODE_META: Record<
  DemoStateMode,
  { label: string; countLabel: string; description: string }
> = {
  normal: {
    label: "Normal",
    countLabel: "50",
    description: "Original assignment dataset (50 items)",
  },
  empty: {
    label: "Empty",
    countLabel: "0",
    description: "Zero items to test empty state handling",
  },
  overloaded: {
    label: "Overloaded",
    countLabel: "250",
    description: "5× deterministic stress dataset (250 items)",
  },
};

export function DemoStateControl({
  mode,
  onModeChange,
}: DemoStateControlProps) {
  const current = MODE_META[mode];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 text-xs font-normal"
          aria-label="Demo dataset state switcher"
        >
          <FlaskConical className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="hidden sm:inline text-muted-foreground">Demo:</span>
          <span className="font-medium">{current.label}</span>
          <Badge variant="muted" className="px-1.5 py-0 font-mono text-[10px]">
            {current.countLabel}
          </Badge>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Demo Dataset State</span>
          <span className="font-mono text-[10px] font-normal uppercase tracking-wider text-muted-foreground">
            Testing Only
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          value={mode}
          onValueChange={(value) => onModeChange(value as DemoStateMode)}
        >
          {(Object.keys(MODE_META) as DemoStateMode[]).map((key) => {
            const meta = MODE_META[key];
            const selected = mode === key;
            return (
              <DropdownMenuRadioItem
                key={key}
                value={key}
                onSelect={() => onModeChange(key)}
                className="relative flex cursor-pointer items-start gap-2.5 rounded-sm px-2.5 py-2 text-left text-sm outline-none hover:bg-accent focus:bg-accent"
              >
                <span
                  className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                    selected ? "bg-foreground" : "bg-border"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-foreground">
                      {meta.label}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {meta.countLabel} jobs
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                    {meta.description}
                  </p>
                </div>
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
