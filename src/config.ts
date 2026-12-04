export const CONFIG = {
  sheetUrl: (import.meta.env.VITE_SHEET_CSV_URL as string | undefined) ?? '',
  leads: Number(import.meta.env.VITE_LEADS ?? 0),
  pctMinha: Number(import.meta.env.VITE_PCT_MINHA ?? 0),
  pctConsultor: Number(import.meta.env.VITE_PCT_CONSULTOR ?? 0),
  refreshMs: 60_000,
}
