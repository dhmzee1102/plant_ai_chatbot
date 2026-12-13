export type CropIconId =
  | 'chili'
  | 'tomato'
  | 'cucumber'
  | 'japanese_cucumber'
  | 'okra'
  | 'long_bean'
  | 'french_bean'
  | 'kangkung'
  | 'cabbage'
  | 'sawi'
  | 'pumpkin'
  | 'luffa';

export function AgriCrestGraphic({ size = 68 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 68 68"
      fill="none"
      className="agri-crest-svg"
      aria-hidden="true"
      focusable="false"
    >
      {/* Outer botanical medallion */}
      <rect
        x="4"
        y="4"
        width="60"
        height="60"
        rx="18"
        fill="var(--bg-surface)"
        stroke="var(--border-control)"
        strokeWidth="1.5"
      />
      <rect
        x="9"
        y="9"
        width="50"
        height="50"
        rx="13"
        fill="var(--accent-subtle)"
        stroke="var(--accent)"
        strokeWidth="1.2"
        strokeOpacity="0.45"
      />

      {/* Open agronomy manual base */}
      <path
        d="M17 44.5C22.5 42.5 28.5 43.2 34 46.5C39.5 43.2 45.5 42.5 51 44.5V50C45.5 48.2 39.5 48.8 34 52C28.5 48.8 22.5 48.2 17 50V44.5Z"
        fill="var(--bg-surface)"
        stroke="var(--accent)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Rising central plant stem */}
      <path
        d="M34 46V20"
        stroke="var(--accent)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Left & right veined botanical leaves */}
      <path
        d="M34 37C25.5 36.5 19.5 31 19 23.5C26.5 23.5 32.5 28.5 34 37Z"
        fill="var(--bg-surface)"
        stroke="var(--accent)"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path
        d="M34 33C42.5 32.5 48.5 27 49 19.5C41.5 19.5 35.5 24.5 34 33Z"
        fill="var(--bg-surface)"
        stroke="var(--accent)"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />

      {/* Ripening harvest berry/fruit accent at crown */}
      <circle
        cx="34"
        cy="16.5"
        r="3.6"
        fill="var(--terracotta)"
      />
    </svg>
  );
}

