import { FC } from "react";

interface IProps {
  className?: string;
}

export const Monogram: FC<IProps> = (props) => {
  const { className } = props;

  return (
    <svg
      aria-hidden
      className={className}
      fill='currentColor'
      viewBox='0 0 20.94 19.86'
      xmlns='http://www.w3.org/2000/svg'
    >
      <path d='M0 10.4h20.94v2.84H0z' />
      <path d='M11.3 0h-1.11L3.73 14.34c-.8 1.79-1.41 2.93-1.82 3.41C1.36 18.4.72 18.78 0 18.9v.96h6.46v-.96c-.69 0-1.24-.08-1.66-.25-.3-.12-.53-.29-.68-.51-.15-.22-.23-.48-.23-.77 0-.25.05-.56.16-.91.11-.36.39-1.07.86-2.12l3.91-8.68L13 15.41c.45 1.04.71 1.67.78 1.91.08.24.12.44.12.62 0 .28-.11.49-.33.64-.31.21-.89.32-1.74.32h-.32v.96h9.44v-.96c-.76-.09-1.29-.3-1.56-.62-.28-.33-.82-1.44-1.63-3.33L11.3 0Z' />
    </svg>
  );
};
