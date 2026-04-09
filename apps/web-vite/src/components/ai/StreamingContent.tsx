import { cn } from "@khanect/ui";
import { Robot, Spinner, Wrench } from "@/components/icons/phosphor";
import type { AiToolCall } from "@khanect/data-layer";

interface StreamingContentProps {
  content: string;
  toolCalls: AiToolCall[];
  isStreaming: boolean;
}

export function StreamingContent({ content, toolCalls, isStreaming }: StreamingContentProps) {
  if (!isStreaming && !content && toolCalls.length === 0) return null;

  return (
    <div className="flex w-full gap-3 mb-4 justify-start">
      <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
        {isStreaming && content === "" && toolCalls.length === 0 ? (
          <Spinner className="animate-spin" size={18} />
        ) : (
          <Robot size={18} />
        )}
      </div>

      <div className="flex flex-col max-w-[85%] gap-2">
        {content && (
          <div className="px-4 py-2 rounded-2xl text-sm leading-relaxed bg-muted text-foreground rounded-tl-none">
            {content}
            {isStreaming && (
              <span className="inline-block w-1.5 h-4 ml-1 bg-primary/40 animate-pulse align-middle" />
            )}
          </div>
        )}

        {toolCalls.length > 0 && (
          <div className="flex flex-wrap gap-2 px-1">
            {toolCalls.map((tool, i) => (
              <div
                key={i}
                className={cn(
                  "flex items-center gap-1.5 px-2 py-1 border rounded-md text-[10px] font-medium transition-colors",
                  !tool.result && !tool.error
                    ? "bg-primary/5 border-primary/20 text-primary animate-pulse"
                    : "bg-background border-border text-muted-foreground",
                )}
              >
                {!tool.result && !tool.error ? (
                  <Spinner className="animate-spin" size={10} />
                ) : (
                  <Wrench size={10} />
                )}
                <span>
                  {!tool.result && !tool.error
                    ? `Using: ${tool.tool_name}...`
                    : `Completed: ${tool.tool_name}`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
