import { useState, useCallback } from "react";
import type {
  DataLayerRuntime,
  AiQueryRequest,
  AiStreamChunk,
  AiToolCall,
} from "@khanect/data-layer";

export interface Message {
  role: "user" | "assistant";
  content: string;
  toolCalls?: AiToolCall[];
  isError?: boolean;
}

export interface UseAiStreamOptions {
  runtime: DataLayerRuntime;
  onDone?: (finalContent: string) => void;
  onError?: (error: Error) => void;
}

/**
 * Hook for consuming AI streams in the web-vite surface.
 * Handles SSE parsing, message accumulation, and tool-call state.
 */
export function useAiStream({ runtime, onDone, onError }: UseAiStreamOptions) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentContent, setCurrentContent] = useState("");
  const [currentToolCalls, setCurrentToolCalls] = useState<AiToolCall[]>([]);

  const generate = useCallback(
    async (query: string, sessionId?: string, context?: Record<string, any>) => {
      setIsStreaming(true);
      setCurrentContent("");
      setCurrentToolCalls([]);

      // Add user message to history
      setMessages((prev) => [...prev, { role: "user", content: query }]);

      try {
        const input: AiQueryRequest = {
          query,
          session_id: sessionId,
          context,
          stream: true,
        };

        const response = await runtime.ai.stream(input);

        if (!response.body) {
          throw new Error("No response body available for streaming");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accumulatedContent = "";
        let accumulatedToolCalls: AiToolCall[] = [];
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          // Process SSE lines
          const lines = buffer.split("\n");
          // Keep the last partial line in the buffer
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || !trimmed.startsWith("data: ")) continue;

            const rawData = trimmed.slice(6);
            if (rawData === "[DONE]") {
              setIsStreaming(false);
              continue;
            }

            try {
              const chunk: AiStreamChunk = JSON.parse(rawData);

              if (chunk.type === "content" && chunk.content) {
                accumulatedContent += chunk.content;
                setCurrentContent(accumulatedContent);
              } else if (chunk.type === "tool_call" && chunk.tool_call) {
                accumulatedToolCalls.push(chunk.tool_call);
                setCurrentToolCalls([...accumulatedToolCalls]);
              } else if (chunk.type === "error" && chunk.error) {
                throw new Error(chunk.error);
              }
            } catch (e) {
              console.error("Failed to parse stream chunk", e);
            }
          }
        }

        // Stream complete
        const finalAssistantMessage: Message = {
          role: "assistant",
          content: accumulatedContent,
          toolCalls: accumulatedToolCalls.length > 0 ? accumulatedToolCalls : undefined,
        };

        setMessages((prev) => [...prev, finalAssistantMessage]);
        setCurrentContent("");
        setCurrentToolCalls([]);
        onDone?.(accumulatedContent);
      } catch (err) {
        const error = err instanceof Error ? err : new Error("Unknown streaming error");
        console.error("Streaming failed:", error);

        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: `Error: ${error.message}`,
            isError: true,
          },
        ]);

        onError?.(error);
      } finally {
        setIsStreaming(false);
      }
    },
    [runtime, onDone, onError],
  );

  const clear = useCallback(() => {
    setMessages([]);
    setCurrentContent("");
    setCurrentToolCalls([]);
    setIsStreaming(false);
  }, []);

  return {
    messages,
    isStreaming,
    currentContent,
    currentToolCalls,
    generate,
    clear,
  };
}
