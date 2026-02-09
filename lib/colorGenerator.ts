// Helper to convert Hex to RGB
const hexToRgb = (hex: string) => {
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
    r = parseInt("0x" + hex[1] + hex[1]);
    g = parseInt("0x" + hex[2] + hex[2]);
    b = parseInt("0x" + hex[3] + hex[3]);
  } else if (hex.length === 7) {
    r = parseInt("0x" + hex[1] + hex[2]);
    g = parseInt("0x" + hex[3] + hex[4]);
    b = parseInt("0x" + hex[5] + hex[6]);
  }
  return { r, g, b };
};

const mix = (color: { r: number, g: number, b: number }, mixColor: { r: number, g: number, b: number }, weight: number) => {
  return {
    r: Math.round(color.r + (mixColor.r - color.r) * (weight / 100)),
    g: Math.round(color.g + (mixColor.g - color.g) * (weight / 100)),
    b: Math.round(color.b + (mixColor.b - color.b) * (weight / 100)),
  };
};

const rgbToHex = (r: number, g: number, b: number) => 
  "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);

export function generatePalette(baseColor: string) {
  const rgb = hexToRgb(baseColor);
  const white = { r: 255, g: 255, b: 255 };
  const black = { r: 0, g: 0, b: 0 };

  return {
    50: rgbToHex(...Object.values(mix(rgb, white, 95)) as [number, number, number]),
    100: rgbToHex(...Object.values(mix(rgb, white, 90)) as [number, number, number]),
    200: rgbToHex(...Object.values(mix(rgb, white, 75)) as [number, number, number]),
    300: rgbToHex(...Object.values(mix(rgb, white, 60)) as [number, number, number]),
    400: rgbToHex(...Object.values(mix(rgb, white, 30)) as [number, number, number]),
    500: baseColor, 
    600: rgbToHex(...Object.values(mix(rgb, black, 10)) as [number, number, number]),
    700: rgbToHex(...Object.values(mix(rgb, black, 25)) as [number, number, number]),
    800: rgbToHex(...Object.values(mix(rgb, black, 40)) as [number, number, number]),
    900: rgbToHex(...Object.values(mix(rgb, black, 60)) as [number, number, number]),
    950: rgbToHex(...Object.values(mix(rgb, black, 80)) as [number, number, number]),
  };
}