import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error:", error, info.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
        <Card className="w-full max-w-md p-8 text-center space-y-4">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-serif text-2xl font-normal text-foreground">
              Something went wrong
            </h1>
            <p className="text-sm text-muted-foreground">
              The workspace ran into an unexpected display error. Reload to restore
              your queue.
            </p>
          </div>
          {this.state.error?.message && (
            <pre className="max-h-28 overflow-auto rounded-md border border-border bg-muted/60 p-2.5 text-left font-mono text-[11px] text-muted-foreground whitespace-pre-wrap break-words">
              {this.state.error.message}
            </pre>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <Button type="button" variant="outline" onClick={this.handleReset}>
              Try again
            </Button>
            <Button type="button" onClick={this.handleReload}>
              <RefreshCw className="h-4 w-4" />
              <span>Reload workspace</span>
            </Button>
          </div>
        </Card>
      </div>
    );
  }
}
