'use client';

import { useState } from 'react';
import { CheckIcon, CopyIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CodeBlockProps {
  language: string;
  code: string;
}

const CodeBlock = ({ language, code }: CodeBlockProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code snippet', err);
    }
  };

  const displayLang = language.trim() || 'code';

  return (
    <div className="my-2.5 overflow-hidden rounded-lg border border-border/80 bg-zinc-950 text-zinc-100 shadow-sm">
      <div className="flex h-8 items-center justify-between border-b border-zinc-800/80 bg-zinc-900/90 px-3 text-xs">
        <span className="font-mono text-[11px] font-medium tracking-wide uppercase text-zinc-400">
          {displayLang}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[11px] font-medium text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-colors cursor-pointer"
          title="Copy code to clipboard"
        >
          {copied ? (
            <>
              <CheckIcon className="size-3 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <CopyIcon className="size-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-3 font-mono text-[12.5px] leading-5 text-zinc-200">
        <pre className="m-0 whitespace-pre">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
};

// Render inline markdown tokens: `code`, **bold**, *italic*, [link](url)
const renderInlineTokens = (text: string) => {
  const parts: React.ReactNode[] = [];
  // Regex matches `inline code`, **bold**, *italic*
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      const code = token.slice(1, -1);
      parts.push(
        <code
          key={`code-${match.index}`}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-medium text-foreground border border-border/50"
        >
          {code}
        </code>,
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      const boldText = token.slice(2, -2);
      parts.push(
        <strong key={`bold-${match.index}`} className="font-semibold text-foreground">
          {boldText}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      const italicText = token.slice(1, -1);
      parts.push(
        <em key={`italic-${match.index}`} className="italic">
          {italicText}
        </em>,
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 0 ? parts : text;
};

// Formats prose lines with headers, lists, and quotes
const renderFormattedProse = (prose: string, blockKey: number) => {
  const lines = prose.split('\n');

  return (
    <div key={`prose-${blockKey}`} className="flex flex-col gap-1.5">
      {lines.map((line, lineIndex) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={lineIndex} className="h-1.5" />;
        }

        // Headings
        if (trimmed.startsWith('### ')) {
          return (
            <h4
              key={lineIndex}
              className="mt-2 text-xs font-semibold uppercase tracking-wider text-foreground"
            >
              {renderInlineTokens(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3
              key={lineIndex}
              className="mt-2.5 text-sm font-semibold tracking-tight text-foreground"
            >
              {renderInlineTokens(trimmed.slice(3))}
            </h3>
          );
        }
        if (trimmed.startsWith('# ')) {
          return (
            <h2
              key={lineIndex}
              className="mt-3 text-base font-bold tracking-tight text-foreground"
            >
              {renderInlineTokens(trimmed.slice(2))}
            </h2>
          );
        }

        // Bullet lists
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={lineIndex} className="flex items-start gap-2 pl-1 text-sm leading-6">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary/70" />
              <div className="flex-1">{renderInlineTokens(trimmed.slice(2))}</div>
            </div>
          );
        }

        // Numbered list
        const numberedMatch = /^(\d+)\.\s+(.*)$/.exec(trimmed);
        if (numberedMatch) {
          return (
            <div key={lineIndex} className="flex items-start gap-2 pl-1 text-sm leading-6">
              <span className="font-mono text-xs font-semibold text-muted-foreground shrink-0">
                {numberedMatch[1]}.
              </span>
              <div className="flex-1">{renderInlineTokens(numberedMatch[2])}</div>
            </div>
          );
        }

        // Blockquote
        if (trimmed.startsWith('> ')) {
          return (
            <blockquote
              key={lineIndex}
              className="my-1 border-l-2 border-primary/50 pl-3 text-xs italic text-muted-foreground"
            >
              {renderInlineTokens(trimmed.slice(2))}
            </blockquote>
          );
        }

        // Regular paragraph line
        return (
          <p key={lineIndex} className="text-sm leading-6 break-words">
            {renderInlineTokens(line)}
          </p>
        );
      })}
    </div>
  );
};

export const MessageRenderer = ({
  content,
  className,
}: {
  content: string;
  className?: string;
}) => {
  if (!content) return null;

  // Split into alternating prose and code blocks
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className={cn('space-y-1', className)}>
      {parts.map((part, index) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const inner = part.slice(3, -3);
          const firstLineBreak = inner.indexOf('\n');

          let language = 'code';
          let code = inner;

          if (firstLineBreak !== -1) {
            const firstLine = inner.slice(0, firstLineBreak).trim();
            if (firstLine) {
              language = firstLine;
            }
            code = inner.slice(firstLineBreak + 1);
          }

          return <CodeBlock key={index} language={language} code={code} />;
        }

        return renderFormattedProse(part, index);
      })}
    </div>
  );
};
