"use client";

import { FC, useRef, useState } from "react";

import { RiArrowRightUpLine } from "@remixicon/react";
import { clsx } from "clsx";
import Link from "next/link";

import { Backdrop } from "@components/Backdrop";
import { Button } from "@components/ui/button";

import { useBodyScrollLocker, useClickOutsideDetector } from "@lib/hooks";
import { Dictionary, Locale } from "@lib/i18n/types";
import { LinkDetail } from "@lib/routing/types";

import { MAIN_NAV } from "./_internal/BurgerMenu.constants";

type IProps = {
  className?: string;
  dictionary: Dictionary;
  lang: Locale;
};

export const BurgerMenu: FC<IProps> = (props) => {
  const { className, dictionary, lang } = props;
  const { openBurgerMenuAriaLabel, closeBurgerMenuAriaLabel } = dictionary.header;

  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const openMenu = () => {
    setOpen(true);
  };

  const closeMenu = () => {
    setOpen(false);
  };

  useClickOutsideDetector(menuRef.current, closeMenu, open);
  useBodyScrollLocker(open);

  const nav: LinkDetail[] = Object.values(MAIN_NAV).map<LinkDetail>(({ url, i18nKey }) => ({
    href: `/${lang}/${url}`,
    display: dictionary.pages[i18nKey],
  }));

  return (
    <>
      <Backdrop activate={open} />
      <Button
        aria-label={openBurgerMenuAriaLabel}
        className={clsx(
          className,
          "text-black",
          "lg:[&:hover+div]:-translate-x-[calc(100%-8px)]",
          open && "lg:[&:hover+div]:!translate-x-2",
        )}
        onClick={openMenu}
        size='icon'
        variant='flat'
      >
        <svg fill='none' height='16' width='22' xmlns='http://www.w3.org/2000/svg'>
          <path d='M0 .5h22M0 8h22M0 15.5h22' stroke='currentColor' strokeWidth='1' />
        </svg>
      </Button>
      <div
        className={clsx(
          "fixed left-0 top-0 z-20 md:top-2",
          "h-dvh w-screen p-6 md:h-auto md:w-auto",
          "flex flex-col",
          "border-neutral-200 bg-white md:border",
          "uppercase text-black transition-all duration-500 ease-in-out",
          open ? "opacity-100 md:translate-x-2" : "-translate-x-full opacity-0",
        )}
        ref={menuRef}
      >
        <Button
          aria-label={closeBurgerMenuAriaLabel}
          className={clsx("absolute right-6 top-6", "text-black")}
          onClick={closeMenu}
          size='icon'
          variant='flat'
        >
          <svg fill='none' height='18' width='18' xmlns='http://www.w3.org/2000/svg'>
            <path d='m.5.5 17 17M.5 17.5l17-17' stroke='currentColor' strokeWidth='1' />
          </svg>
        </Button>
        <div
          className={clsx("flex flex-1 flex-col items-center justify-center", "md:px-24 md:py-16")}
        >
          {nav.map((link) => (
            <div
              className={clsx("relative", "transition-all lg:hover:translate-x-1")}
              key={link.display}
            >
              <Link
                className={clsx(
                  "relative block py-3 md:py-2",
                  "font-abhaya text-xl md:text-base",
                  "lg:[&:hover+svg]:translate-x-0 lg:[&:hover+svg]:opacity-100",
                )}
                href={link.href}
                hrefLang={lang}
                onClick={closeMenu}
              >
                {link.display}
              </Link>
              <RiArrowRightUpLine
                className={clsx(
                  "hidden lg:block",
                  "absolute bottom-0 left-[calc(100%+10px)] top-0 m-auto",
                  "-translate-x-1 opacity-0 transition-all",
                )}
                size={20}
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
