export const CONFIG = {
  sheetUrl: (import.meta.env.VITE_SHEET_CSV_URL as string | undefined) ?? '',
  pctMinha: Number(import.meta.env.VITE_PCT_MINHA ?? 0),
  refreshMs: 60_000,
}
