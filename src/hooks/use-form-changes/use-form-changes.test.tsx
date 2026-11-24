import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Form, Input } from 'antd';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { useFormChanges } from './use-form-changes';

interface ValuesInterface {
  title: string;
}

interface TestFormPropsInterface {
  savedValues?: ValuesInterface;
}

const schema = z.object({ title: z.string().trim().min(2) });

const toInput = (values: ValuesInterface) => values;

const TestForm = (props: TestFormPropsInterface) => {
  const { savedValues } = props;
  const [form] = Form.useForm<ValuesInterface>();
  const hasChanges = useFormChanges({ form, savedValues, schema, toInput });

  const handleClick = () => {
    form.setFieldValue('title', 'Set by code');
  };

  return (
    <Form form={form} initialValues={savedValues}>
      <Form.Item name="title">
        <Input aria-label="Title" />
      </Form.Item>
      <button type="button" onClick={handleClick}>
        Set
      </button>
      <output>{hasChanges ? 'changed' : 'unchanged'}</output>
    </Form>
  );
};

/** Form watchers are notified in a later macrotask. */
const settle = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });

const expectState = async (text: string) => {
  await settle();
  expect(screen.getByRole('status')).toHaveTextContent(new RegExp(`^${text}$`));
};

describe('useFormChanges', () => {
  it('follows typed values and ignores outer spaces', async () => {
    const user = userEvent.setup();

    render(<TestForm savedValues={{ title: 'Mowing' }} />);
    const input = screen.getByRole('textbox', { name: 'Title' });

    await expectState('unchanged');
    await user.type(input, '!');
    await expectState('changed');
    await user.type(input, '{Backspace}  ');
    await expectState('unchanged');
    await user.clear(input);
    await expectState('changed');
  });

  it('sees values set by code', async () => {
    const user = userEvent.setup();

    render(<TestForm savedValues={{ title: 'Mowing' }} />);
    await user.click(screen.getByRole('button', { name: 'Set' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/^changed$/);
    });
  });

  it('keeps comparing with what the form opened with after a refetch', async () => {
    const { rerender } = render(<TestForm savedValues={{ title: 'Mowing' }} />);

    rerender(<TestForm savedValues={{ title: 'Changed elsewhere' }} />);

    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('Mowing');
    await expectState('unchanged');
  });

  it('has no changes for a new record', async () => {
    const user = userEvent.setup();

    render(<TestForm />);
    await user.type(screen.getByRole('textbox', { name: 'Title' }), 'New');

    await expectState('unchanged');
  });
});
