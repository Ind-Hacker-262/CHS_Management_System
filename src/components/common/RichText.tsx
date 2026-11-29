import React, { useRef } from 'react';

interface RichTextareaProps {
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  className?: string;
}

/** Textarea with Enter-newline support and a Bold (Ctrl+B) toggle for selected text (`**bold**`). */
export const RichTextarea: React.FC<RichTextareaProps> = ({
  value,
  onChange,
  rows = 1,
  placeholder,
  className = '',
}) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  const toggleBoldSelection = () => {
    const el = ref.current;
    if (!el) return;

    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    if (start === end) return;

    const selected = value.slice(start, end);
    const hasMarkersInside = selected.startsWith('**') && selected.endsWith('**') && selected.length >= 4;
    const hasMarkersAround =
      start >= 2 &&
      value.slice(start - 2, start) === '**' &&
      value.slice(end, end + 2) === '**';

    let nextValue = value;
    let nextStart = start;
    let nextEnd = end;

    if (hasMarkersInside) {
      const unwrapped = selected.slice(2, -2);
      nextValue = value.slice(0, start) + unwrapped + value.slice(end);
      nextEnd = start + unwrapped.length;
    } else if (hasMarkersAround) {
      nextValue = value.slice(0, start - 2) + selected + value.slice(end + 2);
      nextStart = start - 2;
      nextEnd = end - 2;
    } else {
      nextValue = `${value.slice(0, start)}**${selected}**${value.slice(end)}`;
      nextStart = start + 2;
      nextEnd = end + 2;
    }

    onChange(nextValue);
    requestAnimationFrame(() => {
      if (ref.current) {
        ref.current.focus();
        ref.current.setSelectionRange(nextStart, nextEnd);
      }
    });
  };

  return (
    <div className="relative flex-1">
      <textarea
        ref={ref}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
            e.preventDefault();
            toggleBoldSelection();
          }
        }}
        placeholder={placeholder}
        className={`w-full pr-8 resize-y ${className}`}
      />
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={toggleBoldSelection}
        title="Select text and click to Bold (Ctrl+B)"
        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-slate-100 hover:bg-blue-100 text-slate-700 hover:text-blue-700 border border-slate-200 text-[11px] font-black flex items-center justify-center transition-colors"
      >
        B
      </button>
    </div>
  );
};

/** Renders plain text with `**bold**` segments styled bold and slightly larger (`1.12em`). */
export const FormattedText: React.FC<{ text?: string }> = ({ text = '' }) => {
  if (!text) return null;
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, idx) =>
        part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
          <strong key={idx} className="font-extrabold text-[1.12em]">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
};

