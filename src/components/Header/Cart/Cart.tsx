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
import { SummaryItem } from "./SummaryItem/SummaryItem";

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

  const checkoutDisabled = cart === undefined || cart.totalQuantity === 0;

  // Runs on pointer down as well as click so that opening the link in a new tab is covered.
  // Starts from the cart's own URL each time, so nothing added earlier outlives a withdrawn consent.
  const addAttributionToCheckout = (event: MouseEvent<HTMLAnchorElement>) => {
    if (checkoutDisabled) {
      return;
    }

    event.currentTarget.href = withCampaignTags(withPixelClickId(cart.checkoutUrl));
  };

  useClickOutsideDetector(cartRef.current, closeCart, cartOpen);
  useBodyScrollLocker(cartOpen);

  return (
    <>
      <Backdrop activate={cartOpen} />
      <CartButton
        ariaLabel={openCartAriaLabel}
        className={clsx(
          className,
          "lg:[&:hover+div]:translate-x-[calc(100%-8px)]",
          cartOpen && "lg:[&:hover+div]:!-translate-x-2",
        )}
        onClick={openCart}
        quantity={cart?.totalQuantity}
      />
      <div
        className={clsx(
          "fixed right-0 top-0 z-20 md:top-2",
          "h-dvh w-screen px-6 pb-4 pt-6 md:h-auto md:max-h-[70vh] md:w-[450px] md:p-6",
          "flex flex-col justify-between gap-6",
          "bg-black backdrop-blur transition-all duration-500 ease-in-out",
          cartOpen ? "opacity-100 md:-translate-x-2" : "translate-x-full opacity-0",
        )}
        ref={cartRef}
      >
        <div className={clsx("flex flex-1 flex-col gap-6", "overflow-hidden")}>
          <button
            aria-label={closeCartAriaLabel}
            className={clsx(
              s["cart__close-btn"],
              "p-2 lg:p-1",
              "absolute left-5 top-5",
              "transition-all duration-200 ease-out",
            )}
            onClick={closeCart}
          >
            <svg
              className={clsx("h-6 w-6", "transition-all duration-200 ease-out")}
              fill='none'
              height='21'
              width='22'
              xmlns='http://www.w3.org/2000/svg'
            >
              <path d='m2.414 1.586 18 18M1.586 19.586l18-18' stroke='white' strokeWidth='4' />
            </svg>
          </button>
          {cart !== undefined && cart.totalQuantity !== 0 && setCart !== undefined ? (
            <div
              className={clsx(
                s["cart__items-wrapper"],
                "mt-14",
                "flex flex-1 flex-col gap-4",
                "overflow-y-scroll",
              )}
            >
              {cart.lines.map((item) => (
                <CartItem
                  dictionary={dictionary}
                  item={item}
                  key={item.id}
                  lang={lang}
                  setCart={setCart}
                />
              ))}
            </div>
          ) : (
            <div className={clsx("flex flex-1 items-center justify-center")}>
              <p className={clsx("md:py-40", "md:mt-4", "text-white")}>{dictionary.cart.empty}</p>
            </div>
          )}
        </div>
        <div className={clsx("flex flex-col gap-6")}>
          {cart !== undefined ? (
            <div className={clsx("flex flex-col gap-4")}>
              <SummaryItem
                metric={dictionary.cart.shipping}
                value={dictionary.cart.shippingHint}
                variant='shipping'
              />
              <SummaryItem
                metric={dictionary.cart.total}
                value={formatPrice(
                  cart.cost.totalAmount.amount,
                  cart.cost.totalAmount.currencyCode,
                )}
                variant='total'
              />
            </div>
          ) : null}
          <Button
            asChild
            className={clsx(
              "w-full text-black hover:text-black",
              "after:border-white after:bg-white hover:after:bg-white",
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
