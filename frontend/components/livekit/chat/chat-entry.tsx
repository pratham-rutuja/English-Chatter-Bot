import * as React from 'react';
import type { MessageFormatter, ReceivedChatMessage } from '@livekit/components-react';
import { cn } from '@/lib/utils';
import { useChatMessage } from './hooks/utils';

export interface ChatEntryProps extends React.HTMLAttributes<HTMLLIElement> {
  /** The chat massage object to display. */
  entry: ReceivedChatMessage;
  /** Hide sender name. Useful when displaying multiple consecutive chat messages from the same person. */
  hideName?: boolean;
  /** Hide message timestamp. */
  hideTimestamp?: boolean;
  /** An optional formatter for the message body. */
  messageFormatter?: MessageFormatter;
}

export const ChatEntry = ({
  entry,
  messageFormatter,
  hideName,
  hideTimestamp,
  className,
  ...props
}: ChatEntryProps) => {
  const { message, hasBeenEdited, time, locale, name } = useChatMessage(entry, messageFormatter);

  const isUser = entry.from?.isLocal ?? false;
  const messageOrigin = isUser ? 'You' : 'Bot';

  // Check if this is a live (streaming) transcription
  const isLiveTranscription = entry.id?.startsWith('live-') ?? false;

  return (
    <li
      data-lk-message-origin={messageOrigin}
      title={time.toLocaleTimeString(locale, { timeStyle: 'full' })}
      className={cn('group flex flex-col gap-2 mb-4', className)}
      {...props}
    >
      {(!hideTimestamp || !hideName || hasBeenEdited) && (
        <div className={cn('flex items-center text-sm', isUser ? 'justify-end' : 'justify-start')}>
          {!hideName && (
            <div className={cn(
              'flex items-center gap-2',
              isUser ? 'flex-row-reverse' : 'flex-row'
            )}>
              <div className={cn(
                'w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold',
                isUser
                  ? 'bg-blue-500 text-white'
                  : 'bg-green-500 text-white'
              )}>
                {isUser ? 'You' : 'Bot'}
              </div>
              <strong className={cn(
                'text-muted-foreground',
                isUser ? 'text-blue-600' : 'text-green-600'
              )}>
                {isUser ? 'You' : 'Bot'}
              </strong>
            </div>
          )}

          {!hideTimestamp && (
            <span className={cn(
              'font-mono text-xs text-muted-foreground/60 transition-opacity ease-linear group-hover:opacity-100',
              isUser ? 'mr-auto' : 'ml-auto',
              !hideName && (isUser ? 'mr-2' : 'ml-2')
            )}>
              {hasBeenEdited && '*'}
              {time.toLocaleTimeString(locale, { timeStyle: 'short' })}
            </span>
          )}
        </div>
      )}

      <div className={cn('flex', isUser ? 'justify-end' : 'justify-start')}>
        <div className={cn(
          'max-w-[85%] min-w-[100px] rounded-2xl px-4 py-3 text-sm leading-relaxed relative break-words whitespace-pre-wrap',
          isUser
            ? 'bg-blue-500 text-white ml-auto rounded-br-sm'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 mr-auto rounded-bl-sm',
          isLiveTranscription && 'border-2 border-opacity-50',
          isLiveTranscription && isUser && 'border-blue-300',
          isLiveTranscription && !isUser && 'border-gray-400 dark:border-gray-500'
        )}>
          <span className="block">
            {message}
            {isLiveTranscription && (
              <span className={cn(
                'inline-block w-1 ml-1 animate-pulse opacity-70',
                isUser ? 'text-blue-200' : 'text-gray-500 dark:text-gray-400'
              )}>
                |
              </span>
            )}
          </span>
        </div>
      </div>
    </li>
  );
};
