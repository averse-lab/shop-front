"use client";

import { FC, useRef, useState } from "react";

import clsx from "clsx";
import { InView } from "react-intersection-observer";

import { Dictionary, Locale } from "@lib/i18n/types";
import { CATEGORIES, PAGES } from "@lib/routing/constants";
import { Product } from "@lib/shopify/types";

import { Filter } from "../FilterSelector/_internal/FilterSelector.types";
import { FilterSelector } from "../FilterSelector/FilterSelector";
import { ProductPreview } from "../ProductPreview/ProductPreview";

export type IProps = {
  products: Product[];
  lang: Locale;
  className?: string;
  dictionary: Dictionary;
  categoryUrlSegment: string;
};

export const ProductsGrid: FC<IProps> = (props) => {
  const { products, lang, className, dictionary, categoryUrlSegment } = props;

  const [initAnimationsOver, setInitAnimationsOver] = useState(false);

  const productsInViewAtInit = useRef(0);
  const productsVisible = useRef(0);

  const filters: Filter[] = Object.values(CATEGORIES).map<Filter>(({ url, i18nKey }) => ({
    url,
    display: dictionary.categories[i18nKey],
    shortDisplay: i18nKey === "allProducts" ? dictionary.categories.allProductsShort : undefined,
  }));

  const selectedFilterIndex = filters.reduce((selectedFilterIndex, filter, idx) => {
    return filter.url === categoryUrlSegment ? idx : selectedFilterIndex;
  }, 0);

  const onAnimationEnd = () => {
    if (initAnimationsOver) {
      return;
    }

    productsVisible.current += 1;

    if (productsInViewAtInit.current !== productsVisible.current) {
      return;
    }

    setInitAnimationsOver(true);
  };

  return (
    <>
      <div
        className={clsx(
          className,
          "mx-1 grid grid-cols-2 items-start gap-x-1 md:container md:mx-auto md:gap-x-3 lg:grid-cols-4",
        )}
      >
        {products.map(
          (product, idx) =>
            !product.customMetafields.hideOnWebsite && (
              <ProductPreview
                currency={product.priceRange.maxVariantPrice.currencyCode}
                href={`/${lang}/${PAGES.shop.url}/${product.productType}/${product.handle}`}
                imageUrl={
                  product.productImage?.reference.image.url || product.featuredImage?.url || ""
                }
                index={idx}
                key={product.id}
                lang={lang}
                light={product.customMetafields.darkFeaturedImage || false}
                onAnimationEnd={onAnimationEnd}
                price={product.priceRange.minVariantPrice.amount}
                pricePrefix={
                  product.priceRange.minVariantPrice.amount !==
                  product.priceRange.maxVariantPrice.amount
                    ? dictionary.product.from
                    : undefined
                }
                productsInViewAtInit={productsInViewAtInit}
                title={product.title}
              />
            ),
        )}
      </div>
      <InView initialInView>
        {({ ref }) => {
          return (
            <>
              <div ref={ref}></div>
              <FilterSelector
                className={clsx(
                  // Mobile: sticky inside the page so it rests above the footer instead of covering it.
                  "sticky bottom-2 z-10 mx-2 mb-2 mt-2 lg:fixed lg:bottom-auto lg:left-0 lg:right-0 lg:top-[96px] lg:m-0 lg:w-screen",
                  "transition-all duration-200 ease-out lg:translate-y-0",
                )}
                filters={filters}
                lang={lang}
                selectedFilterIndex={selectedFilterIndex}
              />
            </>
          );
        }}
      </InView>
    </>
  );
};
