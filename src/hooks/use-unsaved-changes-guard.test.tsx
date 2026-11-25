import { act, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import { renderPage } from '@/testing';

import { useUnsavedChangesGuard } from './use-unsaved-changes-guard';

const DirtyForm = () => {
  useUnsavedChangesGuard(true);

  return <p>Form</p>;
};

const Page = () => {
  const [isFormShown, setIsFormShown] = useState(true);

  return (
    <>
      <button type="button" onClick={() => setIsFormShown(false)}>
        Remove form
      </button>
      {isFormShown && <DirtyForm />}
    </>
  );
};

const renderGuard = () =>
  renderPage(<Page />, { path: '/form', url: '/form', routes: { '/next': <p>Next page</p> } });

const QUESTION = 'Discard unsaved changes?';

describe('useUnsavedChangesGuard', () => {
  it('asks before leaving and leaves after a yes', async () => {
    const { user, router } = renderGuard();
    await act(() => router.navigate('/next'));

    expect(await screen.findByRole('dialog', { name: QUESTION })).toBeInTheDocument();
    expect(screen.getByText('Form')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Discard changes' }));

    expect(await screen.findByText('Next page')).toBeInTheDocument();
  });

  it('takes the question back when the form goes', async () => {
    const { router } = renderGuard();
    await act(() => router.navigate('/next'));
    await screen.findByRole('dialog', { name: QUESTION });

    act(() => screen.getByText('Remove form').click());

    // jsdom does not end the closing motion.
    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: QUESTION })).toHaveClass('ant-zoom-leave');
    });
    expect(router.state.location.pathname).toBe('/form');
  });
});
