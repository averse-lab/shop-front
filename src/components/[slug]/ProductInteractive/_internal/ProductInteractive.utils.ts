import { ProductOption, ProductVariant } from "@lib/shopify/types";

/** The value picked for each option, keyed by option name. A missing key is an unpicked option. */
export type Selection = Record<string, string | undefined>;

export const checkIsUniqueSize = (variants: ProductVariant[]): boolean => {
  return (
    variants.length === 1 &&
    variants[0].selectedOptions.length === 1 &&
    variants[0].selectedOptions[0].name === "Title"
  );
};

/** Variants compatible with every picked value; unpicked options match anything. */
export const getMatchingVariants = (
  variants: ProductVariant[],
  selection: Selection,
): ProductVariant[] => {
  return variants.filter((variant) =>
    variant.selectedOptions.every(
      ({ name, value }) => selection[name] === undefined || selection[name] === value,
    ),
  );
};

/**
 * A value is available when a purchasable variant carries it together with the values picked for
 * the options placed before it. Later options never restrict earlier ones, so a customer can
 * always change an earlier choice.
 */
export const isValueAvailable = (
  variants: ProductVariant[],
  options: ProductOption[],
  selection: Selection,
  optionIndex: number,
  value: string,
): boolean => {
  const constraint: Selection = { [options[optionIndex].name]: value };

  options.slice(0, optionIndex).forEach(({ name }) => {
    constraint[name] = selection[name];
  });

  return getMatchingVariants(variants, constraint).some((variant) => variant.availableForSale);
};

/** Picks a value and clears the later choices it makes unpurchasable. */
export const selectValue = (
  variants: ProductVariant[],
  options: ProductOption[],
  selection: Selection,
  optionIndex: number,
  value: string,
): Selection => {
  const next: Selection = { ...selection, [options[optionIndex].name]: value };

  options.forEach(({ name }, idx) => {
    const picked = next[name];

    if (idx <= optionIndex || picked === undefined) {
      return;
    }

    if (!isValueAvailable(variants, options, next, idx, picked)) {
      next[name] = undefined;
    }
  });

  return next;
};

/** The lowest price among the variants, and whether some of them cost more. */
export const getPrice = (variants: ProductVariant[]) => {
  const cheapest = variants.reduce((min, variant) =>
    Number(variant.price.amount) < Number(min.price.amount) ? variant : min,
  );

  return {
    price: cheapest.price,
    isFrom: variants.some((variant) => variant.price.amount !== cheapest.price.amount),
  };
};

/**
 * The image to bring to the front for a selection: the one its matching variants all share.
 * Shopify gives a variant without an image the product's featured image, so images only mean
 * something when they differ across the product; otherwise the gallery is left alone.
 */
export const getSelectionImageUrl = (
  variants: ProductVariant[],
  selection: Selection,
): string | undefined => {
  const hasDistinctImages = variants.some(
    (variant) => variant.image?.url !== variants[0].image?.url,
  );
  const matchingVariants = getMatchingVariants(variants, selection);
  const url = matchingVariants[0]?.image?.url;

  return hasDistinctImages &&
    url !== undefined &&
    matchingVariants.every((variant) => variant.image?.url === url)
    ? url
    : undefined;
};
