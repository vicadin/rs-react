interface StateMessageProps {
  title: string;
  description: string;
  tone?: 'neutral' | 'error';
  actionLabel?: string;
  onAction?: () => void;
}

export function StateMessage({
  title,
  description,
  tone = 'neutral',
  actionLabel,
  onAction,
}: StateMessageProps) {
  const content = (
    <>
      <h2 className="state-message-title">{title}</h2>
      <p className="state-message-text">{description}</p>
      {actionLabel && onAction ? (
        <button type="button" className="btn btn-secondary" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </>
  );

  if (tone === 'error') {
    return (
      <div className="state-message state-message--error" role="alert">
        {content}
      </div>
    );
  }

  return <output className="state-message">{content}</output>;
}
