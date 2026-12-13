export type FeaturedCropId =
  | 'chili'
  | 'tomato'
  | 'cucumber'
  | 'okra'
  | 'kangkung'
  | 'cabbage';

interface BotanicalPlateProps {
  plateTag: string;
  soilLabel: string;
  npkLabel: string;
  spacingLabel: string;
}

export function BotanicalPlateGraphic({
  plateTag,
  soilLabel,
  npkLabel,
  spacingLabel,
}: BotanicalPlateProps) {
  return (
    <svg
      width="460"
      height="268"
      viewBox="0 0 460 268"
      fill="none"
      className="botanical-plate-svg"
      aria-hidden="true"
      focusable="false"
    >
      {/* Outer herbarium specimen sheet */}
      <rect
        x="4"
        y="4"
        width="452"
        height="260"
        rx="14"
        fill="var(--bg-parchment)"
        stroke="var(--plate-frame)"
        strokeWidth="1.5"
      />

      {/* Inner botanical monograph border */}
      <rect
        x="14"
        y="14"
        width="432"
        height="240"
        rx="9"
        stroke="var(--border-divider)"
        strokeWidth="1"
      />

      {/* Corner registration marks */}
      <path
        d="M22 30V22H30M438 30V22H430M22 238V246H30M438 238V246H430"
        stroke="var(--plate-frame)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Top plate monograph caption */}
      <text
        x="34"
        y="33"
        fill="var(--text-secondary)"
        fontSize="10.5"
        fontWeight="700"
        letterSpacing="0.04em"
      >
        {plateTag}
      </text>

      {/* Central botanical arch */}
      <path
        d="M138 214V104C138 55.4 179.2 26 230 26C280.8 26 322 55.4 322 104V214"
        fill="var(--plate-arch-fill)"
        stroke="var(--border-divider)"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />

      {/* Warm harvest sun halo behind upper canopy */}
      <circle
        cx="230"
        cy="86"
        r="34"
        fill="var(--terracotta-subtle)"
        stroke="var(--terracotta)"
        strokeWidth="1"
        strokeOpacity="0.45"
      />

      {/* Soil horizon bed at base */}
      <path
        d="M15 214C92 208 166 218 234 213C305 208 374 217 445 212V245C445 249.4 441.4 253 437 253H23C18.6 253 15 249.4 15 245V214Z"
        fill="var(--soil-fill)"
      />
      <path
        d="M15 214C92 208 166 218 234 213C305 208 374 217 445 212"
        stroke="var(--plate-frame)"
        strokeWidth="1.5"
      />

      {/* Soil horizon granules & moisture lines */}
      <path
        d="M46 229H74M104 238H138M314 230H352M374 240H408M174 242H196M264 241H288"
        stroke="var(--plate-frame)"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />

      {/* Fibrous root network below soil horizon */}
      <path
        d="M230 213V245M230 220C219 227 206 232 192 236M230 225C243 232 257 236 271 239M230 232C222 238 214 243 206 247M230 233C238 239 246 244 254 247"
        stroke="var(--plate-frame)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Main tapstem and lateral branches */}
      <path
        d="M230 214C230 176 229 132 230 66"
        stroke="var(--accent)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M230 166C208 154 188 148 167 151"
        stroke="var(--accent)"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M230 148C254 136 276 132 297 137"
        stroke="var(--accent)"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M230 114C207 101 189 97 171 103"
        stroke="var(--accent)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M230 104C252 91 271 88 289 95"
        stroke="var(--accent)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Lower-left botanical leaf */}
      <path
        d="M226 172C198 158 164 164 148 184C171 196 203 193 226 172Z"
        fill="var(--accent-subtle)"
        stroke="var(--accent)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M223 173C198 176 174 179 153 183"
        stroke="var(--accent)"
        strokeWidth="1.3"
        strokeLinecap="round"
      />

      {/* Lower-right botanical leaf */}
      <path
        d="M234 162C263 148 298 155 314 176C290 188 258 184 234 162Z"
        fill="var(--accent-subtle)"
        stroke="var(--accent)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M237 163C264 166 287 170 308 175"
        stroke="var(--accent)"
        strokeWidth="1.3"
        strokeLinecap="round"
      />

      {/* Mid-left canopy leaf */}
      <path
        d="M227 124C198 106 165 110 146 130C168 144 201 143 227 124Z"
        fill="var(--accent-subtle)"
        stroke="var(--accent)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M223 124C198 125 174 127 152 130"
        stroke="var(--accent)"
        strokeWidth="1.3"
        strokeLinecap="round"
      />

      {/* Mid-right canopy leaf */}
      <path
        d="M233 116C262 98 295 102 314 122C292 136 259 135 233 116Z"
        fill="var(--accent-subtle)"
        stroke="var(--accent)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M237 116C262 117 286 119 308 122"
        stroke="var(--accent)"
        strokeWidth="1.3"
        strokeLinecap="round"
      />

      {/* Crown apex leaf pair */}
      <path
        d="M230 74C215 56 217 38 230 29C243 38 245 56 230 74Z"
        fill="var(--accent-subtle)"
        stroke="var(--accent)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M230 69V34"
        stroke="var(--accent)"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M228 84C208 69 186 70 173 84C189 95 211 95 228 84Z"
        fill="var(--accent-subtle)"
        stroke="var(--accent)"
        strokeWidth="1.7"
      />
      <path
        d="M232 84C252 69 274 70 287 84C271 95 249 95 232 84Z"
        fill="var(--accent-subtle)"
        stroke="var(--accent)"
        strokeWidth="1.7"
      />

      {/* Ripening curved chili pod (left branch, terracotta harvest accent) */}
      <path
        d="M170 151C165 157 164 166 166 175"
        stroke="var(--accent)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M161 160C165 157 170 157 173 161"
        stroke="var(--accent)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M163 160C156 173 158 193 173 204C176 206 179 204 177 200C170 189 170 174 173 161C170 159 166 159 163 160Z"
        fill="var(--terracotta)"
        stroke="var(--terracotta)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Second smaller chili pod (upper-left branch) */}
      <path
        d="M174 103C170 109 169 114 170 119"
        stroke="var(--accent)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M166 112C162 121 164 134 174 142C176 143 178 141 177 139C172 131 172 121 174 113C171 111 168 111 166 112Z"
        fill="var(--terracotta)"
      />

      {/* Ripening tomato fruit cluster (right branch, terracotta harvest accent) */}
      <circle
        cx="298"
        cy="149"
        r="12.5"
        fill="var(--terracotta)"
      />
      <path
        d="M298 134V139M292 138L298 141L304 138M294 142L298 139L302 142"
        stroke="var(--accent)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M292 146C291 150 293 154 296 156"
        stroke="var(--bg-parchment)"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />

      {/* Secondary ripening fruit bud (upper-right) */}
      <circle
        cx="290"
        cy="106"
        r="8.5"
        fill="var(--terracotta)"
      />
      <path
        d="M286 98L290 100L294 98"
        stroke="var(--accent)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />

      {/* Agronomic Callout 1: Top-right fruiting NPK ratio */}
      <circle cx="299" cy="106" r="2.5" fill="var(--terracotta)" />
      <path
        d="M303 103L325 83H334"
        stroke="var(--plate-frame)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <rect
        x="334"
        y="70"
        width="102"
        height="25"
        rx="6"
        fill="var(--bg-surface)"
        stroke="var(--plate-frame)"
        strokeWidth="1.2"
      />
      <text
        x="385"
        y="86"
        textAnchor="middle"
        fill="var(--text-primary)"
        fontSize="10.5"
        fontWeight="700"
      >
        {npkLabel}
      </text>

      {/* Agronomic Callout 2: Mid-left row spacing */}
      <circle cx="151" cy="130" r="2.5" fill="var(--accent)" />
      <path
        d="M147 128L128 110H118"
        stroke="var(--plate-frame)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <rect
        x="26"
        y="97"
        width="92"
        height="25"
        rx="6"
        fill="var(--bg-surface)"
        stroke="var(--plate-frame)"
        strokeWidth="1.2"
      />
      <text
        x="72"
        y="113"
        textAnchor="middle"
        fill="var(--text-primary)"
        fontSize="10.5"
        fontWeight="700"
      >
        {spacingLabel}
      </text>

      {/* Agronomic Callout 3: Soil pH badge in root zone */}
      <circle cx="192" cy="236" r="2.5" fill="var(--plate-frame)" />
      <path
        d="M188 236H142"
        stroke="var(--plate-frame)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <rect
        x="26"
        y="222"
        width="116"
        height="24"
        rx="6"
        fill="var(--bg-surface)"
        stroke="var(--plate-frame)"
        strokeWidth="1.2"
      />
      <text
        x="84"
        y="238"
        textAnchor="middle"
        fill="var(--text-primary)"
        fontSize="10.5"
        fontWeight="700"
      >
        {soilLabel}
      </text>
    </svg>
  );
}

