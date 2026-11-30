export const INSTITUTION = {
  shortName: 'IFNMG - Campus Salinas',
  fullName: 'Instituto Federal do Norte de Minas Gerais - Campus Salinas',
  campus: 'Campus Salinas',
  sector: 'Coordenação de Finanças e Tesouraria',
  refectoryLocation: 'Refeitório Institucional',
  address: 'Fazenda Novo Horizonte, Rodovia MG-404, Km 02 - Salinas / MG, CEP 39560-000',
  openingHours: 'Segunda a Sexta: 07h00 às 11h30 e 13h00 às 20h30',
  supportEmail: 'tesouraria.salinas@ifnmg.edu.br',
  paymentGateway: 'PagTesouro / Secretaria do Tesouro Nacional (STN)',
} as const;

export interface TicketCategoryDef {
  id: string;
  label: string;
  description: string;
  defaultColor: string;
}

/**
 * Sugestões visuais não-obrigatórias para auxílio na criação de produtos.
 * O catálogo do backend suporta inserção de qualquer categoria livremente.
 */
export const SUGGESTED_CATEGORIES: TicketCategoryDef[] = [
  {
    id: 'ticket',
    label: 'Tíquete de Alimentação',
    description: 'Refeições no Refeitório Institucional',
    defaultColor: '#10B981',
  },
  {
    id: 'fine',
    label: 'Taxas e Multas Administrativas',
    description: 'Serviços administrativos e multas de biblioteca',
    defaultColor: '#3B82F6',
  },
];

export const VOUCHER_SUGGESTED_COLORS = [
  { hex: '#10B981', name: 'Verde' },
  { hex: '#2563EB', name: 'Azul' },
  { hex: '#F59E0B', name: 'Âmbar' },
  { hex: '#E11D48', name: 'Vermelho' },
  { hex: '#475569', name: 'Grafite' },
  { hex: '#EC4899', name: 'Rosa' },
];

export function getCategoryLabel(categoryKey?: string | null): string {
  if (!categoryKey) return 'Geral';
  const clean = categoryKey.trim();
  const match = SUGGESTED_CATEGORIES.find(
    (c) => c.id.toLowerCase() === clean.toLowerCase()
  );
  if (match) return match.label;
  return clean;
}

export function getCategoryColor(categoryKey?: string | null, customColor?: string | null): string {
  if (customColor && customColor.trim()) return customColor;
  if (categoryKey) {
    const clean = categoryKey.trim().toLowerCase();
    const match = SUGGESTED_CATEGORIES.find(
      (c) => c.id.toLowerCase() === clean
    );
    if (match) return match.defaultColor;
  }
  return '#10B981';
}
