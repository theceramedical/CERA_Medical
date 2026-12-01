'use client';

import { Button } from '@cera/ui/button';
import { Text } from '@cera/ui/typography';
import { Minus, Plus, ShoppingBag, ShoppingCart } from 'lucide-react';
import { useState } from 'react';

import { addVerifiedCartLine, notifyCartUpdated } from '../../lib/cart-client.ts';
import { LabMouseIcon } from '../icons/lab-mouse-icon.tsx';
import { AppButtonLink, AppLink } from '../link.tsx';

export function ProductPurchaseActions({
  sku,
  enquiryHref,
  checkoutAvailable,
  compact = false,
  label = 'Enquire',
  showBuyNow = false,
}: {
  readonly sku: string;
  readonly enquiryHref: string;
  readonly checkoutAvailable: boolean;
  readonly compact?: boolean;
  readonly label?: string;
  readonly showBuyNow?: boolean;
}) {
  const [quantity, setQuantity] = useState('1');
  const [pending, setPending] = useState(false);
  const [buyNowPending, setBuyNowPending] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!checkoutAvailable) {
    return (
      <AppButtonLink
        href={enquiryHref}
        variant="primary"
        size={compact ? 'sm' : 'md'}
        iconStart={
          <LabMouseIcon size={14} className="transition-transform group-hover:scale-110" />
        }
      >
        {label}
      </AppButtonLink>
    );
  }

  const handleBuyNowInstant = () => {
    const selectedQuantity = Number(quantity);
    if (!Number.isInteger(selectedQuantity) || selectedQuantity < 1 || selectedQuantity > 99) {
      setAdded(false);
      setError('Choose a quantity from 1 to 99.');
      return;
    }

    setBuyNowPending(true);
    setAdded(false);
    setError(null);
    void addVerifiedCartLine(sku, selectedQuantity)
      .then((cart) => {
        notifyCartUpdated(cart);
        window.location.href = '/checkout';
      })
      .catch((reason: unknown) => {
        const code = reason instanceof Error ? reason.message : '';
        const messages: Record<string, string> = {
          cart_currency_mismatch:
            'This cart has a currency mismatch. Please contact us before ordering.',
          cart_quantity_limit_exceeded:
            'Your cart has reached the maximum quantity of 99 for this product.',
          product_unavailable:
            'This product is no longer available for online ordering. Please enquire with our team.',
        };
        setError(messages[code] ?? 'Cart could not be saved. Please try again.');
        setBuyNowPending(false);
      });
  };

  return (
    <form
      className={
        compact
          ? 'flex flex-col items-stretch gap-2 sm:flex-row sm:items-center'
          : 'flex flex-wrap items-end gap-3'
      }
      onSubmit={(event) => {
        event.preventDefault();
        const selectedQuantity = Number(quantity);
        if (!Number.isInteger(selectedQuantity) || selectedQuantity < 1 || selectedQuantity > 99) {
          setAdded(false);
          setError('Choose a quantity from 1 to 99.');
          return;
        }

        setPending(true);
        setAdded(false);
        setError(null);
        void addVerifiedCartLine(sku, selectedQuantity)
          .then((cart) => {
            notifyCartUpdated(cart);
            setAdded(true);
          })
          .catch((reason: unknown) => {
            const code = reason instanceof Error ? reason.message : '';
            const messages: Record<string, string> = {
              cart_currency_mismatch:
                'This cart has a currency mismatch. Please contact us before ordering.',
              cart_quantity_limit_exceeded:
                'Your cart has reached the maximum quantity of 99 for this product.',
              product_unavailable:
                'This product is no longer available for online ordering. Please enquire with our team.',
            };
            setError(messages[code] ?? 'Cart could not be saved. Please try again.');
          })
          .finally(() => setPending(false));
      }}
    >
      <div className="flex w-full min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex h-12 items-center rounded-xl border border-border">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={pending || buyNowPending || Number(quantity) <= 1}
              onClick={() => {
                setQuantity(String(Math.max(1, Number(quantity) - 1)));
                setAdded(false);
                setError(null);
              }}
              className="grid size-11 place-items-center rounded-s-xl text-foreground hover:bg-surface-tint disabled:opacity-40"
            >
              <Minus size={15} aria-hidden="true" />
            </button>
            <label className="sr-only" htmlFor={`quantity-${sku}`}>
              Quantity
            </label>
            <input
              id={`quantity-${sku}`}
              aria-label={`Quantity for ${sku}`}
              name="quantity"
              type="number"
              min={1}
              max={99}
              step={1}
              required
              value={quantity}
              disabled={pending || buyNowPending}
              onChange={(event) => {
                setQuantity(event.currentTarget.value);
                setAdded(false);
                setError(null);
              }}
              className="h-10 w-12 border-0 bg-transparent text-center text-body-sm font-semibold focus:outline-none"
            />
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={pending || buyNowPending || Number(quantity) >= 99}
              onClick={() => {
                setQuantity(String(Math.min(99, Number(quantity) + 1)));
                setAdded(false);
                setError(null);
              }}
              className="grid size-11 place-items-center rounded-e-xl text-foreground hover:bg-surface-tint disabled:opacity-40"
            >
              <Plus size={15} aria-hidden="true" />
            </button>
          </div>
          <Button
            type="submit"
            variant="primary"
            size={compact ? 'sm' : 'md'}
            disabled={pending || buyNowPending}
            loading={pending}
            className="min-h-12 flex-1 justify-center rounded-xl bg-primary-950 px-6 text-on-primary"
          >
            {pending ? 'Adding…' : added ? 'Added to bag' : 'Add to bag'}
          </Button>
          {showBuyNow ? (
            <button
              type="button"
              disabled={pending || buyNowPending}
              onClick={handleBuyNowInstant}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent-fill px-5 py-2.5 text-caption font-extrabold tracking-wider text-on-accent uppercase shadow-sm transition-transform hover:scale-103 disabled:opacity-50"
            >
              <ShoppingBag size={15} aria-hidden="true" />
              <span>{buyNowPending ? 'Redirecting…' : 'Order now'}</span>
            </button>
          ) : null}
        </div>
        <Text size="caption" tone="muted">
          Cash on delivery
        </Text>
        {added ? (
          <div className="flex flex-wrap items-center gap-3">
            <Text size="caption" className="text-accent-700" role="status">
              Added to cart.
            </Text>
            <AppLink
              href="/cart"
              className="inline-flex items-center gap-1 text-caption font-extrabold text-primary underline"
            >
              <ShoppingCart size={13} aria-hidden="true" />
              View Cart
            </AppLink>
            <AppLink
              href="/checkout"
              className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-caption font-extrabold text-on-primary no-underline"
            >
              Proceed to Checkout →
            </AppLink>
          </div>
        ) : null}
        {error !== null ? (
          <Text size="caption" className="text-danger-600" role="alert">
            {error}
          </Text>
        ) : null}
      </div>
    </form>
  );
}
