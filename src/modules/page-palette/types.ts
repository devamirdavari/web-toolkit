export interface ColorEntry {
  value: string;
  kind: "background" | "text" | "border" | "gradient";
  cssVariable?: string;
  usageCount: number;
}

export interface FontEntry {
  fontFamily: string;
  fontSize: string;
  fontWeight: string;
  lineHeight: string;
  usageCount: number;
}

export interface CssVariableEntry {
  name: string;
  value: string;
}

export interface PagePaletteResult {
  url: string;
  scannedAt: string;
  colors: ColorEntry[];
  fonts: FontEntry[];
  cssVariables: CssVariableEntry[];
}
