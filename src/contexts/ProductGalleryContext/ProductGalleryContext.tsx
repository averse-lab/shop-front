"use client";

import { FC, PropsWithChildren, createContext, useState } from "react";

import { StateSetter } from "@lib/types";

type ContextValue = {
  /** URL of the image the gallery should bring to the front, set by the variant selector. */
  frontImageUrl: string | undefined;
  setFrontImageUrl: StateSetter<string | undefined> | undefined;
};

const init: ContextValue = {
  frontImageUrl: undefined,
  setFrontImageUrl: undefined,
};

export const ProductGalleryContext = createContext<ContextValue>(init);

export const ProductGalleryContextProvider: FC<PropsWithChildren> = (props) => {
  const { children } = props;

  const [frontImageUrl, setFrontImageUrl] = useState<ContextValue["frontImageUrl"]>(
    init.frontImageUrl,
  );

  return (
    <ProductGalleryContext.Provider value={{ frontImageUrl, setFrontImageUrl }}>
      {children}
    </ProductGalleryContext.Provider>
  );
};
