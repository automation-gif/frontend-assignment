import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Theme } from "@/hooks/useTheme";

interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
  showLabel?: boolean;
}

export function ThemeToggle({
  theme,
  onToggle,
  showLabel = false,
}: ThemeToggleProps) {
  const isDark = theme === "dark";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size={showLabel ? "sm" : "icon"}
          onClick={onToggle}
          aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
          className="shrink-0"
        >
          {isDark ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-muted-foreground" />
          )}
          {showLabel && (
            <span className="text-xs">{isDark ? "Light" : "Dark"}</span>
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        Switch to {isDark ? "light" : "dark"} theme
      </TooltipContent>
    </Tooltip>
  );
}
