"use client";

import { FC, use, useState, useTransition } from "react";

import { RiExternalLinkLine, RiLoader5Line } from "@remixicon/react";
import { clsx } from "clsx";

import {
  Selection,
  checkIsUniqueSize,
  getMatchingVariants,
  getPrice,
  getSelectionImageUrl,
  isValueAvailable,
  selectValue,
} from "@components/[slug]/ProductInteractive/_internal/ProductInteractive.utils";
import { addItemAction } from "@components/[slug]/ProductInteractive/_internal/ProductIntercative.actions";
import { Dropdown } from "@components/Dropdown/Dropdown";
import { Button } from "@components/ui/button";

import { Dictionary, Locale } from "@lib/i18n/types";
import { getPixelContentId, trackPixelEvent } from "@lib/meta-pixel";
import { ProductOption, ProductVariant } from "@lib/shopify/types";
import { formatPrice } from "@lib/utils";

import { CartContext } from "@contexts/CartContext/CartContext";
import { ProductGalleryContext } from "@contexts/ProductGalleryContext/ProductGalleryContext";

import { AvailabilityIndicator } from "./AvailabilityIndicator";

const VARIANT_SELECTOR_NAME = "variant-selector";

type IProps = {
  options: ProductOption[];
  variants: ProductVariant[];
  dictionary: Dictionary;
  shippingDelays: string | null;
  lang: Locale;
};

export const ProductInteractive: FC<IProps> = (props) => {
  const { options, variants, dictionary, shippingDelays, lang } = props;

  const [selection, setSelection] = useState<Selection>({});
  const [isPending, startTransition] = useTransition();
  const [hasError, setHasError] = useState(false);
  const { setCart, setCartOpen } = use(CartContext) || {};
  const { setFrontImageUrl } = use(ProductGalleryContext);

  const uniqueSize = checkIsUniqueSize(variants);
  const matchingVariants = getMatchingVariants(variants, selection);
  const missingOptionIndex = uniqueSize
    ? -1
    : options.findIndex(({ name }) => selection[name] === undefined);
  const selectedVariant = missingOptionIndex === -1 ? matchingVariants[0] : undefined;
  // An unpurchasable combination can only be left by a catalogue inconsistency: fall back to all.
  const { price, isFrom } = getPrice(matchingVariants.length > 0 ? matchingVariants : variants);

  const updateSelection = (optionIndex: number, valueIndex: number) => {
    const newSelection = selectValue(
      variants,
      options,
      selection,
      optionIndex,
      options[optionIndex].values[valueIndex],
    );

    setSelection(newSelection);

    // No image for this selection: leave the gallery as it is.
    const imageUrl = getSelectionImageUrl(variants, newSelection);

    if (imageUrl !== undefined) {
      setFrontImageUrl?.(imageUrl);
    }
  };

  const addToCart = () => {
    const variant = selectedVariant;

    if (variant === undefined) {
      // Selection incomplete: send the user to the first missing selector instead of doing nothing.
      const select = document.getElementById(
        `${VARIANT_SELECTOR_NAME}-${missingOptionIndex}`,
      ) as HTMLSelectElement | null;

      select?.focus();
      try {
        select?.showPicker();
      } catch {
        // showPicker is unsupported or blocked: focus alone is enough.
      }

      return;
    }

    startTransition(async () => {
      const cart = await addItemAction(variant.id);

      if (cart instanceof Error) {
        setHasError(true);
        return;
      }

      setHasError(false);

      const contentId = getPixelContentId(variant.id);

      trackPixelEvent("AddToCart", {
        content_ids: [contentId],
        content_type: "product",
        contents: [{ id: contentId, quantity: 1 }],
        value: Number(variant.price.amount),
        currency: variant.price.currencyCode,
      });

      if (!setCartOpen || !setCart) {
        return;
      }

      setCartOpen(true);
      setCart(cart);
    });
  };

  return (
    <>
      <p className={clsx("text-sm font-light", "mb-6")}>
        {isFrom ? `${dictionary.product.from} ` : null}
        {formatPrice(price.amount, price.currencyCode)}
      </p>
      <div className={clsx("mb-8", "flex flex-col gap-6")}>
        {uniqueSize ? (
          <p className='font-medium'>{dictionary.product.uniqueSize}</p>
        ) : (
          <>
            {options.map((option, optionIndex) => {
              const selectedValueIndex = option.values.indexOf(selection[option.name] ?? "");

              return (
                <Dropdown
                  key={option.id}
                  name={`${VARIANT_SELECTOR_NAME}-${optionIndex}`}
                  onChange={(valueIndex) => updateSelection(optionIndex, valueIndex)}
                  options={option.values.map((value) => ({
                    value,
                    display: value,
                    disabled: !isValueAvailable(variants, options, selection, optionIndex, value),
                  }))}
                  placeholder={option.name}
                  selectedIndex={selectedValueIndex !== -1 ? selectedValueIndex : undefined}
                />
              );
            })}
            <a
              className={clsx("flex items-center gap-2 self-start", "font-abhaya text-sm")}
              href={`/manual/${lang}/manual.pdf`}
              rel='noopener noreferrer'
              target='_blank'
            >
              {dictionary.product.sizeGuide}
              <RiExternalLinkLine size={20} />
            </a>
          </>
        )}
      </div>
      <Button className={clsx("w-full", "gap-2")} onClick={addToCart}>
        {isPending ? (
          <>
            {dictionary.product.addingToCart}
            <RiLoader5Line className={clsx("animate-spin")} />
          </>
        ) : missingOptionIndex !== -1 ? (
          `${dictionary.product.select} ${options[missingOptionIndex].name}`
        ) : (
          dictionary.product.addToCart
        )}
      </Button>
      {hasError ? (
        <p className={clsx("mt-3", "font-abhaya text-sm")} role='alert'>
          {dictionary.cart.error}
        </p>
      ) : null}
      <AvailabilityIndicator
        dictionary={dictionary}
        // inStock={!variants[selectedIndex].currentlyNotInStock}
        inStock={true}
        shippingDelays={shippingDelays}
      />
    </>
  );
};
