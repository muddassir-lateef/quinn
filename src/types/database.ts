export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          onboarding_completed: boolean
          company_name: string | null
          role: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          onboarding_completed?: boolean
          company_name?: string | null
          role?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          onboarding_completed?: boolean
          company_name?: string | null
          role?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      blueprints: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          status: 'draft' | 'in_progress' | 'completed'
          current_step: number
          manifest: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          status?: 'draft' | 'in_progress' | 'completed'
          current_step?: number
          manifest?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          status?: 'draft' | 'in_progress' | 'completed'
          current_step?: number
          manifest?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      blueprint_status: 'draft' | 'in_progress' | 'completed'
    }
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Blueprint = Database['public']['Tables']['blueprints']['Row']
