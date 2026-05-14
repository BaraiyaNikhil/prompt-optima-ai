export default function ListHeader({ count }: { count?: number }) {
  return (
    <div className="border-border-subtle bg-bg-surface flex shrink-0 items-center justify-between border-b px-4 py-3">
      <span className="font-label-mono text-text-muted text-[10px] tracking-[0.2em] uppercase">
        Active Index
      </span>
      {count !== undefined && (
        <span className="font-label-mono text-accent-gold text-[10px] tracking-widest uppercase">
          {count} Records
        </span>
      )}
    </div>
  );
}
