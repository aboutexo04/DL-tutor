import React from 'react';
import { Play, RefreshCw, Code2 } from 'lucide-react';

interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  disabled: boolean;
}

const CodeEditor: React.FC<CodeEditorProps> = ({
  code,
  onChange,
  onSubmit,
  isSubmitting,
  disabled
}) => {
  
  const canSubmit = !disabled && !isSubmitting && code.trim().length > 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    const start = target.selectionStart;
    const end = target.selectionEnd;

    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (canSubmit) {
        onSubmit();
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        const lineStart = code.lastIndexOf('\n', start - 1) + 1;
        const selectedBlock = code.substring(lineStart, end);
        const lines = selectedBlock.split('\n');
        let firstLineRemoved = 0;
        let totalRemoved = 0;

        const dedented = lines
          .map((line, index) => {
            const match = line.match(/^( {1,4}|\t)/);
            if (!match) return line;
            const removed = match[0].length;
            if (index === 0) firstLineRemoved = removed;
            totalRemoved += removed;
            return line.slice(removed);
          })
          .join('\n');

        if (totalRemoved === 0) return;

        const newValue = code.substring(0, lineStart) + dedented + code.substring(end);
        const newStart = Math.max(lineStart, start - firstLineRemoved);
        const newEnd = Math.max(newStart, end - totalRemoved);
        onChange(newValue);

        setTimeout(() => {
          target.selectionStart = newStart;
          target.selectionEnd = newEnd;
        }, 0);
        return;
      }

      const newValue = code.substring(0, start) + '    ' + code.substring(end);
      onChange(newValue);

      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      }, 0);
      return;
    }

    if (e.key === 'Enter') {
      const lineStart = code.lastIndexOf('\n', start - 1) + 1;
      const currentLineBeforeCursor = code.substring(lineStart, start);
      const indentMatch = currentLineBeforeCursor.match(/^[ \t]*/);
      const baseIndent = indentMatch ? indentMatch[0] : '';
      const extraIndent = currentLineBeforeCursor.trimEnd().endsWith(':') ? '    ' : '';

      if (baseIndent || extraIndent) {
        e.preventDefault();
        const insert = '\n' + baseIndent + extraIndent;
        const newValue = code.substring(0, start) + insert + code.substring(end);
        onChange(newValue);

        setTimeout(() => {
          target.selectionStart = target.selectionEnd = start + insert.length;
        }, 0);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 border-l border-slate-800">
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-800 bg-slate-900">
        <div className="flex items-center gap-2 text-slate-300 min-w-0">
          <Code2 size={16} className="shrink-0" />
          <span className="text-sm font-medium font-mono truncate">solution.py</span>
        </div>
        <button
          onClick={onSubmit}
          disabled={!canSubmit}
          title="AI 채점 제출 (Ctrl/Cmd + Enter)"
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded text-sm font-medium whitespace-nowrap shrink-0 transition-all ${
            !canSubmit
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
              : 'bg-green-600 hover:bg-green-500 text-white shadow shadow-green-900/40'
          }`}
        >
          {isSubmitting ? (
            <>
              <RefreshCw size={14} className="animate-spin shrink-0" /> 채점 중...
            </>
          ) : (
            <>
              <Play size={14} className="shrink-0" /> AI 채점 제출
            </>
          )}
        </button>
      </div>
      <div className="relative flex-1 w-full h-full overflow-hidden">
        <textarea
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          disabled={disabled}
          className="absolute inset-0 w-full h-full p-4 bg-slate-950 text-slate-300 font-mono text-sm resize-none focus:outline-none leading-6 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ tabSize: 4 }}
          placeholder={disabled ? '# 먼저 왼쪽에서 문제를 생성하세요...' : '# 여기에 PyTorch 코드를 작성하세요...'}
        />
      </div>
    </div>
  );
};

export default CodeEditor;