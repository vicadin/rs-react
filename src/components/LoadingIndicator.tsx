interface LoadingIndicatorProps {
  label: string;
}

export function LoadingIndicator({ label }: LoadingIndicatorProps) {
  return (
    <output className="loading-box" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </output>
  );
}
