export function getNumberTickerSliderColors(
  isDark: boolean,
  background: string,
) {
  return {
    background,
    primary: isDark ? "#FFFFFF" : "#000000",
    secondary: isDark ? "#838596" : "#808080",
    accent: "#9896F8",
    track: isDark ? "#29283F" : "#EBEBEB",
    avatar: "#4FAFFA",
    headerSurface: isDark ? "#1C1C1E" : "#FCFCFC",
  };
}
