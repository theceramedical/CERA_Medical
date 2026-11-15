'use client';

import { Button } from '@cera/ui/button';
import { Spinner } from '@cera/ui/spinner';
import { useFormStatus } from 'react-dom';

import type { ComponentProps } from 'react';

export function PendingSubmitButton({
  children,
  pendingLabel,
  disabled,
  name,
  value,
  ...props
}: ComponentProps<'button'> & { readonly pendingLabel: string }) {
  const { pending, data } = useFormStatus();
  const active = pending && (name === undefined || data.get(name) === value);

  return (
    <button
      {...props}
      type="submit"
      name={name}
      value={value}
      disabled={Boolean(disabled) || pending}
      aria-busy={active}
    >
      {active ? (
        <>
          <Spinner size="sm" announce={false} /> <span role="status">{pendingLabel}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function PendingStaffButton({
  children,
  pendingLabel,
  disabled,
  ...props
}: ComponentProps<typeof Button> & { readonly pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <Button {...props} type="submit" disabled={Boolean(disabled) || pending} loading={pending}>
      {pending ? pendingLabel : children}
    </Button>
  );
}
