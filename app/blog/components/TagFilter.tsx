import { formatTag, type TagCount } from "../lib/tags";

interface TagFilterProps {
  tags: TagCount[];
  selectedTag: string | null;
  onTagChange: (tag: string | null) => void;
}

export default function TagFilter({
  tags,
  selectedTag,
  onTagChange,
}: TagFilterProps) {
  if (tags.length === 0 && !selectedTag) return null;

  return (
    <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
      {tags.map(({ tag, count }) => {
        const isSelected = selectedTag === tag;
        return (
          <button
            key={tag}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onTagChange(isSelected ? null : tag)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              isSelected
                ? "bg-amber-500 text-white"
                : "bg-stone-200/60 text-stone-600 hover:bg-stone-300/60 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            }`}
          >
            #{formatTag(tag)}
            <span className="ml-1 opacity-70">{count}</span>
            {isSelected && <span aria-hidden="true"> ✕</span>}
          </button>
        );
      })}
      {selectedTag && (
        <button
          type="button"
          onClick={() => onTagChange(null)}
          className="px-2 py-1 text-xs text-stone-500 underline hover:text-stone-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          태그 해제
        </button>
      )}
    </div>
  );
}
