"use client";

import { ComponentProps, FC, use } from "react";

import { Slider } from "@components/Slider";

import { ProductGalleryContext } from "@contexts/ProductGalleryContext/ProductGalleryContext";

type IProps = Omit<ComponentProps<typeof Slider>, "frontIndex"> & {
  /** Image URL of each slide, in order; `null` for a slide that is not a product image. */
  slideImageUrls: (string | null)[];
};

// The same Shopify image can come back with different query strings.
const withoutQuery = (url: string) => url.split("?")[0];

export const ProductGallery: FC<IProps> = (props) => {
  const { slideImageUrls, ...sliderProps } = props;

  const { frontImageUrl } = use(ProductGalleryContext);

  const frontIndex =
    frontImageUrl !== undefined
      ? slideImageUrls.findIndex(
          (url) => url !== null && withoutQuery(url) === withoutQuery(frontImageUrl),
        )
      : -1;

  return <Slider {...sliderProps} frontIndex={frontIndex !== -1 ? frontIndex : undefined} />;
};
