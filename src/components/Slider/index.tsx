"use client";

import {
  Children,
  FC,
  PropsWithChildren,
  cloneElement,
  isValidElement,
  useEffect,
  useState,
} from "react";

import { clsx } from "clsx";
import { EmblaOptionsType } from "embla-carousel";
import useEmblaCarousel from "embla-carousel-react";

type IProps = {
  className?: string;
  options?: EmblaOptionsType;
  /** Index of a slide to bring to the front: scrolled to in the carousel, moved first when stacked. */
  frontIndex?: number;
} & PropsWithChildren;

export const Slider: FC<IProps> = (props) => {
  const { children, className, options, frontIndex } = props;

  const [ref, emblaApi] = useEmblaCarousel(options);
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);

  useEffect(() => {
    if (!emblaApi) {
      return;
    }

    const onSelect = () => {
      setActiveSlideIndex(emblaApi.selectedScrollSnap());
    };

    emblaApi.on("select", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi || frontIndex === undefined) {
      return;
    }

    // From `lg` up the carousel is off and the slides are stacked: show the reordered slide.
    if (window.matchMedia("(min-width: 1024px)").matches) {
      emblaApi.slideNodes()[frontIndex]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }

    emblaApi.scrollTo(frontIndex);
  }, [emblaApi, frontIndex]);

  // `toArray` drops empty children (e.g. a conditional slide), so indexes match the rendered slides.
  const slides = Children.toArray(children);
  const slidesCount = slides.length;

  return (
    <div className={clsx(className, "flex flex-col")}>
      <div className={clsx("embla", "overflow-hidden")} ref={ref}>
        <div className={clsx("embla__container", "flex")}>
          {slides.map((child, idx) => {
            if (isValidElement(child)) {
              const props = {
                className: clsx(
                  child.props.className,
                  "embla__slide",
                  "flex-[0_0_100%]",
                  "min-w-0",
                  idx === frontIndex && "lg:order-first",
                ),
                key: idx,
              };

              return cloneElement(child, props);
            }

            return child;
          })}
        </div>
      </div>
      <div
        className={clsx(
          "lg:hidden",
          "h-[3px]",
          "-translate-x-full bg-black transition-all duration-200 ease-out",
        )}
        style={{
          width: `${(1 / slidesCount) * 100}%`,
          transform: `translateX(${(activeSlideIndex / slidesCount) * 100}vw)`,
        }}
      ></div>
      <p
        aria-hidden
        className={clsx("lg:hidden", "px-6 pt-2", "text-right text-xs font-light text-neutral-600")}
      >
        {activeSlideIndex + 1} / {slidesCount}
      </p>
    </div>
  );
};
