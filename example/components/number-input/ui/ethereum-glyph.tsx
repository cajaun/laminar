import React from "react";
import { Path, Svg } from "react-native-svg";

// draw the mark without a badge so it can sit inside text
export const EthereumGlyph = React.memo(function EthereumGlyph({
  color,
  size,
}: {
  readonly color: string;
  readonly size: number;
}) {
  return (
    <Svg width={(size * 24) / 36} height={size} viewBox="0 0 24 36">
      <Path d="M12 0 0 18.4 12 25l12-6.6L12 0Z" fill={color} />
      <Path d="M12 28 0 21.5 12 36l12-14.5L12 28Z" fill={color} />
    </Svg>
  );
});