export function CropVectorIcon({
  cropId,
  size = 26,
}: {
  cropId: CropIconId;
  size?: number;
}) {
  switch (cropId) {
    case 'chili':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" focusable="false">
          <path d="M17.5 4.5C18.5 3.2 20.2 3 21.5 3.6" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M14.5 7C16.2 5.6 18.8 5.8 20 7.5" stroke="var(--accent)" strokeWidth="1.9" strokeLinecap="round" />
          <path
            d="M15 7.1C10.8 10.6 8.4 17.2 11.4 22.8C12.1 24 13.8 24.2 14.4 22.9C15 21.8 14.5 20.4 14.7 18.8C15.1 15.5 17.4 12 19.8 8C18.3 6.6 16.5 6.4 15 7.1Z"
            fill="var(--terracotta-subtle)"
            stroke="var(--terracotta)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'tomato':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" focusable="false">
          <circle cx="14" cy="15.8" r="8.2" fill="var(--terracotta-subtle)" stroke="var(--terracotta)" strokeWidth="1.75" />
          <path
            d="M14 4.5V8.2M9.8 7.2L14 9.2L18.2 7.2M11 10.2L14 8.4L17 10.2"
            stroke="var(--accent)"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'cucumber':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" focusable="false">
          <path d="M19 4.8C20.8 3.8 23 4.6 22.6 6.5" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" />
          <rect
            x="16.6"
            y="5.4"
            width="6.6"
            height="18"
            rx="3.3"
            transform="rotate(28 16.6 5.4)"
            fill="var(--accent-subtle)"
            stroke="var(--accent)"
            strokeWidth="1.75"
          />
          <path d="M17.2 9.8L10.8 20.8" stroke="var(--accent)" strokeWidth="1.2" strokeLinecap="round" strokeDasharray="2 2.2" />
        </svg>
      );

    case 'japanese_cucumber':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" focusable="false">
          <rect
            x="15.8"
            y="4.2"
            width="5.4"
            height="19.2"
            rx="2.7"
            transform="rotate(22 15.8 4.2)"
            fill="var(--accent-subtle)"
            stroke="var(--accent)"
            strokeWidth="1.75"
          />
          <path
            d="M6.5 22.5C8.5 21.2 10.5 21.2 12.5 22.5C14.5 23.8 16.5 23.8 18.5 22.5"
            stroke="var(--accent)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'okra':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" focusable="false">
          <path d="M14 4V6.8M10.8 7H17.2" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M10.6 7.2H17.4L16 21.8C15.8 23.3 14.8 24.3 14 24.3C13.2 24.3 12.2 23.3 12 21.8L10.6 7.2Z"
            fill="var(--accent-subtle)"
            stroke="var(--accent)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M14 7.8V22.5" stroke="var(--accent)" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );

    case 'long_bean':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" focusable="false">
          <path d="M11 4.5H18" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M13 4.8C9.5 10.2 9.2 17.2 12.2 23.5"
            stroke="var(--accent)"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <path
            d="M16.5 4.8C14.2 10.8 14.8 17.5 17.8 23.2"
            stroke="var(--accent)"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'french_bean':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M18.5 5.2C11.5 7.5 7.8 15.2 10.8 22.8C15.8 20.8 20.2 13.8 18.5 5.2Z"
            fill="var(--accent-subtle)"
            stroke="var(--accent)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <circle cx="14.4" cy="11.5" r="1.3" fill="var(--accent)" />
          <circle cx="13.2" cy="15.2" r="1.3" fill="var(--accent)" />
          <circle cx="12.6" cy="18.8" r="1.2" fill="var(--accent)" />
        </svg>
      );

    case 'kangkung':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" focusable="false">
          <path d="M14 23.8V13.5M14 19L9.2 15M14 17.2L18.8 13.2" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" />
          <path
            d="M14 4.5C11.2 8.2 9.2 12 9.8 15C11.7 14.3 13 13.4 14 12.4C15 13.4 16.3 14.3 18.2 15C18.8 12 16.8 8.2 14 4.5Z"
            fill="var(--accent-subtle)"
            stroke="var(--accent)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'cabbage':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" focusable="false">
          <circle cx="14" cy="14.5" r="8.8" fill="var(--accent-subtle)" stroke="var(--accent)" strokeWidth="1.75" />
          <path
            d="M8 11.6C11.2 10.8 14.2 12.8 14.3 17.2M20 11.6C16.8 10.8 13.8 12.8 13.7 17.2M10.3 20C12 17.8 16 17.8 17.7 20"
            stroke="var(--accent)"
            strokeWidth="1.55"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'sawi':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M14 23.5C11.2 19.5 8.5 14.5 9.5 9.2C10.1 6.4 12 5 14 5C16 5 17.9 6.4 18.5 9.2C19.5 14.5 16.8 19.5 14 23.5Z"
            fill="var(--accent-subtle)"
            stroke="var(--accent)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M14 8V23.5M14 13.5L11.5 11.2M14 16L16.5 13.8" stroke="var(--accent)" strokeWidth="1.45" strokeLinecap="round" />
        </svg>
      );

    case 'pumpkin':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" focusable="false">
          <path d="M14 9V5.5C14 4.7 14.8 4.2 15.8 4.6" stroke="var(--accent)" strokeWidth="1.85" strokeLinecap="round" />
          <ellipse cx="14" cy="16" rx="9" ry="7" fill="var(--terracotta-subtle)" stroke="var(--terracotta)" strokeWidth="1.75" />
          <ellipse cx="14" cy="16" rx="4.2" ry="7" stroke="var(--terracotta)" strokeWidth="1.4" />
        </svg>
      );

    case 'luffa':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M17.5 4.8L20.6 6.6L11.5 23.2L8.4 21.4L17.5 4.8Z"
            fill="var(--accent-subtle)"
            stroke="var(--accent)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M19 5.7L10 22.3" stroke="var(--accent)" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
  }
}

export function FieldManualIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M3.5 5.8C3.5 4.8 4.3 4 5.3 4H10.2C11.2 4 12 4.8 12 5.8V19.5C11.3 18.9 10.4 18.6 9.5 18.6H5.3C4.3 18.6 3.5 17.8 3.5 16.8V5.8Z"
        fill="var(--accent-subtle)"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 5.8C20.5 4.8 19.7 4 18.7 4H13.8C12.8 4 12 4.8 12 5.8V19.5C12.7 18.9 13.6 18.6 14.5 18.6H18.7C19.7 18.6 20.5 17.8 20.5 16.8V5.8Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M6.2 8.5H9.4M6.2 11.5H9.4M6.2 14.5H8.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M17.8 8.2C15.5 8.4 14.2 10 14.2 12.2C16.2 12.2 17.8 10.7 17.8 8.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function RagLoupeIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x="4"
        y="3.5"
        width="12.5"
        height="15.5"
        rx="2.2"
        stroke="currentColor"
        strokeWidth="1.65"
      />
      <path
        d="M7 7.5H12.5M7 10.5H10.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle
        cx="14.8"
        cy="14.5"
        r="4.3"
        fill="var(--accent-subtle)"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M18 17.7L20.6 20.3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ChatLeafIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 6.8C4 5.25 5.25 4 6.8 4H17.2C18.75 4 20 5.25 20 6.8V14.2C20 15.75 18.75 17 17.2 17H9.6L5.2 20.2C4.65 20.6 4 20.2 4 19.5V6.8Z"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 7.5C12.2 7.6 9.8 9.3 9.2 12.2C9.8 13.1 11 13.4 12.3 13C14.6 12.2 16 10.2 15.5 7.5Z"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
    </svg>
  );
}
