"use client";

import { FC, MouseEvent, use, useEffect, useRef } from "react";

import { clsx } from "clsx";

import { Backdrop } from "@components/Backdrop";
import { Button } from "@components/ui/button";

import { withCampaignTags } from "@lib/campaign-tags";
import { useBodyScrollLocker, useClickOutsideDetector, useConsent } from "@lib/hooks";
import { Dictionary, Locale } from "@lib/i18n/types";
import { withPixelClickId } from "@lib/meta-pixel";
import { formatPrice } from "@lib/utils";

import { CartContext } from "@contexts/CartContext/CartContext";

import { getCartAction } from "./_internal/Cart.actions";
import s from "./_internal/Cart.module.scss";
import { CartButton } from "./CartButton/CartButton";
import { CartItem } from "./CartItem/CartItem";

interface IProps {
  className?: string;
  dictionary: Dictionary;
  lang: Locale;
}

export const Cart: FC<IProps> = (props) => {
  const { dictionary, lang, className } = props;
  const { openCartAriaLabel, closeCartAriaLabel } = dictionary.header;

  const { setCart, cart, cartOpen, setCartOpen } = use(CartContext);
  const cartRef = useRef<HTMLDivElement>(null);

  const consent = useConsent();

  // Fetched again whenever the cookie choice changes: the checkout URL carries that choice.
  useEffect(() => {
    if (!setCart || consent === undefined) {
      return;
    }

    let outdated = false;

    (async () => {
      const fetchedCart = await getCartAction();

      if (!outdated) {
        setCart(fetchedCart);
      }
    })();

    return () => {
      outdated = true;
    };
  }, [setCart, consent]);

  const openCart = () => {
    if (!setCartOpen) {
      return;
    }

    setCartOpen(true);
  };

  const closeCart = () => {
    if (!setCartOpen) {
      return;
    }

    setCartOpen(false);
  };

  const hasItems = cart !== undefined && cart.totalQuantity !== 0;
  const checkoutDisabled = !hasItems;

  // Runs on pointer down as well as click so that opening the link in a new tab is covered.
  // Starts from the cart's own URL each time, so nothing added earlier outlives a withdrawn consent.
  const addAttributionToCheckout = (event: MouseEvent<HTMLAnchorElement>) => {
    if (checkoutDisabled) {
      return;
    }

    event.currentTarget.href = withCampaignTags(withPixelClickId(cart.checkoutUrl));
  };

  useClickOutsideDetector(cartRef.current, closeCart, cartOpen);

  useEffect(() => {
    if (!cartOpen || !setCartOpen) {
      return;
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCartOpen(false);
      }
    };

    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [cartOpen, setCartOpen]);
  useBodyScrollLocker(cartOpen);

  return (
    <>
      <Backdrop activate={cartOpen} />
      <CartButton
        ariaLabel={openCartAriaLabel}
        className={className}
        onClick={openCart}
        quantity={cart?.totalQuantity}
      />
      <div
        className={clsx(
          "fixed right-0 top-0 z-20",
          "h-dvh w-screen md:w-[440px]",
          "flex flex-col",
          "border-neutral-200 bg-white text-black md:border-l",
          "transition-all duration-500 ease-in-out",
          cartOpen ? "opacity-100" : "translate-x-full opacity-0",
        )}
        ref={cartRef}
      >
        <div
          className={clsx(
            "h-14 shrink-0 px-6 md:h-16",
            "flex items-center justify-between",
            "border-b border-neutral-200",
          )}
        >
          <p className={clsx("text-base uppercase")}>
            {dictionary.cart.title}
            {hasItems ? (
              <span className={clsx("ml-2", "text-neutral-500")}>({cart.totalQuantity})</span>
            ) : null}
          </p>
          <Button
            aria-label={closeCartAriaLabel}
            className={clsx("text-black")}
            onClick={closeCart}
            size='icon'
            variant='flat'
          >
            <svg fill='none' height='18' width='18' xmlns='http://www.w3.org/2000/svg'>
              <path d='m.5.5 17 17M.5 17.5l17-17' stroke='currentColor' strokeWidth='1' />
            </svg>
          </Button>
        </div>
        {hasItems && setCart !== undefined ? (
          <div
            className={clsx(
              s["cart__items-wrapper"],
              "flex-1 px-6",
              "flex flex-col divide-y divide-neutral-200",
              "overflow-y-auto",
            )}
          >
            {cart.lines.map((item) => (
              <CartItem
                className={clsx("py-5")}
                dictionary={dictionary}
                item={item}
                key={item.id}
                lang={lang}
                setCart={setCart}
              />
            ))}
          </div>
        ) : (
          <div className={clsx("flex flex-1 items-center justify-center", "px-6")}>
            <p>{dictionary.cart.empty}</p>
          </div>
        )}
        <div
          className={clsx(
            "shrink-0 px-6 pb-6 pt-5",
            "flex flex-col gap-3",
            "border-t border-neutral-200",
          )}
        >
          {hasItems ? (
            <>
              <p className={clsx("font-abhaya text-sm text-neutral-500")}>
                {dictionary.product.madeToOrder}
              </p>
              <div className={clsx("flex items-baseline justify-between", "text-base uppercase")}>
                <p>{dictionary.cart.total}</p>
                <p>
                  {formatPrice(cart.cost.totalAmount.amount, cart.cost.totalAmount.currencyCode)}
                </p>
              </div>
              <p className={clsx("font-abhaya text-sm text-neutral-500")}>
                {dictionary.cart.shipping} · {dictionary.cart.shippingHint}
              </p>
            </>
          ) : null}
          <Button
            asChild
            className={clsx(
              "mt-2 w-full text-white hover:text-white",
              "after:border-black after:bg-black hover:after:bg-black",
            )}
            disabled={checkoutDisabled}
          >
            {/* A plain anchor: `Link` navigates to its `href` prop, ignoring what the handlers add. */}
            <a
              href={checkoutDisabled ? undefined : cart.checkoutUrl}
              onClick={addAttributionToCheckout}
              onPointerDown={addAttributionToCheckout}
            >
              {dictionary.cart.checkout}
            </a>
          </Button>
        </div>
      </div>
    </>
  );
};
