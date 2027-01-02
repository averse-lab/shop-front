import { FC } from "react";

import { MinusIcon, PlusIcon } from "@heroicons/react/24/outline";
import { clsx } from "clsx";

import { Spinner } from "@components/icons/Spinner/Spinner";

import { Dictionary } from "@lib/i18n/types";

type IProps = {
  className?: string;
  quantity: number;
  pending: boolean;
  onChange: (quantity: number) => void;
  dictionary: Dictionary;
};

const BTN_CLASSES = clsx(
  "h-11 w-11 lg:h-7 lg:w-7",
  "flex items-center justify-center",
  "text-black disabled:opacity-50",
  "[&>svg]:h-4 [&>svg]:w-4 [&>svg]:transition-all [&>svg]:duration-200 [&>svg]:ease-out",
  "lg:hover:[&>svg]:scale-105 lg:hover:[&>svg]:stroke-[1.75]",
);

export const QuantitySelector: FC<IProps> = (props) => {
  const { className, quantity, pending, onChange, dictionary } = props;
  const { decreaseQuantity, increaseQuantity } = dictionary.cart;

  return (
    <div className={clsx(className, "flex items-center", "border border-black")}>
      <button
        aria-label={decreaseQuantity}
        className={BTN_CLASSES}
        disabled={pending}
        onClick={() => onChange(quantity - 1)}
        type='button'
      >
        <MinusIcon />
      </button>
      {pending ? (
        <Spinner className={clsx("h-4 w-4")} />
      ) : (
        <p className={clsx("text-center font-abhaya text-sm text-black", "min-w-[16px]")}>
          {quantity}
        </p>
      )}
      <button
        aria-label={increaseQuantity}
        className={BTN_CLASSES}
        disabled={pending}
        onClick={() => onChange(quantity + 1)}
        type='button'
      >
        <PlusIcon />
      </button>
    </div>
  );
};
