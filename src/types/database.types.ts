// Generated from the migrated isolated PostgreSQL schema: npm run db:types.
// Numeric financial fields are bounded below JS safe-integer limits by RPCs.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]
export interface Database {
  public: {
    Tables: {
      transactions: { Row: {
          id: string
          user_id: string
          wallet_id: string
          transaction_type: Database['public']['Enums']['transaction_kind']
          amount: number
          currency: string
          status: Database['public']['Enums']['operation_status']
          reference_number: string
          idempotency_key: string
          description: string
          failure_code: string | null
          simulate_failure: boolean
          created_at: string
          completed_at: string | null
          settlement_mode: string
        }; Insert: Partial<Database['public']['Tables']['transactions']['Row']>; Update: Partial<Database['public']['Tables']['transactions']['Row']>; Relationships: [] }
      investor_profiles: { Row: {
          id: string
          user_id: string
          investor_type: string
          investment_experience: string
          investment_goal: string
          risk_tolerance: string
          monthly_investment_budget: number
          onboarding_completed: boolean
          created_at: string
          updated_at: string
          tutorial_completed_at: string | null
        }; Insert: Partial<Database['public']['Tables']['investor_profiles']['Row']>; Update: Partial<Database['public']['Tables']['investor_profiles']['Row']>; Relationships: [] }
      profiles: { Row: {
          id: string
          full_name: string
          avatar_url: string | null
          phone_number: string | null
          created_at: string
          updated_at: string
        }; Insert: Partial<Database['public']['Tables']['profiles']['Row']>; Update: Partial<Database['public']['Tables']['profiles']['Row']>; Relationships: [] }
      user_roles: { Row: {
          user_id: string
          role: Database['public']['Enums']['app_role']
          created_at: string
        }; Insert: Partial<Database['public']['Tables']['user_roles']['Row']>; Update: Partial<Database['public']['Tables']['user_roles']['Row']>; Relationships: [] }
      wallets: { Row: {
          id: string
          user_id: string
          currency: string
          balance: number
          created_at: string
          updated_at: string
        }; Insert: Partial<Database['public']['Tables']['wallets']['Row']>; Update: Partial<Database['public']['Tables']['wallets']['Row']>; Relationships: [] }
      portfolios: { Row: {
          id: string
          user_id: string
          name: string
          created_at: string
          updated_at: string
        }; Insert: Partial<Database['public']['Tables']['portfolios']['Row']>; Update: Partial<Database['public']['Tables']['portfolios']['Row']>; Relationships: [] }
      orders: { Row: {
          id: string
          transaction_id: string
          user_id: string
          equity_id: string
          portfolio_id: string
          order_type: string
          quantity: number
          unit_price: number
          subtotal: number
          fee: number
          total_amount: number
          status: Database['public']['Enums']['operation_status']
          idempotency_key: string
          created_at: string
          completed_at: string | null
        }; Insert: Partial<Database['public']['Tables']['orders']['Row']>; Update: Partial<Database['public']['Tables']['orders']['Row']>; Relationships: [] }
      top_up_requests: { Row: {
          id: string
          transaction_id: string
          user_id: string
          wallet_id: string
          payment_method_id: string
          amount: number
          fee: number
          status: Database['public']['Enums']['operation_status']
          reference_number: string
          idempotency_key: string
          created_at: string
          completed_at: string | null
        }; Insert: Partial<Database['public']['Tables']['top_up_requests']['Row']>; Update: Partial<Database['public']['Tables']['top_up_requests']['Row']>; Relationships: [] }
      holdings: { Row: {
          id: string
          portfolio_id: string
          equity_id: string
          quantity: number
          total_cost: number
          average_purchase_price: number | null
          created_at: string
          updated_at: string
        }; Insert: Partial<Database['public']['Tables']['holdings']['Row']>; Update: Partial<Database['public']['Tables']['holdings']['Row']>; Relationships: [] }
      wallet_ledger: { Row: {
          id: string
          wallet_id: string
          transaction_id: string
          entry_type: string
          amount: number
          balance_before: number
          balance_after: number
          description: string
          created_at: string
        }; Insert: Partial<Database['public']['Tables']['wallet_ledger']['Row']>; Update: Partial<Database['public']['Tables']['wallet_ledger']['Row']>; Relationships: [] }
      sectors: { Row: {
          id: string
          name: string
          description: string
          created_at: string
        }; Insert: Partial<Database['public']['Tables']['sectors']['Row']>; Update: Partial<Database['public']['Tables']['sectors']['Row']>; Relationships: [] }
      companies: { Row: {
          id: string
          name: string
          ticker: string
          sector_id: string
          description: string
          logo_url: string | null
          created_at: string
          updated_at: string
        }; Insert: Partial<Database['public']['Tables']['companies']['Row']>; Update: Partial<Database['public']['Tables']['companies']['Row']>; Relationships: [] }
      equities: { Row: {
          id: string
          company_id: string
          symbol: string
          display_name: string
          currency: string
          current_price: number
          previous_close: number
          minimum_purchase_amount: number
          shares_per_token: number
          is_active: boolean
          data_label: string
          created_at: string
          updated_at: string
        }; Insert: Partial<Database['public']['Tables']['equities']['Row']>; Update: Partial<Database['public']['Tables']['equities']['Row']>; Relationships: [] }
      equity_price_history: { Row: {
          id: string
          equity_id: string
          price: number
          recorded_at: string
          is_synthetic: boolean
        }; Insert: Partial<Database['public']['Tables']['equity_price_history']['Row']>; Update: Partial<Database['public']['Tables']['equity_price_history']['Row']>; Relationships: [] }
      payment_methods: { Row: {
          id: string
          code: string
          name: string
          provider: string
          logo_url: string | null
          is_active: boolean
          created_at: string
        }; Insert: Partial<Database['public']['Tables']['payment_methods']['Row']>; Update: Partial<Database['public']['Tables']['payment_methods']['Row']>; Relationships: [] }
      app_settings: { Row: {
          key: string
          value: Json
          description: string
          updated_at: string
        }; Insert: Partial<Database['public']['Tables']['app_settings']['Row']>; Update: Partial<Database['public']['Tables']['app_settings']['Row']>; Relationships: [] }
      blockchain_allocations: { Row: {
          transaction_id: string
          user_id: string
          wallet_id: string
          chain_id: number
          contract_address: string
          wallet_address: string
          symbol: string
          micro_units: number
          deadline: number
          status: string
          tx_hash: string | null
          block_number: number | null
          submitted_tx_hash: string | null
          next_reconcile_at: string
        }; Insert: Partial<Database['public']['Tables']['blockchain_allocations']['Row']>; Update: Partial<Database['public']['Tables']['blockchain_allocations']['Row']>; Relationships: [] }
    }
    Views: {
      v_blockchain_balances: { Row: {
          user_id: string | null
          chain_id: number | null
          contract_address: string | null
          wallet_address: string | null
          symbol: string | null
          settled_micro_units: string | null
        }; Relationships: [] }
      v_portfolio_holdings: { Row: {
          id: string | null
          portfolio_id: string | null
          equity_id: string | null
          quantity: number | null
          total_cost: number | null
          average_purchase_price: number | null
          created_at: string | null
          updated_at: string | null
          user_id: string | null
          symbol: string | null
          current_price: number | null
          market_value: number | null
          unrealized_gain: number | null
        }; Relationships: [] }
      v_equity_market_summary: { Row: {
          id: string | null
          company_id: string | null
          symbol: string | null
          display_name: string | null
          currency: string | null
          current_price: number | null
          previous_close: number | null
          minimum_purchase_amount: number | null
          shares_per_token: number | null
          is_active: boolean | null
          data_label: string | null
          created_at: string | null
          updated_at: string | null
          company_name: string | null
          company_description: string | null
          sector: string | null
          daily_change_percent: number | null
        }; Relationships: [] }
      v_portfolio_summary: { Row: {
          portfolio_id: string | null
          user_id: string | null
          equity_value: number | null
          acquisition_cost: number | null
        }; Relationships: [] }
      v_wallet_balances: { Row: {
          user_id: string | null
          currency: string | null
          balance: number | null
          reserved_balance: number | null
          available_balance: number | null
        }; Relationships: [] }
    }
    Functions: {
      update_investor_profile: { Args: { p_name: string; p_investor_type: string; p_risk_tolerance: string; p_onboarding_completed: boolean }; Returns: void }
      is_admin: { Args: Record<string, never>; Returns: boolean }
      quote_purchase: { Args: { p_symbol: string; p_amount: number }; Returns: Json }
      create_purchase_order: { Args: { p_symbol: string; p_amount: number; p_idempotency_key: string; p_simulate_failure?: boolean }; Returns: Database['public']['Tables']['transactions']['Row'][] }
      create_demo_top_up: { Args: { p_amount: number; p_payment_code: string; p_idempotency_key: string; p_simulate_failure?: boolean }; Returns: Database['public']['Tables']['transactions']['Row'][] }
      execute_transaction: { Args: { p_transaction_id: string }; Returns: Database['public']['Tables']['transactions']['Row'][] }
      create_reviewed_purchase_order: { Args: { p_symbol: string; p_amount: number; p_idempotency_key: string; p_simulate_failure: boolean; p_price: number; p_fee: number }; Returns: Database['public']['Tables']['transactions']['Row'][] }
      reserve_blockchain_purchase: { Args: { p_user_id: string; p_transaction_id: string; p_chain_id: number; p_contract: string; p_wallet: string; p_deadline: number }; Returns: Database['public']['Tables']['transactions']['Row'][] }
      finish_blockchain_purchase: { Args: { p_user_id: string; p_transaction_id: string; p_tx_hash?: string; p_block_number?: number }; Returns: Database['public']['Tables']['transactions']['Row'][] }
      create_blockchain_challenge: { Args: { p_user_id: string; p_transaction_id: string }; Returns: Json }
      reserve_issuer_purchase: { Args: { p_user_id: string; p_transaction_id: string; p_chain_id: number; p_contract: string; p_wallet: string; p_deadline: number; p_nonce: string; p_expires: number }; Returns: Database['public']['Tables']['transactions']['Row'][] }
      claim_blockchain_issuer: { Args: { p_chain_id: number; p_issuer: string }; Returns: string | null }
      record_issuer_submission: { Args: { p_user_id: string; p_transaction_id: string; p_hash: string; p_issuer: string; p_lease: string }; Returns: void }
      claim_blockchain_reconciliation: { Args: { p_chain_id: number; p_contract: string }; Returns: Database['public']['Tables']['blockchain_allocations']['Row'][] }
    }
    Enums: {
      app_role: 'investor' | 'admin'
      operation_status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled'
      transaction_kind: 'top_up' | 'purchase' | 'refund' | 'adjustment'
    }
    CompositeTypes: Record<string, never>
  }
}
export type Row<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
