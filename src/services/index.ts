import {
  Sale,
  NewSaleForm,
  DashboardMetrics,
  RankedSeller,
  ChartPoint,
} from '@/types'
import {
  mockSales,
  mockSellers,
  mockTeams,
  mockEmpreendimentos,
} from '@/mocks'

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms))

// Local in-memory sales store (starts with mock data)
let salesStore: Sale[] = [...mockSales]

function computeRanking(sales: Sale[]): RankedSeller[] {
  const volumeMap: Record<string, number> = {}
  const countMap: Record<string, number> = {}

  for (const sale of sales) {
    if (sale.status !== 'Cancelada') {
      volumeMap[sale.sellerId] = (volumeMap[sale.sellerId] || 0) + sale.value
      countMap[sale.sellerId] = (countMap[sale.sellerId] || 0) + 1
    }
  }

  const maxVolume = Math.max(...Object.values(volumeMap), 1)

  return mockSellers
    .map((seller) => {
      const total = volumeMap[seller.id] || 0
      const team = mockTeams.find((t) => t.id === seller.teamId)!
      const convRates: Record<string, number> = {
        s1: 78, s2: 65, s3: 70, s4: 68, s5: 62, s6: 71, s7: 74, s8: 60,
      }
      return {
        ...seller,
        rank: 0,
        totalVolume: total,
        totalSales: countMap[seller.id] || 0,
        conversionRate: convRates[seller.id] ?? 60,
        volumePercent: Math.round((total / maxVolume) * 100),
        team,
      }
    })
    .sort((a, b) => b.totalVolume - a.totalVolume)
    .map((s, i) => ({ ...s, rank: i + 1 }))
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  await delay(400)

  const ranked = computeRanking(salesStore)
  const concluded = salesStore.filter((s) => s.status === 'Concluída')
  const totalVendido = concluded.reduce((sum, s) => sum + s.value, 0)
  const comissaoProjetada = concluded.reduce((sum, s) => sum + s.commission, 0)

  const chartData: ChartPoint[] = [
    { month: 'Abr', actual: 28000000, target: 30000000 },
    { month: 'Mai', actual: 32000000, target: 33000000 },
    { month: 'Jun', actual: 29000000, target: 35000000 },
    { month: 'Jul', actual: 38000000, target: 37000000 },
    { month: 'Ago', actual: 41000000, target: 40000000 },
    { month: 'Set', actual: totalVendido, target: 44000000 },
  ]

  return {
    totalVendido,
    totalVendidoChange: 12.5,
    comissaoProjetada,
    comissaoChange: 8.2,
    numeroVendas: concluded.length,
    numeroVendasChange: 0,
    chartData,
    topSellers: ranked.slice(0, 3),
  }
}

export async function getRanking(): Promise<RankedSeller[]> {
  await delay(350)
  return computeRanking(salesStore)
}

export async function getSales(status?: string): Promise<Sale[]> {
  await delay(300)
  if (!status || status === 'All') return [...salesStore].sort((a, b) => b.date.localeCompare(a.date))
  return salesStore.filter((s) => s.status === status).sort((a, b) => b.date.localeCompare(a.date))
}

export async function createSale(form: NewSaleForm): Promise<Sale> {
  await delay(600)

    const seller = mockSellers.find((s) => s.id === form.sellerId)!
  const emp = mockEmpreendimentos.find((e) => e.id === form.empreendimentoId)!
  const bloco = emp.blocos.find((b) => b.id === form.blocoId)!
  const unidade = bloco.unidades.find((u) => u.id === form.unidadeId)!

  const value = unidade.value
  const commission = Math.round(value * 0.05)
  const premio = Math.round(value * 0.01)

  const now = new Date()
  const dateStr = now.toISOString().split('T')[0]
  const timeStr = now.toTimeString().slice(0, 5)

  const newSale: Sale = {
    id: `sale_${Date.now()}`,
    sellerId: form.sellerId,
    clientName: form.clientName,
    clientEmail: form.clientEmail,
    clientInitials: form.clientName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
    empreendimentoId: form.empreendimentoId,
    blocoId: form.blocoId,
    unidadeId: form.unidadeId,
    propertyName: `${emp.name} - ${unidade.type} ${unidade.number}`,
    propertyLocation: emp.location,
    value,
    commission,
    premio,
    status: form.status,
    date: dateStr,
    time: timeStr,
  }

  salesStore = [newSale, ...salesStore]
  return newSale
}

export { mockSellers, mockTeams, mockEmpreendimentos }
