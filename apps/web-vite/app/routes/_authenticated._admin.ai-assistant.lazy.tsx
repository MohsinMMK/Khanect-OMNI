import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { queryAiServerFn } from "../lib/server-fns/ai";
import { Input, Button, Spinner, Badge, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@khanect/ui";
import { PaperPlaneRight, ClipboardText, Check, Trash, Brain, CalendarCheck, Users, TrendUp, Shield } from "@/components/icons/phosphor";
import { useState, useRef, useEffect, useCallback } from "react";

export const Route = createLazyFileRoute("/_authenticated/_admin/ai-assistant")({
  component: AIAssistantPage,
  pendingComponent: ContentSkeleton,
});

interface Message {
  role: "user" | "assistant";
  content: string;
}

const PROMPT_TEMPLATES = [
  { label: "Bed occupancy", icon: CalendarCheck, prompt: "What is the current bed occupancy rate across all wards?" },
  { label: "Staff on duty", icon: Users, prompt: "How many staff members are currently on duty?" },
  { label: "Revenue today", icon: TrendUp, prompt: "What is today's total revenue and payment collection status?" },
  { label: "Compliance check", icon: Shield, prompt: "Are there any pending compliance or audit issues?" },
  { label: "General help", icon: Brain, prompt: "How can I optimize patient discharge workflows?" },
];

function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hello! I'm your AI assistant. How can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change or loading state changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMessage: Message = { role: "user", content: trimmed };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setError(null);
    setIsLoading(true);

    try {
      const response = await queryAiServerFn({
        data: {
          query: trimmed,
          context: { source: "admin_ai_assistant" },
          session_id: sessionId,
        },
      });

      setSessionId(response.session_id);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: response.content },
      ]);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to get AI response";
      setError(message);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I encountered an error processing your request. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, sessionId]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = useCallback(async (content: string, index: number) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(index);
    } catch {
      // clipboard fallback silently ignored
    }
  }, []);

  const handleClear = useCallback(() => {
    setMessages([
      { role: "assistant", content: "Hello! I'm your AI assistant. How can I help you today?" },
    ]);
    setSessionId(undefined);
    setError(null);
    setClearDialogOpen(false);
  }, []);

  return (
    <div className="flex flex-col gap-6 p-6 h-[calc(100vh-4rem)]">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">AI Assistant</h1>
        <p className="text-muted-foreground mt-1">
          Ask questions and get help from the AI assistant
        </p>
      </div>

      {/* Prompt template chips */}
      <div className="flex flex-wrap gap-2">
        {PROMPT_TEMPLATES.map((t) => {
          const Icon = t.icon;
          return (
            <Badge
              key={t.label}
              variant="outline"
              className="cursor-pointer gap-1.5 py-1.5 hover:bg-muted transition-colors"
              onClick={() => { setInput(t.prompt); }}
            >
              <Icon className="size-3.5" />
              {t.label}
            </Badge>
          );
        })}
      </div>

      <div className="flex flex-1 flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b px-4 py-2">
          <span className="text-xs text-muted-foreground">{messages.length - 1} messages</span>
          {messages.length > 1 && (
            <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground hover:text-destructive" onClick={() => setClearDialogOpen(true)}>
              <Trash className="size-3" />
              Clear
            </Button>
          )}
        </div>
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-4 py-2 ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                {message.role === "assistant" && index > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy(message.content, index)}
                    className="mt-1 h-auto px-0 py-0 text-xs text-muted-foreground hover:text-foreground gap-1"
                    aria-label="Copy response"
                  >
                    {copiedId === index ? <Check className="size-3" /> : <ClipboardText className="size-3" />}
                    {copiedId === index ? "Copied" : "Copy"}
                  </Button>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="flex items-center gap-2 rounded-lg bg-muted px-4 py-2">
                <Spinner className="size-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Thinking...</span>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="mx-4 mb-2 rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="flex items-center gap-2 border-t p-4">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            className="flex-1"
            disabled={isLoading}
            aria-label="Message input"
          />
          <Button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            aria-label="Send message"
          >
            <PaperPlaneRight data-icon="inline-start" />
            Send
          </Button>
        </div>
      </div>

      <Dialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear conversation?</DialogTitle>
            <DialogDescription>
              This will remove all messages and start a fresh session. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClearDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleClear}>Clear conversation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
