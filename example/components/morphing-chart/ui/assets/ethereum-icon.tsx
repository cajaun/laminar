import React from "react";
import {
  Circle as SvgCircle,
  Defs,
  LinearGradient,
  Path,
  Stop,
  Svg,
} from "react-native-svg";

export function EthereumIcon({ size = 46 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 46 46">
      <Defs>
        <LinearGradient id="ethereumBase" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0.3" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#C9C9C9" />
        </LinearGradient>
      </Defs>
      <SvgCircle cx={23} cy={23} r={23} fill="#1E1E1E" />
      <Path d="M23 7.6 13.3 23.8 23 29.3l9.7-5.5L23 7.6Z" fill="#FFFFFF" />
      <Path
        d="M23 31.2 13.3 25.6 23 38.7l9.7-13.1L23 31.2Z"
        fill="url(#ethereumBase)"
      />
    </Svg>
  );
}
