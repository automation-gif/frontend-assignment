import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { ResolvedOwner } from "@/types/work";

interface OwnerAvatarsProps {
  owners: ResolvedOwner[];
  showNames?: boolean;
  size?: "sm" | "md";
}

export function OwnerAvatars({
  owners,
  showNames = false,
  size = "sm",
}: OwnerAvatarsProps) {
  if (!owners.length) {
    return <span className="text-xs text-muted-foreground">Unassigned</span>;
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {owners.map((owner) => (
        <Tooltip key={owner.initials}>
          <TooltipTrigger asChild>
            <div
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 text-foreground transition-colors hover:bg-accent",
                size === "sm" ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-0.5 text-xs",
                !owner.isKnown && "border-dashed text-muted-foreground",
              )}
            >
              <span className="font-mono text-[10px] font-medium tracking-tight">
                {owner.initials}
              </span>
              {showNames && (
                <span className="truncate max-w-[110px] font-normal text-muted-foreground">
                  {owner.isKnown ? owner.name.split(" ")[0] : "Unknown"}
                </span>
              )}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p className="font-medium text-foreground">{owner.name}</p>
            <p className="text-[11px] text-muted-foreground">{owner.role}</p>
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
