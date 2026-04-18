'use client'

import { useState, useEffect } from 'react'
import { NewSaleForm, SaleStatus, Bloco, Unidade } from '@/types'
import { createSale, mockSellers, mockEmpreendimentos } from '@/services'

interface Props {
  onClose: () => void
  onSuccess?: () => void
}

const emptyForm: NewSaleForm = {
  sellerId: '',
  clientName: '',
  clientEmail: '',
  empreendimentoId: '',
  blocoId: '',
  unidadeId: '',
  status: 'Pendente',
}

export default function NewSaleModal({ onClose, onSuccess }: Props) {
  const [form, setForm] = useState<NewSaleForm>(emptyForm)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [blocos, setBlocos] = useState<Bloco[]>([])
  const [unidades, setUnidades] = useState<Unidade[]>([])

  useEffect(() => {
    if (form.empreendimentoId) {
      const emp = mockEmpreendimentos.find((e) => e.id === form.empreendimentoId)
      setBlocos(emp?.blocos ?? [])
      setForm((f) => ({ ...f, blocoId: '', unidadeId: '' }))
    }
  }, [form.empreendimentoId])

  useEffect(() => {
    if (form.blocoId) {
      const bloco = blocos.find((b) => b.id === form.blocoId)
      setUnidades(bloco?.unidades.filter((u) => u.status !== 'vendida') ?? [])
      setForm((f) => ({ ...f, unidadeId: '' }))
    }
  }, [form.blocoId, blocos])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await createSale(form)
      setSuccess(true)
      onSuccess?.()
      setTimeout(() => {
        onClose()
      }, 1500)
    } finally {
      setLoading(false)
    }
  }

  const set = (field: keyof NewSaleForm) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value)

  const selectedUnidade = unidades.find((u) => u.id === form.unidadeId)

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-on-surface/20 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg glass-panel rounded-3xl p-8 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-on-surface">Nova Venda</h2>
            <p className="text-sm text-on-surface-variant mt-1">Registrar nova transação</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full neomorph-button flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-all"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {success ? (
          <div className="flex flex-col items-center justify-center py-12 gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                check_circle
              </span>
            </div>
            <p className="text-xl font-bold text-on-surface">Venda registrada!</p>
            <p className="text-sm text-on-surface-variant">A lista foi atualizada com sucesso.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Vendedor */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                Vendedor
              </label>
              <select
                required
                value={form.sellerId}
                onChange={set('sellerId')}
                className="w-full bg-white border-none rounded-2xl py-3 px-4 text-sm text-on-surface neo-input focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">Selecione o vendedor...</option>
                {mockSellers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} — {s.role}</option>
                ))}
              </select>
            </div>

            {/* Cliente */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                  Nome do Cliente
                </label>
                <input
                  required
                  type="text"
                  value={form.clientName}
                  onChange={set('clientName')}
                  placeholder="Nome completo"
                  className="w-full bg-white border-none rounded-2xl py-3 px-4 text-sm text-on-surface neo-input focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-on-surface-variant/50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                  Email
                </label>
                <input
                  required
                  type="email"
                  value={form.clientEmail}
                  onChange={set('clientEmail')}
                  placeholder="email@exemplo.com"
                  className="w-full bg-white border-none rounded-2xl py-3 px-4 text-sm text-on-surface neo-input focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-on-surface-variant/50"
                />
              </div>
            </div>

            {/* Empreendimento */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                Empreendimento
              </label>
              <select
                required
                value={form.empreendimentoId}
                onChange={set('empreendimentoId')}
                className="w-full bg-white border-none rounded-2xl py-3 px-4 text-sm text-on-surface neo-input focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">Selecione...</option>
                {mockEmpreendimentos.map((e) => (
                  <option key={e.id} value={e.id}>{e.name} — {e.location}</option>
                ))}
              </select>
            </div>

            {/* Bloco + Unidade */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                  Bloco
                </label>
                <select
                  required
                  disabled={!form.empreendimentoId}
                  value={form.blocoId}
                  onChange={set('blocoId')}
                  className="w-full bg-white border-none rounded-2xl py-3 px-4 text-sm text-on-surface neo-input focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                >
                  <option value="">Selecione...</option>
                  {blocos.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                  Unidade
                </label>
                <select
                  required
                  disabled={!form.blocoId}
                  value={form.unidadeId}
                  onChange={set('unidadeId')}
                  className="w-full bg-white border-none rounded-2xl py-3 px-4 text-sm text-on-surface neo-input focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                >
                  <option value="">Selecione...</option>
                  {unidades.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.type} {u.number}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Valor preview */}
            {selectedUnidade && (
              <div className="bg-primary/10 rounded-2xl p-4 border border-primary/20">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs text-on-surface-variant font-medium uppercase tracking-widest">Valor da Unidade</p>
                    <p className="text-2xl font-black text-on-surface tracking-tight">
                      {formatCurrency(selectedUnidade.value)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-on-surface-variant font-medium uppercase tracking-widest">Comissão (5%)</p>
                    <p className="text-lg font-bold text-primary">
                      {formatCurrency(selectedUnidade.value * 0.05)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Status */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                Status
              </label>
              <div className="flex gap-2">
                {(['Pendente', 'Concluída'] as SaleStatus[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, status: s }))}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
                      form.status === s
                        ? 'bg-primary text-white shadow-[0_4px_12px_rgba(0,220,229,0.3)]'
                        : 'bg-white text-on-surface-variant neomorph-button'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-primary to-primary-container text-white font-bold rounded-2xl shadow-[0_10px_20px_rgba(0,220,229,0.3)] hover:shadow-[0_15px_30px_rgba(0,220,229,0.4)] active:scale-95 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined animate-spin">progress_activity</span>
                  Salvando...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined">add</span>
                  Registrar Venda
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
