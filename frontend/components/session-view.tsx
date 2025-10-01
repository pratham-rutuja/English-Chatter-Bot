'use client';

import React, { useEffect, useState, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  type AgentState,
  type ReceivedChatMessage,
  useRoomContext,
  useVoiceAssistant,
} from '@livekit/components-react';
import { toastAlert } from '@/components/alert-toast';
import { AgentControlBar } from '@/components/livekit/agent-control-bar/agent-control-bar';
import { ChatEntry } from '@/components/livekit/chat/chat-entry';
import { ChatMessageView } from '@/components/livekit/chat/chat-message-view';
import { MediaTiles } from '@/components/livekit/media-tiles';
import useChatAndTranscription from '@/hooks/useChatAndTranscription';
import { useDebugMode } from '@/hooks/useDebug';
import type { AppConfig } from '@/lib/types';
import { cn } from '@/lib/utils';

function isAgentAvailable(agentState: AgentState) {
  return agentState == 'listening' || agentState == 'thinking' || agentState == 'speaking';
}

interface SessionViewProps {
  appConfig: AppConfig;
  disabled: boolean;
  sessionStarted: boolean;
}

export const SessionView = ({
  appConfig,
  disabled,
  sessionStarted,
  ref,
}: React.ComponentProps<'div'> & SessionViewProps) => {
  const { state: agentState } = useVoiceAssistant();
  const [chatOpen, setChatOpen] = useState(false);
  const { messages, send } = useChatAndTranscription();
  const room = useRoomContext();
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useDebugMode({
    enabled: process.env.NODE_END !== 'production',
  });

  // Auto-scroll to bottom when new messages arrive, but only if chat window is full or user is at bottom
  useEffect(() => {
    if (chatScrollRef.current && messages.length > 0) {
      const scrollContainer = chatScrollRef.current;

      const scrollToBottom = () => {
        // Check if user is near the bottom (within 100px) or content overflows
        const isNearBottom =
          scrollContainer.scrollTop + scrollContainer.clientHeight >= scrollContainer.scrollHeight - 100;

        const contentOverflows = scrollContainer.scrollHeight > scrollContainer.clientHeight;

        // Only auto-scroll if user is near bottom or content just started overflowing
        if (isNearBottom || !contentOverflows) {
          scrollContainer.scrollTo({
            top: scrollContainer.scrollHeight,
            behavior: 'smooth'
          });
        }
      };

      // Scroll with delays to handle content rendering
      setTimeout(scrollToBottom, 50);
      setTimeout(scrollToBottom, 200);
    }
  }, [messages]);

  // Debug logging for messages
  useEffect(() => {
    console.log('SessionView - Messages received:', messages.length, messages);
    console.log('SessionView - Session started:', sessionStarted);
    console.log('SessionView - Agent state:', agentState);
    console.log('SessionView - Room participants:', room.numParticipants);
    console.log('SessionView - Local participant:', room.localParticipant?.identity);
  }, [messages, sessionStarted, agentState, room]);

  // Use real messages instead of test messages
  const displayMessages = messages;

  async function handleSendMessage(message: string) {
    await send(message);
  }

  useEffect(() => {
    if (sessionStarted) {
      const timeout = setTimeout(() => {
        if (!isAgentAvailable(agentState)) {
          const reason =
            agentState === 'connecting'
              ? 'Agent did not join the room. '
              : 'Agent connected but did not complete initializing. ';

          toastAlert({
            title: 'Session ended',
            description: (
              <p className="w-full">
                {reason}
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://docs.livekit.io/agents/start/voice-ai/"
                  className="whitespace-nowrap underline"
                >
                  See quickstart guide
                </a>
                .
              </p>
            ),
          });
          room.disconnect();
        }
      }, 20_000);

      return () => clearTimeout(timeout);
    }
  }, [agentState, sessionStarted, room]);

  const { supportsChatInput, supportsVideoInput, supportsScreenShare } = appConfig;
  const capabilities = {
    supportsChatInput,
    supportsVideoInput,
    supportsScreenShare,
  };

  return (
    <section
      ref={ref}
      inert={disabled}
      className="fixed inset-0 flex flex-col opacity-0"
    >
      {/* Header spacer */}
      <div className="bg-background flex-shrink-0 h-32 md:h-36 relative z-20">
        {/* gradient skrim */}
        <div className="from-background absolute bottom-0 left-0 h-12 w-full translate-y-full bg-gradient-to-b to-transparent" />
      </div>

      {/* Scrollable chat area */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto scroll-smooth" ref={chatScrollRef}>
        <ChatMessageView>
          <div className="mx-auto w-full max-w-4xl px-4 py-4 md:px-6 min-h-full flex flex-col">
            <div className="space-y-3 flex-1">
              {displayMessages.length === 0 && sessionStarted && (
                <div className="text-center py-8">
                  <p className="text-muted-foreground text-xs mt-2">
                    Speak to start the conversation
                  </p>
                </div>
              )}
              <AnimatePresence mode="popLayout">
                {displayMessages.map((message: ReceivedChatMessage) => (
                  <motion.div
                    key={message.id}
                    layout
                    initial={{ opacity: 0, height: 0, y: 20 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -10 }}
                    transition={{
                      duration: 0.3,
                      ease: 'easeOut',
                      layout: { duration: 0.2 }
                    }}
                  >
                    <ChatEntry key={message.id} entry={message} />
                  </motion.div>
                ))}
              </AnimatePresence>
              {/* Bottom spacer to ensure content doesn't hide behind controls */}
              <div className="h-40 flex-shrink-0" />
            </div>
          </div>
        </ChatMessageView>
        </div>
      </div>

      {/* Media tiles overlay - hide when messages are present */}
      {displayMessages.length === 0 && <MediaTiles chatOpen={chatOpen} />}

      {/* Bottom controls area */}
      <div className="bg-background flex-shrink-0 px-3 pt-2 pb-3 md:px-12 md:pb-12 relative z-20">
        {/* gradient skrim */}
        <div className="from-background border-background absolute top-0 left-0 h-12 w-full -translate-y-full bg-gradient-to-t to-transparent" />

        <motion.div
          key="control-bar"
          initial={{ opacity: 0, translateY: '100%' }}
          animate={{
            opacity: sessionStarted ? 1 : 0,
            translateY: sessionStarted ? '0%' : '100%',
          }}
          transition={{ duration: 0.3, delay: sessionStarted ? 0.5 : 0, ease: 'easeOut' }}
        >
          <div className="relative z-10 mx-auto w-full max-w-2xl">
            {appConfig.isPreConnectBufferEnabled && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{
                  opacity: sessionStarted && displayMessages.length === 0 ? 1 : 0,
                  transition: {
                    ease: 'easeIn',
                    delay: displayMessages.length > 0 ? 0 : 0.8,
                    duration: displayMessages.length > 0 ? 0.2 : 0.5,
                  },
                }}
                aria-hidden={displayMessages.length > 0}
                className={cn(
                  'absolute inset-x-0 -top-12 text-center',
                  sessionStarted && displayMessages.length === 0 && 'pointer-events-none'
                )}
              >
                <p className="animate-text-shimmer inline-block !bg-clip-text text-sm font-semibold text-transparent">
                  Agent is listening, ask it a question
                </p>
              </motion.div>
            )}

            <AgentControlBar
              capabilities={capabilities}
              onChatOpenChange={setChatOpen}
              onSendMessage={handleSendMessage}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
};
