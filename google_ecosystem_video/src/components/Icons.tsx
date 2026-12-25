import React from 'react';
import { THEME } from '../theme';

interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export const CheckIcon: React.FC<IconProps> = ({
  size = 22,
  color = THEME.gold,
  strokeWidth = 3,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M5 12.5L9.8 17.3L19 7.5"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CrossIcon: React.FC<IconProps> = ({
  size = 22,
  color = THEME.crimson,
  strokeWidth = 3,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </svg>
);

export const BrandRingIcon: React.FC<IconProps> = ({
  size = 26,
  color = THEME.gold,
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <circle cx="16" cy="16" r="13.5" stroke={color} strokeWidth="2.2" />
    <circle cx="16" cy="16" r="10.2" stroke={THEME.textPrimary} strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 3" />
    <path
      d="M11.5 9.5V22.5M20.5 9.5L13 16L21 22.5"
      stroke={THEME.textPrimary}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="24" cy="9" r="2.2" fill={color} />
  </svg>
);

export const AlertTriangleIcon: React.FC<IconProps> = ({
  size = 28,
  color = THEME.crimson,
  strokeWidth = 2.3,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M12 3.2L21.2 19.6H2.8L12 3.2Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
    <path d="M12 9.2V13.8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="12" cy="16.7" r="1.2" fill={color} />
  </svg>
);

export const CloudRenderIcon: React.FC<IconProps> = ({
  size = 22,
  color = THEME.gold,
  strokeWidth = 2.2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M7.2 18.2H17.5C19.6 18.2 21.2 16.6 21.2 14.5C21.2 12.6 19.8 11 17.9 10.8C17.3 7.6 14.6 5.4 11.4 5.4C7.9 5.4 5.1 8 4.8 11.4C3.3 12 2.4 13.4 2.4 15C2.4 16.8 4.5 18.2 7.2 18.2Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
    <path
      d="M12 15.2V10.4M12 10.4L9.6 12.8M12 10.4L14.4 12.8"
      stroke={THEME.textPrimary}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CreditCardIcon: React.FC<IconProps> = ({
  size = 24,
  color = THEME.crimson,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="2.8" y="5.5" width="18.4" height="13" rx="2.6" stroke={color} strokeWidth={strokeWidth} />
    <path d="M2.8 9.8H21.2" stroke={color} strokeWidth={strokeWidth} />
    <path d="M6.4 14.4H11" stroke={THEME.textPrimary} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const LayersIcon: React.FC<IconProps> = ({
  size = 24,
  color = THEME.crimson,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 3.8L20.5 8.3L12 12.8L3.5 8.3L12 3.8Z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M3.5 12.4L12 16.9L20.5 12.4" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3.5 16.3L12 20.8L20.5 16.3" stroke={color} strokeOpacity="0.65" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CpuIcon: React.FC<IconProps> = ({
  size = 24,
  color = THEME.crimson,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="6.5" y="6.5" width="11" height="11" rx="2" stroke={color} strokeWidth={strokeWidth} />
    <rect x="9.8" y="9.8" width="4.4" height="4.4" rx="0.8" stroke={THEME.textPrimary} strokeWidth="1.6" />
    <path d="M9 3.5V6.5M15 3.5V6.5M9 17.5V20.5M15 17.5V20.5M3.5 9H6.5M3.5 15H6.5M17.5 9H20.5M17.5 15H20.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const CameraLensIcon: React.FC<IconProps> = ({
  size = 26,
  color = THEME.gold,
  strokeWidth = 2.1,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="3" y="6.2" width="13.5" height="11.6" rx="2.5" stroke={color} strokeWidth={strokeWidth} />
    <path d="M16.5 10L21 7.6V16.4L16.5 14V10Z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    <circle cx="9.8" cy="12" r="2.7" stroke={THEME.textPrimary} strokeWidth="1.8" />
  </svg>
);

export const MicOffIcon: React.FC<IconProps> = ({
  size = 24,
  color = THEME.crimson,
  strokeWidth = 2.1,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="9" y="3.5" width="6" height="10.2" rx="3" stroke={color} strokeWidth={strokeWidth} />
    <path d="M5.5 11.2C5.5 14.8 8.4 17.6 12 17.6C15.6 17.6 18.5 14.8 18.5 11.2M12 17.6V21M8.5 21H15.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M4 4L20 20" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const SliderIcon: React.FC<IconProps> = ({
  size = 22,
  color = THEME.gold,
  strokeWidth = 2.1,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M4 7H20M4 17H20" stroke={THEME.textPrimary} strokeOpacity="0.4" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="15" cy="7" r="2.7" fill={THEME.bg} stroke={color} strokeWidth={strokeWidth} />
    <circle cx="9" cy="17" r="2.7" fill={THEME.bg} stroke={color} strokeWidth={strokeWidth} />
  </svg>
);

export const BoltIcon: React.FC<IconProps> = ({
  size = 22,
  color = THEME.gold,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M13.3 2.5L4.8 13.2H11.5L10.7 21.5L19.2 10.8H12.5L13.3 2.5Z"
      fill={color}
      stroke={color}
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

export const PaletteIcon: React.FC<IconProps> = ({
  size = 26,
  color = THEME.gold,
  strokeWidth = 2.1,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M12 3.2C7.1 3.2 3.2 6.8 3.2 11.4C3.2 16 7 19.6 11.4 19.6H13C14.2 19.6 15.1 18.7 15.1 17.5C15.1 16.9 14.9 16.4 14.5 16C14.1 15.6 13.9 15.1 13.9 14.6C13.9 13.5 14.8 12.6 15.9 12.6H17.8C19.5 12.6 20.8 11.3 20.8 9.6C20.8 6 16.9 3.2 12 3.2Z"
      stroke={color}
      strokeWidth={strokeWidth}
    />
    <circle cx="8" cy="10.2" r="1.4" fill={THEME.textPrimary} />
    <circle cx="11.5" cy="7.5" r="1.4" fill={color} />
    <circle cx="15.8" cy="8.4" r="1.4" fill={THEME.crimson} />
  </svg>
);

export const TypeIcon: React.FC<IconProps> = ({
  size = 26,
  color = THEME.gold,
  strokeWidth = 2.2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M5 6.2V4.5H19V6.2M12 4.5V19.5M8.5 19.5H15.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const BadgeLogoIcon: React.FC<IconProps> = ({
  size = 26,
  color = THEME.gold,
  strokeWidth = 2.1,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 3L19.5 7.2V16.8L12 21L4.5 16.8V7.2L12 3Z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M12 8.2L15.3 12L12 15.8L8.7 12L12 8.2Z" fill={THEME.textPrimary} fillOpacity="0.85" />
  </svg>
);

export const KeyIcon: React.FC<IconProps> = ({
  size = 26,
  color = THEME.gold,
  strokeWidth = 2.1,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="8.5" cy="14" r="4.3" stroke={color} strokeWidth={strokeWidth} />
    <path d="M11.8 10.7L20 2.5M16.2 6.3L19 9.1M18.6 3.9L21 6.3" stroke={THEME.textPrimary} strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

export const CodeWindowIcon: React.FC<IconProps> = ({
  size = 22,
  color = THEME.gold,
  strokeWidth = 2.1,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M8.5 7.5L4 12L8.5 16.5M15.5 7.5L20 12L15.5 16.5M13.5 5.5L10.5 18.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ThermometerColdIcon: React.FC<IconProps> = ({
  size = 22,
  color = THEME.gold,
  strokeWidth = 2.1,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M10 13.8V5.5C10 4.4 10.9 3.5 12 3.5C13.1 3.5 14 4.4 14 5.5V13.8C15.2 14.5 16 15.8 16 17.2C16 19.4 14.2 21.2 12 21.2C9.8 21.2 8 19.4 8 17.2C8 15.8 8.8 14.5 10 13.8Z" stroke={color} strokeWidth={strokeWidth} />
    <circle cx="12" cy="17.2" r="2" fill={THEME.textPrimary} />
    <path d="M12 15.2V11.2" stroke={THEME.textPrimary} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const PhoneIcon: React.FC<IconProps> = ({
  size = 22,
  color = THEME.gold,
  strokeWidth = 2.1,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="6.5" y="2.8" width="11" height="18.4" rx="2.4" stroke={color} strokeWidth={strokeWidth} />
    <path d="M10.5 18.1H13.5" stroke={THEME.textPrimary} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const ScanIcon: React.FC<IconProps> = ({
  size = 24,
  color = THEME.gold,
  strokeWidth = 2.1,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M4 8V5.5C4 4.7 4.7 4 5.5 4H8M16 4H18.5C19.3 4 20 4.7 20 5.5V8M20 16V18.5C20 19.3 19.3 20 18.5 20H16M8 20H5.5C4.7 20 4 19.3 4 18.5V16" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M5 12H19" stroke={THEME.textPrimary} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const BookmarkIcon: React.FC<IconProps> = ({
  size = 26,
  color = THEME.gold,
  strokeWidth = 2.2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M6.5 3.8H17.5V20.5L12 16.5L6.5 20.5V3.8Z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
  </svg>
);

export const ShareIcon: React.FC<IconProps> = ({
  size = 26,
  color = THEME.gold,
  strokeWidth = 2.2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="17.8" cy="5.8" r="2.7" stroke={color} strokeWidth={strokeWidth} />
    <circle cx="6.2" cy="12" r="2.7" stroke={color} strokeWidth={strokeWidth} />
    <circle cx="17.8" cy="18.2" r="2.7" stroke={color} strokeWidth={strokeWidth} />
    <path d="M8.6 10.7L15.4 7.1M8.6 13.3L15.4 16.9" stroke={THEME.textPrimary} strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const UserPlusIcon: React.FC<IconProps> = ({
  size = 26,
  color = THEME.gold,
  strokeWidth = 2.2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="9.8" cy="8.2" r="3.6" stroke={color} strokeWidth={strokeWidth} />
    <path d="M3.2 19.6C3.8 15.8 6.4 13.6 9.8 13.6C13.2 13.6 15.8 15.8 16.4 19.6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M18.6 8.6V14.2M15.8 11.4H21.4" stroke={THEME.textPrimary} strokeWidth="2.1" strokeLinecap="round" />
  </svg>
);

export const StarSparkIcon: React.FC<IconProps> = ({
  size = 22,
  color = THEME.gold,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 2.2L14.5 9.5L21.8 12L14.5 14.5L12 21.8L9.5 14.5L2.2 12L9.5 9.5L12 2.2Z" fill={color} />
  </svg>
);

export const ImageFrameIcon: React.FC<IconProps> = ({
  size = 22,
  color = THEME.gold,
  strokeWidth = 2.1,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="3.2" y="4.8" width="17.6" height="14.4" rx="2.4" stroke={color} strokeWidth={strokeWidth} />
    <circle cx="8.6" cy="9.6" r="1.6" fill={THEME.textPrimary} />
    <path d="M4.5 16.6L9.4 12L13 15.3L16 12.6L19.6 16.2" stroke={THEME.textPrimary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const HeadlineIcon: React.FC<IconProps> = ({
  size = 22,
  color = THEME.gold,
  strokeWidth = 2.1,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M4.5 6.5H19.5M4.5 12H14.5M4.5 17.5H11" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="18.2" cy="17.2" r="2.2" fill={THEME.textPrimary} />
  </svg>
);

export const PulseChartIcon: React.FC<IconProps> = ({
  size = 22,
  color = THEME.gold,
  strokeWidth = 2.1,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M3.5 16.5L8.6 11.4L12.6 14.8L19.8 7" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15.6 7H19.8V11.2" stroke={THEME.textPrimary} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CrosshairIcon: React.FC<IconProps> = ({
  size = 22,
  color = THEME.gold,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="7.5" stroke={color} strokeWidth={strokeWidth} />
    <circle cx="12" cy="12" r="2" fill={THEME.textPrimary} />
    <path d="M12 2.2V5.5M12 18.5V21.8M2.2 12H5.5M18.5 12H21.8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);
