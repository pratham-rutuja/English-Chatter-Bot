import { useMemo, useEffect, useState, useRef } from 'react';
import {
  type ReceivedChatMessage,
  type TextStreamData,
  useChat,
  useRoomContext,
  useTranscriptions,
} from '@livekit/components-react';
import { RoomEvent, type TranscriptionSegment } from 'livekit-client';
import { transcriptionToChatMessage } from '@/lib/utils';

interface TranscriptionBuffer {
  participantId: string;
  text: string;
  lastUpdate: number;
  segmentIds: string[];
  isLive: boolean; // Flag to indicate if this is actively being updated
}

export default function useChatAndTranscription() {
  const transcriptions: TextStreamData[] = useTranscriptions();
  const chat = useChat();
  const room = useRoomContext();
  const [directTranscriptions, setDirectTranscriptions] = useState<TextStreamData[]>([]);
  const [liveTranscriptions, setLiveTranscriptions] = useState<TextStreamData[]>([]);
  const bufferRef = useRef<Map<string, TranscriptionBuffer>>(new Map());
  const timeoutRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

  // Listen for transcription events directly from the room
  useEffect(() => {
    const handleTranscription = (segments: TranscriptionSegment[], participant?: any, publication?: any) => {
      console.log('Direct transcription event:', { segments, participant, publication });

      segments.forEach((segment) => {
        if (segment.text && segment.text.trim()) {
          const participantId = participant?.identity || 'unknown';
          const segmentId = segment.id || `${Date.now()}-${Math.random()}`;

          // Get or create buffer for this participant
          const currentBuffer: TranscriptionBuffer = bufferRef.current.get(participantId) || {
            participantId,
            text: '',
            lastUpdate: Date.now(),
            segmentIds: [] as string[],
            isLive: true
          };

          const newText = segment.text.trim();
          const previousText = currentBuffer.text.trim();

          console.log(`Processing segment for ${participantId}:`, {
            segmentId,
            newText: newText.slice(0, 50) + '...',
            previousText: previousText.slice(0, 50) + '...',
            isNewSegment: !currentBuffer.segmentIds.includes(segmentId)
          });

          // Simplified approach: just update the buffer, let timeout handle sentence creation
          const isNewSegment = !currentBuffer.segmentIds.includes(segmentId);

          if (isNewSegment) {
            // Only append new segments, don't try to detect sentences in real-time
            currentBuffer.text += (currentBuffer.text ? ' ' : '') + newText;
            currentBuffer.segmentIds.push(segmentId);
          } else {
            // Existing segment update - replace only if text is longer (streaming improvement)
            if (newText.length > currentBuffer.text.length ||
                newText.includes(currentBuffer.text)) {
              currentBuffer.text = newText;
            }
          }

          currentBuffer.lastUpdate = Date.now();
          currentBuffer.isLive = true;
          bufferRef.current.set(participantId, currentBuffer);

          const isLocalParticipant = participantId === room.localParticipant?.identity;
          console.log('Live transcription update for', participantId, '(user:', isLocalParticipant, '):', currentBuffer.text.slice(0, 50) + '...');

          // Show live transcription immediately for both user and bot (typing effect)
          const liveTextStreamData: TextStreamData = {
            text: currentBuffer.text,
            streamInfo: {
              id: `live-${participantId}`,
              timestamp: currentBuffer.lastUpdate,
            },
            participantInfo: {
              identity: participantId
            }
          };

          setLiveTranscriptions(prev => {
            // Replace existing live transcription for this participant
            const filtered = prev.filter(t => t.streamInfo.id !== `live-${participantId}`);
            return [...filtered, liveTextStreamData];
          });

          // Clear existing timeout for this participant
          const existingTimeout = timeoutRef.current.get(participantId);
          if (existingTimeout) {
            clearTimeout(existingTimeout);
          }

          // Shorter timeout for both user and bot for better typing effect
          const timeoutDuration = 1200; // Fast timeout for typing effect
          const timeout = setTimeout(() => {
            const buffer = bufferRef.current.get(participantId);
            if (buffer && buffer.text.trim()) {
              console.log('Timeout: Creating new message for', participantId, ':', buffer.text.slice(0, 50) + '...');

              buffer.isLive = false;

              // Create a new message with unique ID
              const finalTextStreamData: TextStreamData = {
                text: buffer.text,
                streamInfo: {
                  id: `msg-${participantId}-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
                  timestamp: buffer.lastUpdate,
                },
                participantInfo: {
                  identity: participantId
                }
              };

              // Add as a completely new message (don't replace)
              setDirectTranscriptions(prev => [...prev, finalTextStreamData]);

              // Remove live transcription for this participant
              setLiveTranscriptions(prev => prev.filter(t => t.streamInfo.id !== `live-${participantId}`));

              // Clear the buffer for next sentence
              bufferRef.current.delete(participantId);
              timeoutRef.current.delete(participantId);
            }
          }, timeoutDuration); // Dynamic timeout

          timeoutRef.current.set(participantId, timeout);
        }
      });
    };

    room.on(RoomEvent.TranscriptionReceived, handleTranscription);

    return () => {
      room.off(RoomEvent.TranscriptionReceived, handleTranscription);
      // Clear all timeouts
      timeoutRef.current.forEach(timeout => clearTimeout(timeout));
      timeoutRef.current.clear();
    };
  }, [room]);

  // Debug logging
  useEffect(() => {
    console.log('=== TRANSCRIPTION DEBUG ===');
    console.log('Transcriptions (hook):', transcriptions.length, transcriptions.map(t => ({ id: t.streamInfo.id, text: t.text.slice(0, 30) + '...' })));
    console.log('Direct transcriptions:', directTranscriptions.length, directTranscriptions.map(t => ({ id: t.streamInfo.id, text: t.text.slice(0, 30) + '...' })));
    console.log('Live transcriptions:', liveTranscriptions.length, liveTranscriptions.map(t => ({ id: t.streamInfo.id, text: t.text.slice(0, 30) + '...' })));
    console.log('Chat messages:', chat.chatMessages.length, chat.chatMessages);
    console.log('===============================');
  }, [transcriptions, directTranscriptions, liveTranscriptions, chat.chatMessages]);

  const mergedTranscriptions = useMemo(() => {
    // Separate live messages (typing) from final messages (conversation history)
    const finalMessages = [...transcriptions, ...directTranscriptions];
    const currentLiveMessages = [...liveTranscriptions];

    // For final messages: remove exact duplicates only, keep all conversation history
    const seenFinalIds = new Set<string>();
    const uniqueFinalMessages = finalMessages.filter(transcription => {
      const messageId = transcription.streamInfo.id;
      if (seenFinalIds.has(messageId)) {
        return false;
      }
      seenFinalIds.add(messageId);
      return true;
    });

    // For live messages: keep only latest per participant (for typing effect)
    const participantLatestLive = new Map<string, TextStreamData>();
    currentLiveMessages.forEach(transcription => {
      const participantId = transcription.participantInfo.identity;
      const existing = participantLatestLive.get(participantId);

      if (!existing || transcription.streamInfo.timestamp > existing.streamInfo.timestamp) {
        participantLatestLive.set(participantId, transcription);
      }
    });

    const uniqueLiveMessages = Array.from(participantLatestLive.values());

    // Combine: all final messages (conversation history) + current live messages (typing)
    const uniqueTranscriptions = [...uniqueFinalMessages, ...uniqueLiveMessages];

    const merged: Array<ReceivedChatMessage> = [
      ...uniqueTranscriptions.map((transcription) => transcriptionToChatMessage(transcription, room)),
      ...chat.chatMessages,
    ];

    const sortedMerged = merged.sort((a, b) => a.timestamp - b.timestamp);

    console.log('Final merged messages:', sortedMerged.length, sortedMerged.map(m => ({
      id: m.id,
      text: m.message.slice(0, 30) + '...',
      isLocal: m.from?.isLocal,
      timestamp: new Date(m.timestamp).toLocaleTimeString()
    })));

    return sortedMerged;
  }, [transcriptions, directTranscriptions, liveTranscriptions, chat.chatMessages, room]);

  return { messages: mergedTranscriptions, send: chat.send };
}