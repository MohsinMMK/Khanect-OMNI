import { useState, useRef, useEffect, useCallback } from "react";
import { queryAiServerFn } from "@/lib/server-fns/ai";
import {
  Card,
  CardPanel,
  CardHeader,
  CardTitle,
  Input,
  Button,
  Badge,
  cn,
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  Spinner,
  toastManager,
} from "@khanect/ui";
import {
  BotIcon,
  BrainIcon,
  CalendarCheckIcon,
  CheckIcon,
  CircleAlertIcon,
  CopyIcon,
  RefreshCwIcon,
  SendIcon,
  ShieldIcon,
  Trash2Icon,
  TrendingUpIcon,
  UsersIcon,
  XIcon,
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const PROMPT_TEMPLATES = [
  {
    label: "Bed occupancy",
    icon: CalendarCheckIcon,
    prompt: "What is the current bed occupancy rate across all wards?",
  },
  {
    label: "Staff on duty",
    icon: UsersIcon,
    prompt: "How many staff members are currently on duty?",
  },
  {
    label: "Revenue today",
    icon: TrendingUpIcon,
    prompt: "What is today's total revenue and payment collection status?",
  },
  {
    label: "Compliance check",
    icon: ShieldIcon,
    prompt: "Are there any pending compliance or audit issues?",
  },
  {
    label: "General help",
    icon: BrainIcon,
    prompt: "How can I optimize patient discharge workflows?",
  },
];

interface AIChatPanelProps {
  className?: string;
  compact?: boolean;
  onClose?: () => void;
  showHeader?: boolean;
}

export function AIChatPanel({
  className,
  compact = false,
  onClose,
  showHeader = true,
}: AIChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hello! I'm your AI assistant. How can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [failedMessage, setFailedMessage] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, error]);

  const handleSend = useCallback(
    async (messageToSend?: string) => {
      const trimmed = (messageToSend ?? input).trim();
      if (!trimmed || isLoading) return;

      const isRetry = !!messageToSend;
      if (!isRetry) {
        setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
        setInput("");
      }

      setError(null);
      setFailedMessage(null);
      setIsLoading(true);

      try {
        const response = await queryAiServerFn({
          data: {
            query: trimmed,
            context: { source: compact ? "sidebar_assistant" : "admin_ai_assistant" },
            session_id: sessionId,
          },
        });

        setSessionId(response.session_id);
        setMessages((prev) => [...prev, { role: "assistant", content: response.content }]);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to get AI response";
        setError(message);
        setFailedMessage(trimmed);
        toastManager.add({ type: "error", title: message });
      } finally {
        setIsLoading(false);
      }
    },
    [input, isLoading, sessionId, compact],
  );

  const handleRetry = useCallback(() => {
    if (failedMessage) {
      handleSend(failedMessage);
    }
  }, [failedMessage, handleSend]);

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
    setFailedMessage(null);
    setClearDialogOpen(false);
  }, []);

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {!compact && showHeader && (
        <div className="flex flex-col gap-6 p-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">AI Assistant</h1>
            <p className="text-muted-foreground mt-1">
              Ask questions and get help from the AI assistant
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {PROMPT_TEMPLATES.map((t) => {
              const Icon = t.icon;
              return (
                <Badge
                  key={t.label}
                  variant="outline"
                  className="cursor-pointer gap-1.5 py-1.5 hover:bg-muted transition-colors"
                  onClick={() => {
                    setInput(t.prompt);
                  }}
                >
                  <Icon className="size-3.5" />
                  {t.label}
                </Badge>
              );
            })}
          </div>
        </div>
      )}

      <Card
        className={cn(
          "flex flex-1 flex-col overflow-hidden",
          !compact && showHeader && "mx-6 mb-6",
          compact && "h-full gap-0 rounded-none bg-transparent py-0 shadow-none ring-0",
        )}
      >
        <CardHeader
          className={cn(
            "flex flex-row items-center justify-between border-b shrink-0",
            compact ? "min-h-14 rounded-none px-4 py-3" : "pb-2",
          )}
        >
          <div className="flex items-center gap-2">
            {compact && (
              <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
                <BotIcon className="size-4" />
              </div>
            )}
            <CardTitle className={cn("text-sm", compact && "leading-none")}>
              {compact ? (
                <span className="font-semibold">AI Assistant</span>
              ) : (
                <span className="text-xs text-muted-foreground">
                  {messages.length - 1} messages
                </span>
              )}
            </CardTitle>
          </div>
          <div className="flex items-center gap-1">
            {messages.length > 1 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-muted-foreground hover:text-destructive gap-1"
                onClick={() => setClearDialogOpen(true)}
              >
                <Trash2Icon data-icon="inline-end" />
                Clear
              </Button>
            )}
            {compact && onClose && (
              <Button
                variant="ghost"
                size="icon-sm"
                className="h-7 w-7 text-muted-foreground hover:bg-muted"
                onClick={onClose}
                aria-label="Close assistant"
              >
                <XIcon data-icon="inline-start" />
              </Button>
            )}
          </div>
        </CardHeader>

        <CardPanel
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 min-h-0"
        >
          {messages.map((message, index) => (
            <div
              key={index}
              className={cn(
                "flex gap-2",
                message.role === "user" ? "justify-end" : "justify-start",
              )}
            >
              {message.role === "assistant" && (
                <div className="flex-shrink-0 size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <BotIcon className="size-4" />
                </div>
              )}

              <div
                className={cn(
                  "max-w-[80%] rounded-lg px-4 py-2 text-sm whitespace-pre-wrap",
                  message.role === "user"
                    ? "bg-primary/10 text-foreground"
                    : "bg-muted text-foreground",
                )}
              >
                {message.content}

                {message.role === "assistant" && index > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy(message.content, index)}
                    className="mt-1 h-auto px-0 py-0 text-xs text-muted-foreground hover:text-foreground gap-1"
                    aria-label="Copy response"
                  >
                    {copiedId === index ? (
                      <CheckIcon data-icon="inline-end" />
                    ) : (
                      <CopyIcon data-icon="inline-end" />
                    )}
                    {copiedId === index ? "Copied" : "Copy"}
                  </Button>
                )}
              </div>

              {message.role === "user" && (
                <div className="flex-shrink-0 size-8 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground">
                  <span className="text-xs font-medium">You</span>
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start gap-2">
              <div className="flex-shrink-0 size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <BotIcon className="size-4" />
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-muted px-4 py-2">
                <Spinner className="text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Thinking...</span>
              </div>
            </div>
          )}
        </CardPanel>

        {error && (
          <div className="mx-4 mb-2 rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-2 text-sm text-destructive flex items-center gap-2 justify-between">
            <span className="flex items-center gap-2">
              <CircleAlertIcon className="size-4 shrink-0" />
              {error}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs gap-1 text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={handleRetry}
              disabled={isLoading}
            >
              <RefreshCwIcon
                className={cn("size-3", isLoading && "animate-spin")}
                data-icon="inline-start"
              />
              Retry
            </Button>
          </div>
        )}

        <div className="flex items-center gap-2 border-t p-4 shrink-0">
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
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            aria-label="Send message"
          >
            <SendIcon data-icon="inline-start" />
            Send
          </Button>
        </div>
      </Card>

      <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <AlertDialogPopup>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear conversation?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove all messages and start a fresh session. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose render={<Button variant="outline" />}>Cancel</AlertDialogClose>
            <Button variant="destructive" onClick={handleClear}>
              Clear conversation
            </Button>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </div>
  );
}
