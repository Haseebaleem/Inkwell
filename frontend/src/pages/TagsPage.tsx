import { Link } from "react-router-dom";
import { Tag } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTags } from "@/hooks/useNotes";

export function TagsPage() {
  const { data, isLoading } = useTags();
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Tags</h1>
        <p className="text-sm text-muted-foreground">Open a tag to see its notes. Add tags inside a note.</p>
      </div>
      {isLoading ? (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-9 w-24 rounded-full" />
          ))}
        </div>
      ) : data?.length ? (
        <div className="flex flex-wrap gap-2">
          {data.map(({ tag, count }) => (
            <Link
              key={tag}
              to={`/notes?tag=${encodeURIComponent(tag)}`}
              className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm transition-colors hover:border-primary/50 hover:text-primary"
            >
              #{tag}
              <span className="rounded-full bg-muted px-2 text-xs tabular-nums text-muted-foreground">{count}</span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-lg border border-dashed p-12 text-center">
          <Tag className="h-8 w-8 text-muted-foreground/60" />
          <p className="mt-3 text-sm text-muted-foreground">No tags yet.</p>
        </div>
      )}
    </div>
  );
}
