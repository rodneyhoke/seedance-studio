type Props = {
  className?: string;
  title?: string;
};

export function Logo({ className, title = "Seedance Studio" }: Props) {
  return (
    <svg
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <defs>
        <linearGradient id="sd-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="oklch(0.62 0.22 265)" />
          <stop offset="100%" stopColor="oklch(0.48 0.24 272)" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="8" fill="url(#sd-grad)" />
      <path
        d="M11.5 10.2c0-1.4 1.1-2.5 2.5-2.5h4.2c1.4 0 2.5 1.1 2.5 2.5v.4c0 .7-.6 1.3-1.3 1.3H13c-.9 0-1.6.7-1.6 1.6 0 1 .8 1.8 1.8 1.8h3.7c3 0 5.4 2.4 5.4 5.3 0 3-2.4 5.4-5.4 5.4h-3.9c-1.4 0-2.5-1.1-2.5-2.5v-.4c0-.7.6-1.3 1.3-1.3h6.5c.9 0 1.6-.8 1.6-1.7 0-1-.8-1.8-1.8-1.8h-3.7c-3 0-5.3-2.4-5.3-5.3 0-.3 0-.5.1-.8z"
        fill="#fff"
      />
    </svg>
  );
}
