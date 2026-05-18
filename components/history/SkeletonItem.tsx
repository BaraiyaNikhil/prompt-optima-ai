export default function SkeletonItem({ opacity }: { opacity: number }) {
  return (
    <div
      className="border-border-subtle animate-pulse border-b p-4"
      style={{ opacity }}
    >
      <div className="bg-text-muted/20 mb-2 h-3 w-16 rounded-sm" />
      <div className="bg-text-muted/10 mb-1.5 h-3.5 w-full rounded-sm" />
      <div className="bg-text-muted/10 h-3.5 w-3/4 rounded-sm" />
      <div className="bg-text-muted/10 mt-2 h-2.5 w-24 rounded-sm" />
    </div>
  );
}
