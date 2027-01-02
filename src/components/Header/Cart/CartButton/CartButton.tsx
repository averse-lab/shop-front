import { FC, MouseEventHandler } from "react";

import { ShoppingBagIcon } from "@heroicons/react/24/outline";
import { clsx } from "clsx";

import { Button } from "@components/ui/button";

interface IProps {
  className?: string;
  quantity?: number;
  onClick: MouseEventHandler<HTMLButtonElement>;
  ariaLabel: string;
}

export const CartButton: FC<IProps> = (props) => {
  const { className, quantity, onClick, ariaLabel } = props;

  return (
    <div className={clsx(className, "relative")}>
      <Button
        aria-label={ariaLabel}
        className={clsx("text-black")}
        onClick={onClick}
        size='icon'
        variant='flat'
      >
        <span className={clsx("relative", "h-[22px] w-[22px]")}>
          {/* 1.09 in the icon's 24-unit grid renders as a 1px line at 22px. */}
          <ShoppingBagIcon className={clsx("h-full w-full")} strokeWidth={1.09} />
          {quantity !== undefined && quantity > 0 && (
            <span
              className={clsx(
                "absolute left-[13px] top-3",
                "h-3 min-w-3 px-[3px]",
                "rounded-full bg-black",
                "text-center text-[9px] font-normal tabular-nums leading-3 text-white",
              )}
            >
              {quantity}
            </span>
          )}
        </span>
      </Button>
    </div>
  );
};
