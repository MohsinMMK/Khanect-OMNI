import { useState, useRef, useEffect } from "react";
import { PaperPlaneRight, Robot, Trash, X } from "@/components/icons/phosphor";
import { cn } from "@khanect/ui";
import { useParams } from "@tanstack/react-router";
import { useAiStream } from "../../lib/data-layer/ai-hooks";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import { ChatMessage } from "./ChatMessage";
import { StreamingContent } from "./StreamingContent";
import { useRightSidebarDrawer } from "../shell/RightSidebarDrawer";

export function AssistantSidebar() {
  const { closeDrawer } = useRightSidebarDrawer();
  const params = useParams({ strict: false }) as Record<string, string>;
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const runtime = useRef(createWebRuntime()).current;
  const { messages, isStreaming, currentContent, currentToolCalls, generate, clear } = useAiStream({
    runtime,
  });

  // Auto-scroll to bottom on new messages or streaming content
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, currentContent, currentToolCalls]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    const query = input.trim();
    setInput("");

    // Inject current route context (e.g., patientId if on a patient page)
    const context: Record<string, any> = {};
    if (params.id) {
      context.patientId = params.id;
    }

    void generate(query, undefined, context);
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
            <Robot size={18} weight="fill" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Clinical Assistant</h3>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">
              Genkit AI
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={clear}
            className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
            title="Clear history"
          >
            <Trash size={16} />
          </button>
          <button
            onClick={closeDrawer}
            className="p-1.5 text-muted-foreground hover:bg-muted rounded-md transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Message Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-2 scroll-smooth">
        {messages.length === 0 && !isStreaming && (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="p-4 bg-muted rounded-full">
              <Robot size={32} className="text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">How can I help you today?</p>
              <p className="text-xs text-muted-foreground">
                I can help with patient records, scheduling, or clinical triage.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2 w-full pt-4">
              {[
                "Summarize patient history",
                "Check available slots for Dr. Sharma",
                "Start a new triage assessment",
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() =>
                    generate(suggestion, undefined, params.id ? { patientId: params.id } : {})
                  }
                  className="text-xs text-left p-2.5 border rounded-lg hover:bg-muted transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <ChatMessage key={i} message={msg} />
        ))}

        <StreamingContent
          content={currentContent}
          toolCalls={currentToolCalls}
          isStreaming={isStreaming}
        />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isStreaming}
            placeholder="Type your message..."
            className={cn(
              "w-full pl-4 pr-12 py-3 bg-muted/50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all",
              isStreaming && "opacity-50 cursor-not-allowed",
            )}
          />
          <button
            type="submit"
            disabled={!input.trim() || isStreaming}
            className={cn(
              "absolute right-2 top-1.5 p-1.5 bg-primary text-primary-foreground rounded-lg shadow-sm transition-all",
              !input.trim() || isStreaming
                ? "opacity-50 scale-95"
                : "hover:scale-105 active:scale-95",
            )}
          >
            <PaperPlaneRight size={18} weight="fill" />
          </button>
        </form>
        <p className="text-[10px] text-center text-muted-foreground mt-3">
          AI may provide inaccurate info. Verify clinical decisions.
        </p>
      </div>
    </div>
  );
}
