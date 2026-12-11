export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      account_access: {
        Row: {
          best_hunter: boolean
          changed_at: string
          paused: boolean
          removed_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          best_hunter?: boolean
          changed_at?: string
          paused?: boolean
          removed_at?: string | null
          user_id: string
        }
        Update: {
          best_hunter?: boolean
          changed_at?: string
          paused?: boolean
          removed_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      badge_history: {
        Row: {
          badge: string
          ended_at: string | null
          id: string
          rank: number | null
          started_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badge: string
          ended_at?: string | null
          id?: string
          rank?: number | null
          started_at?: string
          user_id: string
        }
        Update: {
          badge?: string
          ended_at?: string | null
          id?: string
          rank?: number | null
          started_at?: string
          user_id?: string
        }
        Relationships: []
      }
      hunter_order_ledger: {
        Row: {
          created_at: string
          due: number | null
          hunter_id: string
          id: string
          notes: string
          order_count: number
          order_date: string
          paid: number
          payable: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          due?: never
          hunter_id: string
          id?: string
          notes?: string
          order_count?: number
          order_date: string
          paid?: number
          payable?: number
        }
        Update: {
          created_at?: string
          due?: never
          hunter_id?: string
          id?: string
          notes?: string
          order_count?: number
          order_date?: string
          paid?: number
          payable?: number
        }
        Relationships: []
      }
      lead_activity: {
        Row: {
          added_at: string
          id: string
          lead_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          id?: string
          lead_id: string
          user_id: string
        }
        Update: {
          added_at?: string
          id?: string
          lead_id?: string
          user_id?: string
        }
        Relationships: []
      }
      lead_import_records: {
        Row: {
          id: string
          imported_at: string
          record: NonNullable<Json>
          source_file: string
        }
        ComputedFields: never
        Insert: {
          id: string
          imported_at?: string
          record: NonNullable<Json>
          source_file: string
        }
        Update: {
          id?: string
          imported_at?: string
          record?: NonNullable<Json>
          source_file?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          archived: boolean
          canonical_link: string
          created_at: string
          deleted_at: string | null
          facebook_link: string
          id: string
          message_sent_at: string | null
          phone: string | null
          serial: number
          user_id: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          canonical_link: string
          created_at?: string
          deleted_at?: string | null
          facebook_link: string
          id?: string
          message_sent_at?: string | null
          phone?: string | null
          serial: number
          user_id: string
          verified?: boolean
        }
        Update: {
          archived?: boolean
          canonical_link?: string
          created_at?: string
          deleted_at?: string | null
          facebook_link?: string
          id?: string
          message_sent_at?: string | null
          phone?: string | null
          serial?: number
          user_id?: string
          verified?: boolean
        }
        Relationships: []
      }
      top_hunter_ack: {
        Row: {
          acknowledged_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string
          user_id: string
        }
        Update: {
          acknowledged_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      account_is_paused: { Args: { _user_id: string }; Returns: boolean }
      account_week_history: {
        Args: { _user_id: string }
        Returns: {
          day: string
          leads_added: number
          messages_sent: number
        }[]
      }
      admin_create_account: {
        Args: { _email: string; _password: string }
        Returns: string
      }
      admin_daily_lead_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          leads_today: number
          messages_today: number
          messages_total: number
          report_day: string
          user_id: string
        }[]
      }
      admin_list_accounts: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          email: string
          id: string
        }[]
      }
      admin_remove_account: { Args: { _user_id: string }; Returns: undefined }
      admin_set_account_paused: {
        Args: { _paused: boolean; _user_id: string }
        Returns: undefined
      }
      admin_set_best_hunter: {
        Args: { _best_hunter: boolean; _user_id: string }
        Returns: undefined
      }
      admin_transfer_leads: {
        Args: { _lead_ids: string[]; _target_user_id: string }
        Returns: number
      }
      canonical_facebook_link: { Args: { input_link: string }; Returns: string }
      collected_leads: {
        Args: Record<PropertyKey, never>
        Returns: {
          canonical_link: string
          created_at: string
          facebook_link: string
          mine: boolean
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      previous_version_leads: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          facebook_link: string
          id: string
          serial: number
        }[]
      }
      purge_old_trash: { Args: Record<PropertyKey, never>; Returns: undefined }
      sync_hunter_badges: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      top_hunter_id: { Args: Record<PropertyKey, never>; Returns: string }
      top_hunters: {
        Args: Record<PropertyKey, never>
        Returns: {
          rank: number
          user_id: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
