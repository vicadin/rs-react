import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary.tsx';

function ThrowingChild({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Simulated widget crash');
  }
  return <p>Healthy weather panel</p>;
}

function RecoveryHarness() {
  const [shouldThrow, setShouldThrow] = useState(true);

  return (
    <ErrorBoundary onReset={() => setShouldThrow(false)}>
      <ThrowingChild shouldThrow={shouldThrow} />
    </ErrorBoundary>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

it('renders children normally when no render error occurs', () => {
  render(
    <ErrorBoundary>
      <ThrowingChild shouldThrow={false} />
    </ErrorBoundary>,
  );

  expect(screen.getByText('Healthy weather panel')).toBeInTheDocument();
});

it('catches render errors, logs diagnostics, and recovers via Try Again', async () => {
  const user = userEvent.setup();
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

  render(<RecoveryHarness />);

  expect(screen.getByRole('alert')).toHaveTextContent('Simulated widget crash');
  expect(consoleSpy).toHaveBeenCalled();

  await user.click(screen.getByRole('button', { name: /try again/iu }));
  expect(screen.getByText('Healthy weather panel')).toBeInTheDocument();
});
