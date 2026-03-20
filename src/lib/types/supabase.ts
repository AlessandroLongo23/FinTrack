export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
	public: {
		Tables: {
			accounts: {
				Row: {
					id: string
					user_id: string
					name: string
					type: string
					hex_color: string
					currency: string
					balance: number
					order: number
					created_at: string
				}
				Insert: {
					id?: string
					user_id: string
					name: string
					type: string
					hex_color: string
					currency: string
					balance?: number
					order?: number
					created_at?: string
				}
				Update: {
					id?: string
					user_id?: string
					name?: string
					type?: string
					hex_color?: string
					currency?: string
					balance?: number
					order?: number
					created_at?: string
				}
				Relationships: []
			}
			transactions: {
				Row: {
					id: string
					account_id: string
					category_id: string | null
					title: string
					amount: number
					income: boolean
					date: string
					created_at: string
				}
				Insert: {
					id?: string
					account_id: string
					category_id?: string | null
					title: string
					amount: number
					income: boolean
					date: string
					created_at?: string
				}
				Update: {
					id?: string
					account_id?: string
					category_id?: string | null
					title?: string
					amount?: number
					income?: boolean
					date?: string
					created_at?: string
				}
				Relationships: [
					{
						foreignKeyName: "transactions_account_id_fkey"
						columns: ["account_id"]
						referencedRelation: "accounts"
						referencedColumns: ["id"]
					},
					{
						foreignKeyName: "transactions_category_id_fkey"
						columns: ["category_id"]
						referencedRelation: "categories"
						referencedColumns: ["id"]
					}
				]
			}
			categories: {
				Row: {
					id: string
					user_id: string
					name: string
					subcategory_name: string
					hex_color: string
					currency: string | null
					order: number | null
					created_at: string
				}
				Insert: {
					id?: string
					user_id: string
					name: string
					subcategory_name?: string
					hex_color: string
					currency?: string | null
					order?: number | null
					created_at?: string
				}
				Update: {
					id?: string
					user_id?: string
					name?: string
					subcategory_name?: string
					hex_color?: string
					currency?: string | null
					order?: number | null
					created_at?: string
				}
				Relationships: []
			}
			budgets: {
				Row: {
					id: string
					account_id: string
					name: string
					amount: number
					hex_color: string
					startDate: string
					endDate: string
					order: number | null
					created_at: string
				}
				Insert: {
					id?: string
					account_id: string
					name: string
					amount: number
					hex_color: string
					startDate: string
					endDate: string
					order?: number | null
					created_at?: string
				}
				Update: {
					id?: string
					account_id?: string
					name?: string
					amount?: number
					hex_color?: string
					startDate?: string
					endDate?: string
					order?: number | null
					created_at?: string
				}
				Relationships: [
					{
						foreignKeyName: "budgets_account_id_fkey"
						columns: ["account_id"]
						referencedRelation: "accounts"
						referencedColumns: ["id"]
					}
				]
			}
		}
		Views: { [_ in never]: never }
		Functions: { [_ in never]: never }
		Enums: { [_ in never]: never }
		CompositeTypes: { [_ in never]: never }
	}
}

// Convenience row type aliases
export type AccountRow = Database['public']['Tables']['accounts']['Row']
export type TransactionRow = Database['public']['Tables']['transactions']['Row']
export type CategoryRow = Database['public']['Tables']['categories']['Row']
export type BudgetRow = Database['public']['Tables']['budgets']['Row']

export type AccountInsert = Database['public']['Tables']['accounts']['Insert']
export type TransactionInsert = Database['public']['Tables']['transactions']['Insert']
export type CategoryInsert = Database['public']['Tables']['categories']['Insert']
export type BudgetInsert = Database['public']['Tables']['budgets']['Insert']

export type AccountUpdate = Database['public']['Tables']['accounts']['Update']
export type TransactionUpdate = Database['public']['Tables']['transactions']['Update']
export type CategoryUpdate = Database['public']['Tables']['categories']['Update']
export type BudgetUpdate = Database['public']['Tables']['budgets']['Update']
