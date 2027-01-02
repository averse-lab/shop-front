import { FC } from "react";

import { clsx } from "clsx";
import Link from "next/link";

import { Monogram } from "@components/icons/Monogram/Monogram";

import { Dictionary, Locale } from "@lib/i18n/types";

import { BurgerMenu } from "./BurgerMenu/BurgerMenu";
import { Cart } from "./Cart/Cart";

interface IProps {
  dictionary: Dictionary;
  lang: Locale;
}

export const Header: FC<IProps> = (props) => {
  const { dictionary, lang } = props;
  const { averseHomeAriaLabel } = dictionary.header;

  return (
    <header
      className={clsx(
        "fixed z-20",
        "h-14 w-full px-6 md:h-16",
        "grid grid-cols-3 items-center",
        "border-b border-neutral-200 bg-white",
      )}
    >
      <BurgerMenu className={clsx("justify-self-start")} dictionary={dictionary} lang={lang} />
      <Link
        aria-label={averseHomeAriaLabel}
        className={clsx("justify-self-center", "text-black")}
        href={`/${lang}`}
        hrefLang={lang}
      >
        <Monogram className={clsx("h-6 w-auto md:h-7")} />
      </Link>
      <Cart className={clsx("justify-self-end")} dictionary={dictionary} lang={lang} />
    </header>
  );
};
