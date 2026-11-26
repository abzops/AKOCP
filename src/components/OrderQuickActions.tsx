import { ArrowRight, CircleDollarSign } from 'lucide-react'
import { statusLabels } from '../lib/format'
import { workflowTargets } from '../lib/order-workflow'
import type { Order, OrderStatus } from '../types'
import { Button } from './ui'

const nextLabels: Partial<Record<OrderStatus, string>> = {
  payment_pending: 'Await payment',
  in_progress: 'Start production',
  completed: 'Mark complete',
  delivered: 'Mark delivered'
}

export function OrderQuickActions({ order, onMove, onPayment, proofPending, disabled, saving }: {
  order: Order
  onMove(status: OrderStatus): void
  onPayment?(order: Order): void
  proofPending?: boolean
  disabled?: boolean
  saving?: boolean
}) {
  const targets = workflowTargets(order)
  const next = targets.find(target => target !== 'cancelled')
  const reviewProof = proofPending || order.payment_status === 'proof_uploaded'
  const showPayment = onPayment && (reviewProof || (targets.length > 0 && order.payment_status === 'unpaid' && (!next || next === 'payment_pending')))
  if (!targets.length && !showPayment) return null

  return <div className="order-quick-actions" role="group" aria-label={`Actions for ${order.order_number}`}>
    {showPayment ? (
      <Button type="button" variant="secondary" icon={<CircleDollarSign size={15} aria-hidden="true" />} disabled={disabled}
        onClick={() => onPayment(order)}>{reviewProof ? 'Review proof' : 'Record payment'}</Button>
    ) : next && (
      <Button type="button" variant="secondary" icon={<ArrowRight size={15} aria-hidden="true" />} disabled={disabled} loading={saving}
        onClick={() => onMove(next)}>{nextLabels[next]}</Button>
    )}
    {targets.length > 0 && <select aria-label={`Move ${order.order_number} to`} disabled={disabled} value=""
      onChange={event => { if (event.target.value) onMove(event.target.value as OrderStatus) }}>
      <option value="">{saving ? 'Saving…' : 'Move to…'}</option>
      {targets.map(target => <option key={target} value={target}>{statusLabels[target]}</option>)}
    </select>}
  </div>
}
