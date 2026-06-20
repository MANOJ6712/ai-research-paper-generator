export function LoadingSpinner({ className }: { className?: string }) {
  return (
    <div className={className ?? "p-8 flex items-center justify-center"}>
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
    </div>
  );
}