export function FeaturedCropIllustration({
  cropId,
  size = 34,
}: {
  cropId: FeaturedCropId;
  size?: number;
}) {
  switch (cropId) {
    case 'chili':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M19.5 5.5C20.5 3.8 22.5 3.5 24 4.2"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M16.2 8.2C18 6.6 21 6.8 22.4 8.8"
            stroke="var(--accent)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M16.8 8.3C12.2 12.2 9.4 19.6 12.8 25.8C13.6 27.2 15.5 27.4 16.2 26C16.8 24.7 16.3 23.1 16.5 21.3C16.9 17.6 19.5 13.8 22.1 9.2C20.5 7.7 18.4 7.5 16.8 8.3Z"
            fill="var(--terracotta-subtle)"
            stroke="var(--terracotta)"
            strokeWidth="1.85"
            strokeLinejoin="round"
          />
          <path
            d="M15.2 12.8C13.7 15.8 13.2 19.2 13.9 22.2"
            stroke="var(--terracotta)"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'tomato':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <circle
            cx="16"
            cy="18"
            r="9.5"
            fill="var(--terracotta-subtle)"
            stroke="var(--terracotta)"
            strokeWidth="1.85"
          />
          <path
            d="M16 5.2V9.5M11.2 8.2L16 10.6L20.8 8.2M12.5 11.8L16 9.6L19.5 11.8"
            stroke="var(--accent)"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11.5 15.5C10.8 18.2 11.8 21.2 14.2 22.8"
            stroke="var(--terracotta)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'cucumber':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M21.5 5.5C23.5 4.2 26.2 5.2 25.8 7.5C25.5 9.3 23.2 9.4 22.8 7.8"
            stroke="var(--accent)"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <rect
            x="18.8"
            y="6.2"
            width="7.6"
            height="20.5"
            rx="3.8"
            transform="rotate(28 18.8 6.2)"
            fill="var(--accent-subtle)"
            stroke="var(--accent)"
            strokeWidth="1.85"
          />
          <path
            d="M19.5 11.2L12.2 23.8"
            stroke="var(--accent)"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeDasharray="2 2.5"
          />
        </svg>
      );

    case 'okra':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M16 4.5V7.5M12.5 7.8H19.5"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M12.2 8L19.8 8L18.2 24.5C18 26.2 16.9 27.4 16 27.4C15.1 27.4 14 26.2 13.8 24.5L12.2 8Z"
            fill="var(--accent-subtle)"
            stroke="var(--accent)"
            strokeWidth="1.85"
            strokeLinejoin="round"
          />
          <path
            d="M16 8.5V25.5"
            stroke="var(--accent)"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'kangkung':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M16 27V15M16 21L10.5 16.5M16 19L21.5 14.5"
            stroke="var(--accent)"
            strokeWidth="1.85"
            strokeLinecap="round"
          />
          <path
            d="M16 5.2C12.8 9.4 10.6 13.8 11.2 17.2C13.4 16.4 14.8 15.4 16 14.2C17.2 15.4 18.6 16.4 20.8 17.2C21.4 13.8 19.2 9.4 16 5.2Z"
            fill="var(--accent-subtle)"
            stroke="var(--accent)"
            strokeWidth="1.85"
            strokeLinejoin="round"
          />
          <path
            d="M16 7.5V15"
            stroke="var(--accent)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'cabbage':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <circle
            cx="16"
            cy="16.5"
            r="10"
            fill="var(--accent-subtle)"
            stroke="var(--accent)"
            strokeWidth="1.85"
          />
          <path
            d="M9.2 13.2C12.8 12.2 16.2 14.5 16.4 19.5M22.8 13.2C19.2 12.2 15.8 14.5 15.6 19.5M11.8 22.8C13.8 20.2 18.2 20.2 20.2 22.8"
            stroke="var(--accent)"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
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
