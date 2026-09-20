'use client';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import {
  BotIcon,
  CheckIcon,
  ChevronDown,
  CopyIcon,
  Loader2,
  PaperclipIcon,
  SendIcon,
  SparklesIcon,
  UserIcon,
  XIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { Id } from '../../../../convex/_generated/dataModel';
import { ContextMenu } from './conversationSidebar/ContextMenu';
import { ACCESS_OPTIONS, MODEL_OPTIONS } from './conversationSidebar/constant';
import { CustomSelect } from './conversationSidebar/customSelect';
import { MessageRenderer } from './conversationSidebar/message-renderer';
import { Kbd } from '@/components/ui/kbd';

const STARTER_PROMPTS = [
  {
    title: 'Explain architecture',
    description: 'Summarize entry points and component structure',
    prompt: 'Can you analyze this project and provide a clear overview of the folder structure, core components, and architecture?',
  },
  {
    title: 'Audit for bugs & errors',
    description: 'Identify potential runtime, type, or lint issues',
    prompt: 'Please audit the project files for potential runtime bugs, type mismatches, or missing edge case handling.',
  },
  {
    title: 'Write unit tests',
    description: 'Draft tests covering main component behavior',
    prompt: 'Write comprehensive unit tests with edge cases for the core functions and components in this workspace.',
  },
  {
    title: 'Refactor & optimize',
    description: 'Improve clean code, performance, and readability',
    prompt: 'Review the current files and suggest refactorings to improve performance, reusability, and readability.',
  },
];

export const ConversationSidebar = ({ projectId }: { projectId: Id<'projects'> }) => {
  const [model, setModel] = useState<string>(MODEL_OPTIONS[0].value);
  const [context, setContext] = useState('');
  const [access, setAccess] = useState<string>(ACCESS_OPTIONS[0].value);
  const [prompt, setPrompt] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const clearMessages = useMutation(api.agentMemory.clearMessagesForCurrentUser);

  const messages = useQuery(api.agentMemory.getRecentMessagesForCurrentUser, {
    projectId,
    limit: 50,
  });
  const runs = useQuery(api.agentRun.getRecentAgentRunsForCurrentUser, {
    projectId,
    limit: 10,
  });

  const activeRun = runs?.[0];
  const isRunning =
    isSending || activeRun?.status === 'pending' || activeRun?.status === 'running';

  const visibleMessages = messages?.filter((message) => message.role !== 'tool') ?? [];

  // Smooth scroll to bottom when messages change or agent status updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [visibleMessages.length, isRunning, sendError]);

  const handleNewConversation = async () => {
    if (isRunning) return;
    try {
      await clearMessages({ projectId });
      setPrompt('');
      setContext('');
      setSendError(null);
    } catch (err) {
      console.error('Failed to clear conversation', err);
    }
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessageId(id);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (err) {
      console.error('Failed to copy message', err);
    }
  };

  const submitPrompt = async () => {
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt || isSending) return;

    setIsSending(true);
    setSendError(null);

    const fullPrompt = context
      ? `[Context: ${context}]\n\n${trimmedPrompt}`
      : trimmedPrompt;

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: fullPrompt, projectId, model }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error ?? 'Failed to start agent run');
      }

      setPrompt('');
      setContext('');
    } catch (error) {
      setSendError(error instanceof Error ? error.message : 'Failed to start agent run');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <aside className="flex h-full min-h-0 flex-col bg-sidebar text-sidebar-foreground border-r border-border/80">
      {/* Header */}
      <header className="flex h-11 shrink-0 items-center justify-between border-b border-border/70 px-3">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
            <BotIcon className="size-3.5" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-xs font-semibold tracking-tight text-foreground">
              Conversation
            </h2>
            <p className="truncate text-[10px] text-muted-foreground">Volid AI Coding Assistant</p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="New conversation"
          title="Start fresh conversation"
          disabled={isRunning}
          onClick={() => void handleNewConversation()}
          className="size-7 text-muted-foreground hover:text-foreground"
        >
          <SparklesIcon className="size-3.5" />
        </Button>
      </header>

      {/* Messages Scroll Area */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3 space-y-3.5">
        {visibleMessages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center p-2 my-auto">
            <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary shadow-xs">
              <SparklesIcon className="size-5" />
            </div>
            <h3 className="text-sm font-semibold text-foreground">How can I help you build?</h3>
            <p className="mt-1 max-w-[240px] text-xs text-muted-foreground">
              Ask about architecture, request code modifications, or attach files for context.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-2 w-full max-w-xs">
              {STARTER_PROMPTS.map((item, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => {
                    setPrompt(item.prompt);
                    textareaRef.current?.focus();
                  }}
                  className="group flex flex-col items-start p-2.5 rounded-lg border border-border/80 bg-background/50 hover:bg-accent/40 hover:border-primary/40 text-left transition-all duration-150 cursor-pointer"
                >
                  <span className="text-xs font-medium text-foreground group-hover:text-primary transition-colors">
                    {item.title}
                  </span>
                  <span className="text-[11px] text-muted-foreground line-clamp-1">
                    {item.description}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          visibleMessages.map((message) => {
            const isUser = message.role === 'user';
            const isCopied = copiedMessageId === message._id;

            return (
              <div
                key={message._id}
                className={`group relative flex flex-col rounded-lg border transition-all ${
                  isUser
                    ? 'ml-4 bg-secondary/30 border-border/90 p-3'
                    : 'mr-2 bg-card border-border/70 p-3 shadow-2xs'
                }`}
              >
                {/* Message Header */}
                <div className="mb-1.5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {isUser ? (
                      <div className="flex size-4.5 items-center justify-center rounded-full bg-primary/20 text-primary">
                        <UserIcon className="size-3" />
                      </div>
                    ) : (
                      <div className="flex size-4.5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <BotIcon className="size-3" />
                      </div>
                    )}
                    <span className="text-[11px] font-semibold text-foreground">
                      {isUser ? 'You' : message.role === 'system' ? 'System' : 'Volid Agent'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyMessage(message._id, message.content)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-foreground rounded transition-opacity"
                    title="Copy full message"
                  >
                    {isCopied ? (
                      <CheckIcon className="size-3 text-emerald-500" />
                    ) : (
                      <CopyIcon className="size-3" />
                    )}
                  </button>
                </div>

                {/* Message Content */}
                <div className="text-xs leading-relaxed text-foreground">
                  <MessageRenderer content={message.content} />
                </div>
              </div>
            );
          })
        )}

        {/* Agent Thinking / Running State */}
        {isRunning && (
          <div className="mr-4 flex items-center gap-2.5 rounded-lg border border-primary/30 bg-primary/5 p-3 text-xs text-foreground shadow-xs animate-in fade-in">
            <Loader2 className="size-4 animate-spin text-primary shrink-0" />
            <div className="flex flex-col gap-0.5">
              <span className="font-medium text-foreground text-xs">
                {activeRun?.status === 'running'
                  ? 'Agent is analyzing files & applying edits...'
                  : isSending
                    ? 'Connecting to AI model...'
                    : 'Agent task queued...'}
              </span>
              <span className="text-[10.5px] text-muted-foreground">Volid AI engine active</span>
            </div>
          </div>
        )}

        {/* Error States */}
        {activeRun?.status === 'failed' && activeRun.error && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
            <p className="font-semibold mb-0.5">Agent error occurred:</p>
            <p className="break-words">{activeRun.error}</p>
          </div>
        )}

        {sendError && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
            <p className="font-semibold mb-0.5">Failed to send prompt:</p>
            <p className="break-words">{sendError}</p>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <Separator />

      {/* Input Box & Toolbar */}
      <div className="shrink-0 p-3 bg-sidebar/50">
        <div className="flex flex-col rounded-lg border border-border/80 bg-background shadow-xs focus-within:border-primary/60 transition-colors">
          {/* Active Context Chip */}
          {context && (
            <div className="px-2.5 pt-2 flex items-center">
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] bg-primary/10 border border-primary/20 text-primary rounded-md">
                <PaperclipIcon className="size-3 shrink-0" />
                <span className="font-medium truncate max-w-[200px]">{context}</span>
                <button
                  type="button"
                  onClick={() => setContext('')}
                  className="hover:text-foreground hover:bg-primary/20 rounded p-0.5 transition-colors cursor-pointer"
                  title="Remove context attachment"
                >
                  <XIcon className="size-3" />
                </button>
              </div>
            </div>
          )}

          <Textarea
            ref={textareaRef}
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                void submitPrompt();
              }
            }}
            placeholder="Ask AI to edit code, explain files, or debug... (↵ to send)"
            className="min-h-20 max-h-48 resize-none border-0 bg-transparent px-3 py-2 text-xs shadow-none focus-visible:ring-0 leading-relaxed placeholder:text-muted-foreground/70"
          />

          {/* Controls Bar */}
          <div className="flex items-center justify-between border-t border-border/50 px-2 py-1.5 text-xs">
            <div className="flex items-center gap-1">
              <ContextMenu
                projectId={projectId}
                value={context}
                onChange={setContext}
                placeholder="Context"
                className="h-7 text-xs border-0 text-muted-foreground hover:text-foreground"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <CustomSelect
                value={model}
                onChange={setModel}
                options={MODEL_OPTIONS}
                placeholder="Model"
                icons={ChevronDown}
                className="h-7 text-xs border-0 text-muted-foreground hover:text-foreground"
              />

              <CustomSelect
                value={access}
                onChange={setAccess}
                options={ACCESS_OPTIONS}
                placeholder="Access"
                icons={ChevronDown}
                className="h-7 text-xs border-0 text-muted-foreground hover:text-foreground"
              />

              <Button
                size="icon-xs"
                disabled={!prompt.trim() || isRunning}
                onClick={() => void submitPrompt()}
                aria-label="Send message"
                title="Send (Enter)"
                className="size-7 rounded-md cursor-pointer shrink-0"
              >
                {isRunning ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <SendIcon className="size-3.5" />
                )}
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] text-muted-foreground">
          <span>
            <Kbd className="text-[9px] px-1 py-0.5">Enter</Kbd> send, <Kbd className="text-[9px] px-1 py-0.5">Shift+Enter</Kbd> newline
          </span>
          <span className="font-mono text-[10px]">v1.0 AI</span>
        </div>
      </div>
    </aside>
  );
};
