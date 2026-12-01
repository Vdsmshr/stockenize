import { client } from '../lib/supabase'
import { createOrderService } from './order.api'
export const orderService = createOrderService(client)
