import { BLOCKS_PER_SQUARE_METER } from "../data/catalog";
import type { CalculatorResult, CalculatorWall } from "../types";

export const STANDARD_DOOR_M2 = 1.68; // 0,80m x 2,10m
export const STANDARD_WINDOW_M2 = 1.5; // 1,50m x 1,00m
export const CANALETA_LINEAR_COVERAGE_M = 0.4; // 39 cm + 1 cm junta

export type RawWallInput = {
  length: number;
  height: number;
  openings: number;
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function parseLocalizedNumber(rawValue: string | null | undefined, fallback: number): number {
  const normalized = String(rawValue ?? "").replace(",", ".").trim();
  if (!normalized) {
    return fallback;
  }
  const value = Number(normalized);
  return Number.isFinite(value) ? value : fallback;
}

export function formatDecimal(value: number): string {
  return value.toLocaleString("pt-BR", {
    maximumFractionDigits: 2,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 1,
  });
}

export function calculateBlocks(
  rawWalls: RawWallInput[],
  rawWaste: number,
  canaletaLinearMeters = 0,
  canaletaWidthCm = 14,
): CalculatorResult {
  const waste = clamp(rawWaste, 0, 30);
  const safeCanaletaMeters = Math.max(canaletaLinearMeters, 0);

  const walls: CalculatorWall[] = rawWalls.map((wall, index) => {
    const length = Math.max(wall.length, 0);
    const height = Math.max(wall.height, 0);
    const grossArea = Math.max(length * height, 0);
    const openings = clamp(wall.openings, 0, grossArea);
    const netArea = Math.max(grossArea - openings, 0);

    return {
      label: `Parede ${index + 1}`,
      length,
      height,
      openings,
      grossArea,
      netArea,
    };
  });

  const grossArea = walls.reduce((sum, wall) => sum + wall.grossArea, 0);
  const openings = walls.reduce((sum, wall) => sum + wall.openings, 0);
  const netArea = walls.reduce((sum, wall) => sum + wall.netArea, 0);
  const quantity = Math.ceil(
    Number((netArea * BLOCKS_PER_SQUARE_METER * (1 + waste / 100)).toFixed(6)),
  );
  const canaletas =
    safeCanaletaMeters > 0
      ? Math.ceil(
          Number(((safeCanaletaMeters / CANALETA_LINEAR_COVERAGE_M) * (1 + waste / 100)).toFixed(6)),
        )
      : 0;

  return {
    walls,
    waste,
    grossArea,
    openings,
    netArea,
    quantity,
    canaletaMeters: safeCanaletaMeters,
    canaletas,
    canaletaWidthCm: canaletaWidthCm === 19 ? 19 : 14,
  };
}

export function buildCalculatorQuoteText(
  result: CalculatorResult,
  selection: { label: string; dimensions: string },
): string {
  const lines = [
    `Olá, Blocos Serezini! Fiz a estimativa na calculadora do site:`,
    "",
    `• Produto escolhido: ${selection.label} (${selection.dimensions})`,
    `• Quantidade estimada: ${result.quantity.toLocaleString("pt-BR")} blocos`,
    result.canaletas > 0
      ? `• Canaleta ${result.canaletaWidthCm} cm (${result.canaletaWidthCm}×19×39 cm): ${result.canaletas.toLocaleString("pt-BR")} peças (${formatDecimal(result.canaletaMeters)} m lineares)`
      : "",
    `• Área líquida total: ${formatDecimal(result.netArea)} m² (base ${formatDecimal(BLOCKS_PER_SQUARE_METER)} blocos/m² + ${formatDecimal(result.waste)}% perda)`,
    "",
    "Detalhamento das paredes:",
    ...result.walls.map(
      (wall) =>
        `- ${wall.label}: ${formatDecimal(wall.length)} m × ${formatDecimal(wall.height)} m` +
        (wall.openings > 0 ? ` (desconto de ${formatDecimal(wall.openings)} m²)` : "") +
        ` = ${formatDecimal(wall.netArea)} m²`,
    ),
    "",
    "Pode me passar o orçamento e prazo para entrega ou retirada?",
  ];

  return lines.filter((line, idx, arr) => line !== "" || (idx > 0 && arr[idx - 1] !== "")).join("\n");
}
