import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { SearchForm } from './SearchForm.tsx';

it('submits trimmed city query and chosen measurement unit', async () => {
  const user = userEvent.setup();
  const onSearch = vi.fn();

  render(<SearchForm isLoading={false} onSearch={onSearch} />);

  const input = screen.getByLabelText(/city or region/iu);
  await user.type(input, '  Chicago  ');
  await user.click(screen.getByRole('button', { name: /imperial/iu }));
  await user.click(screen.getByRole('button', { name: /get weather/iu }));
  expect(onSearch).toHaveBeenCalledWith('Chicago', 'imperial');

  await user.click(screen.getByRole('button', { name: /metric/iu }));
  await user.click(screen.getByRole('button', { name: /get weather/iu }));
  expect(onSearch).toHaveBeenLastCalledWith('Chicago', 'metric');
});

it('shows a validation alert on empty submission and clears it on input change', async () => {
  const user = userEvent.setup();
  const onSearch = vi.fn();

  render(<SearchForm isLoading={false} onSearch={onSearch} />);

  const input = screen.getByLabelText(/city or region/iu);
  await user.type(input, '   ');
  await user.click(screen.getByRole('button', { name: /get weather/iu }));

  expect(screen.getByRole('alert')).toHaveTextContent(/enter a city name/iu);
  expect(onSearch).not.toHaveBeenCalled();

  await user.type(input, 'O');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('disables the submit button and indicates loading state', () => {
  render(<SearchForm isLoading={true} onSearch={vi.fn()} />);

  const button = screen.getByRole('button', { name: /searching/iu });
  expect(button).toBeDisabled();
});
