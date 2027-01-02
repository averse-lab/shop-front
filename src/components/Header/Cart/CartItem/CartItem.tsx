"use client";

import { FC, useState, useTransition } from "react";

import { clsx } from "clsx";
import Link from "next/link";

import { ShopifyImage } from "@components/ShopifyImage/ShopifyImage";

import { Dictionary, Locale } from "@lib/i18n/types";
import { PAGES } from "@lib/routing/constants";
import { Cart, CartItem as ShopifyCartItem } from "@lib/shopify/types";
import { StateSetter } from "@lib/types";
import { formatPrice } from "@lib/utils";

import {
  removeItem,
  updateItemQuantity,
} from "./QuantitySelector/_internal/QuantitySelector.actions";
import { QuantitySelector } from "./QuantitySelector/QuantitySelector";

type IProps = {
  className?: string;
  item: ShopifyCartItem;
  lang: Locale;
  setCart: StateSetter<Cart | undefined>;
  dictionary: Dictionary;
};

export const CartItem: FC<IProps> = (props) => {
  const { item, lang, setCart, className, dictionary } = props;
  const { merchandise, cost, quantity } = item;
  const { product, selectedOptions } = merchandise;
  const image = merchandise.image ?? product.featuredImage;
  const productHref = `/${lang}/${PAGES.shop.url}/${product.productType}/${product.handle}`;

  const uniqueSize = selectedOptions.length === 1 && selectedOptions[0].name === "Title";

  const [isPending, startTransition] = useTransition();
  const [hasError, setHasError] = useState(false);

  const changeQuantity = (newQuantity: number) => {
    startTransition(async () => {
      const cart =
        newQuantity === 0
          ? await removeItem(item.id)
          : await updateItemQuantity({
              lineId: item.id,
              variantId: merchandise.id,
              quantity: newQuantity,
            });

      if (cart instanceof Error) {
        setHasError(true);
        return;
      }

      setHasError(false);
      setCart(cart);
    });
  };

  return (
    <div className={clsx(className, "flex flex-col gap-1")}>
      <div className={clsx("flex gap-4")}>
        <Link className={clsx("shrink-0")} href={productHref} hrefLang={lang}>
          <ShopifyImage
            alt={`${product.title} photography`}
            className={clsx("h-24 w-24 md:h-[120px] md:w-[120px]", "object-cover object-center")}
            height={120}
            src={image !== null ? image.url : ""}
            width={120}
          />
        </Link>
        <div className={clsx("flex min-w-0 flex-1 flex-col justify-between gap-3")}>
          <div className={clsx("flex items-start justify-between gap-4")}>
            <div className={clsx("flex min-w-0 flex-col")}>
              <Link
                className={clsx(
                  "text-sm uppercase text-black md:text-base",
                  "[overflow-wrap:anywhere]",
                )}
                href={productHref}
                hrefLang={lang}
              >
                {product.title}
              </Link>
              <p className={clsx("font-abhaya text-sm font-light uppercase text-black")}>
                {uniqueSize
                  ? dictionary.product.uniqueSize
                  : selectedOptions.map((option) => option.value).join(" / ")}
              </p>
            </div>
            <p className={clsx("shrink-0", "text-sm uppercase text-black md:text-base")}>
              {formatPrice(cost.totalAmount.amount, cost.totalAmount.currencyCode)}
            </p>
          </div>
          <div className={clsx("flex items-end justify-between gap-4")}>
            <button
              className={clsx(
                "font-abhaya text-sm text-neutral-500 underline underline-offset-2",
                "disabled:opacity-50 lg:hover:text-black",
              )}
              disabled={isPending}
              onClick={() => changeQuantity(0)}
              type='button'
            >
              {dictionary.cart.remove}
            </button>
            <QuantitySelector
              dictionary={dictionary}
              onChange={changeQuantity}
              pending={isPending}
              quantity={quantity}
            />
          </div>
        </div>
      </div>
      {hasError ? (
        <p className={clsx("font-abhaya text-sm text-black")} role='alert'>
          {dictionary.cart.error}
        </p>
      ) : null}
    </div>
  );
};
