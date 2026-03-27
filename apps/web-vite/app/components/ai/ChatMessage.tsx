import { cn } from '@khanect/ui/lib/utils'
import { Robot, User, Wrench } from '@phosphor-icons/react'
import type { Message } from '../../lib/data-layer/ai-hooks'

interface ChatMessageProps {
  message: Message
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isAssistant = message.role === 'assistant'

  return (
    <div
      className={cn(
        'flex w-full gap-3 mb-4',
        isAssistant ? 'justify-start' : 'justify-end'
      )}
    >
      {isAssistant && (
        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
          <Robot size={18} />
        </div>
      )}
      
      <div className="flex flex-col max-w-[85%] gap-2">
        <div
          className={cn(
            'px-4 py-2 rounded-2xl text-sm leading-relaxed',
            isAssistant
              ? 'bg-muted text-foreground rounded-tl-none'
              : 'bg-primary text-primary-foreground rounded-tr-none'
          )}
        >
          {message.content}
          
          {message.isError && (
            <p className="text-xs text-destructive-foreground/80 mt-1 italic">
              Clinical safety check or connection error.
            </p>
          )}
        </div>

        {message.toolCalls && message.toolCalls.length > 0 && (
          <div className="flex flex-wrap gap-2 px-1">
            {message.toolCalls.map((tool, i) => (
              <div 
                key={i}
                className="flex items-center gap-1.5 px-2 py-1 bg-background border rounded-md text-[10px] font-medium text-muted-foreground"
              >
                <Wrench size={10} />
                <span>Used: {tool.tool_name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {!isAssistant && (
        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground">
          <User size={18} />
        </div>
      )}
    </div>
  )
}
