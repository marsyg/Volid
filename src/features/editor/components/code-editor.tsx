'use client';

import * as monaco from 'monaco-editor';
import type { IDisposable } from 'monaco-editor';
import { type editor as editorType } from 'monaco-editor';
import { useEffect, useRef } from 'react';
import Editor, { useMonaco } from '@monaco-editor/react';
import { createMyInlineCompletionsProvider } from '../utils/customInlineCompleletionProvider';

type Monaco = typeof monaco;

interface Props {
  fileName: string;
  intailValue?: string;
  onChange: (value: string) => void;
  onCursorChange?: (pos: { line: number; col: number }) => void;
  onSelectionChange?: (selectedCount: number) => void;
}

export const CodeEditor = ({
  fileName,
  intailValue,
  onChange,
  onCursorChange,
  onSelectionChange,
}: Props) => {
  const monaco = useMonaco();
  const editorRef = useRef<editorType.IStandaloneCodeEditor | null>(null);
  const changeSubscriptionRef = useRef<IDisposable | null>(null);

  const getLanguageId = (name: string): string => {
    const ext = name.split('.').pop()?.toLowerCase();
    const languageMap: Record<string, string> = {
      js: 'javascript',
      jsx: 'javascript',
      ts: 'typescript',
      tsx: 'typescript',
      html: 'html',
      css: 'css',
      json: 'json',
      md: 'markdown',
      mdx: 'markdown',
      py: 'python',
      java: 'java',
      cpp: 'cpp',
      c: 'c',
      csharp: 'csharp',
      php: 'php',
      ruby: 'ruby',
      go: 'go',
      rust: 'rust',
      sql: 'sql',
      xml: 'xml',
      yaml: 'yaml',
      yml: 'yaml',
      bash: 'shell',
      sh: 'shell',
    };
    return ext ? languageMap[ext] ?? 'plaintext' : 'plaintext';
  };

  useEffect(() => {
    if (!monaco) return;

    // Define custom dark theme matching Volid's UI palette
    monaco.editor.defineTheme('custom-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '#6b7280', fontStyle: 'italic' },
        { token: 'string', foreground: '#a5d6ff' },
        { token: 'number', foreground: '#79c0ff' },
        { token: 'keyword', foreground: '#ff7b72', fontStyle: 'bold' },
        { token: 'identifier', foreground: '#e6edf3' },
        { token: 'type', foreground: '#ffa657' },
      ],
      colors: {
        'editor.background': '#0d1117',
        'editor.foreground': '#e6edf3',
        'editor.lineNumbersBackground': '#0d1117',
        'editor.lineNumbersForeground': '#484f58',
        'editor.selectionBackground': '#1f3557',
        'editorCursor.foreground': '#58a6ff',
        'editor.lineHighlightBackground': '#161b22',
        'editor.lineHighlightBorder': '#21262d',
        'editorIndentGuide.background': '#21262d',
        'editorIndentGuide.activeBackground': '#30363d',
      },
    });

    monaco.editor.setTheme('custom-dark');
  }, [monaco]);

  useEffect(() => {
    return () => {
      changeSubscriptionRef.current?.dispose();
    };
  }, []);

  const handleEditorOnMount = (
    editor: editorType.IStandaloneCodeEditor,
    monacoInstance: Monaco,
  ) => {
    editorRef.current = editor;
    const model = editor.getModel();
    if (!model) return;

    if (changeSubscriptionRef.current) {
      changeSubscriptionRef.current.dispose();
    }

    const currentLanguageId = model.getLanguageId();
    changeSubscriptionRef.current =
      monacoInstance.languages.registerInlineCompletionsProvider(
        currentLanguageId,
        createMyInlineCompletionsProvider(),
      );

    // Track cursor movements for the status bar
    editor.onDidChangeCursorPosition((e) => {
      onCursorChange?.({ line: e.position.lineNumber, col: e.position.column });
    });

    // Track text selection for the status bar
    editor.onDidChangeCursorSelection(() => {
      const selection = editor.getSelection();
      if (selection && !selection.isEmpty()) {
        const selectedText = model.getValueInRange(selection);
        onSelectionChange?.(selectedText.length);
      } else {
        onSelectionChange?.(0);
      }
    });

    // Prevent default browser Save dialog (Ctrl+S / Cmd+S) and trigger immediate update
    editor.addCommand(monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyCode.KeyS, () => {
      onChange(editor.getValue());
    });

    editor.updateOptions({
      minimap: { enabled: true, renderCharacters: false, maxColumn: 80 },
      wordWrap: 'on',
      formatOnPaste: true,
      formatOnType: true,
      autoClosingBrackets: 'always',
      autoClosingQuotes: 'always',
      autoSurround: 'languageDefined',
      autoIndent: 'full',
      fontFamily: 'Plex Mono, "Courier New", monospace',
      fontSize: 13.5,
      lineHeight: 1.55,
      scrollBeyondLastLine: false,
      smoothScrolling: true,
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
      renderLineHighlight: 'all',
      bracketPairColorization: { enabled: true },
      tabSize: 2,
      insertSpaces: true,
      guides: {
        bracketPairs: true,
        indentation: true,
      },
    });
  };

  const languageId = getLanguageId(fileName);

  return (
    <Editor
      theme="custom-dark"
      language={languageId}
      value={intailValue ?? ''}
      onChange={(value) => onChange(value ?? '')}
      onMount={handleEditorOnMount}
      options={{
        automaticLayout: true,
        padding: { top: 12, bottom: 12 },
        scrollbar: {
          vertical: 'auto',
          horizontal: 'auto',
          useShadows: true,
          verticalSliderSize: 10,
          horizontalSliderSize: 10,
        },
        inlineSuggest: {
          enabled: true,
        },
      }}
    />
  );
};
