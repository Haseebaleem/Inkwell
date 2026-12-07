import { useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const TAG_RE = /^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u;
const MAX_TAGS = 20;

interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  disabled?: boolean;
  className?: string;
}

export function TagInput({ value, onChange, disabled, className }: TagInputProps) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  function commit(raw: string) {
    const tag = raw.trim().toLowerCase().slice(0, 32);
    setDraft("");
    if (!tag) return;
    if (!TAG_RE.test(tag)) return setError("Letters, numbers, spaces, - and _ only");
    if (value.includes(tag)) return setError("");
    if (value.length >= MAX_TAGS) return setError(`Up to ${MAX_TAGS} tags`);
    setError("");
    onChange([...value, tag]);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit(draft);
    } else if (e.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-1.5">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary"
          >
            #{tag}
            {!disabled && (
              <button
                type="button"
                onClick={() => onChange(value.filter((t) => t !== tag))}
                className="rounded-full p-0.5 hover:bg-primary/20"
                aria-label={`Remove tag ${tag}`}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </span>
        ))}
        {!disabled && (
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            onBlur={() => commit(draft)}
            placeholder={value.length ? "Add tag" : "Add tags (Enter to add)"}
            aria-label="Add tag"
            className={cn(
              "min-w-[7rem] flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-muted-foreground",
            )}
          />
        )}
      </div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
