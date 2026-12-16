import React, { useId } from "react";

/**
 * The cube from the docs logo alone, with its gradient, so a rail or top bar
 * that shows the mark matches the logo the docs sidebar opens with. For
 * stories only.
 */
export function EasyPostDocsMark() {
  const gradientId = useId();
  return (
    <svg
      viewBox="99.5 75.5 215 243"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="-440.43"
          y1="465.58"
          x2="-273.87"
          y2="632.14"
          gradientTransform="translate(564 746) scale(1 -1)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#164dff" />
          <stop offset="1" stopColor="#a2b8ff" />
        </linearGradient>
      </defs>
      <path
        d="M314.08,249.95v-15.66l-102.5,59.18c-2.93,1.69-6.53,1.69-9.46,0l-48.88-28.22v-24.76l48.88,28.22c2.93,1.69,6.53,1.69,9.46,0l102.5-59.18v-24.76l-102.5,59.18c-2.93,1.69-6.53,1.69-9.46,0l-48.88-28.22v-24.76l48.88,28.22c2.93,1.69,6.53,1.69,9.46,0l102.5-59.18v-15.66c0-5.63-3-10.84-7.88-13.65l-91.46-52.82c-4.88-2.82-10.890-2.82-15.76,0l-91.47,52.81c-4.88,2.81-7.88,8.02-7.88,13.65v105.61c0,5.63,3,10.84,7.88,13.65l91.46,52.81c4.88,2.82,10.89,2.82,15.76,0l91.46-52.81c4.88-2.82,7.88-8.02,7.88-13.65h0Z"
        fill={`url(#${gradientId})`}
      />
    </svg>
  );
}
