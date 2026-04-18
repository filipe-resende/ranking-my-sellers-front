export interface Team {
  id: string
  name: string
  color: string
}

export interface Seller {
  id: string
  name: string
  teamId: string
  role: string
  avatar: string
  initials: string
}

export interface Empreendimento {
  id: string
  name: string
  location: string
  blocos: Bloco[]
}

export interface Bloco {
  id: string
  name: string
  empreendimentoId: string
  unidades: Unidade[]
}

export interface Unidade {
  id: string
  blocoId: string
  number: string
  type: string
  value: number
  status: 'disponivel' | 'reservada' | 'vendida'
}

export type SaleStatus = 'Concluída' | 'Pendente' | 'Cancelada'

export interface Sale {
  id: string
  sellerId: string
  clientName: string
  clientEmail: string
  clientAvatar?: string
  clientInitials?: string
  empreendimentoId: string
  blocoId: string
  unidadeId: string
  propertyName: string
  propertyLocation: string
  value: number
  commission: number
  premio: number
  status: SaleStatus
  date: string
  time: string
}

export interface RankedSeller extends Seller {
  rank: number
  totalVolume: number
  totalSales: number
  conversionRate: number
  volumePercent: number
  team: Team
}

export interface DashboardMetrics {
  totalVendido: number
  totalVendidoChange: number
  comissaoProjetada: number
  comissaoChange: number
  numeroVendas: number
  numeroVendasChange: number
  chartData: ChartPoint[]
  topSellers: RankedSeller[]
}

export interface ChartPoint {
  month: string
  actual: number
  target: number
}

export interface NewSaleForm {
  sellerId: string
  clientName: string
  clientEmail: string
  empreendimentoId: string
  blocoId: string
  unidadeId: string
  status: SaleStatus
}
