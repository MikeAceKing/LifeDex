type EntryTagListProps = {
  tags: string[];
};

export function EntryTagList({ tags }: EntryTagListProps) {
  if (!tags.length) {
    return null;
  }

  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li
          className="rounded-full border border-black/8 bg-white/82 px-3 py-1 text-xs font-medium text-slate-700"
          key={tag}
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}
