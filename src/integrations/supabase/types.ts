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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      awards: {
        Row: {
          awarded_by: string
          created_at: string
          id: string
          is_published: boolean
          kind: string
          sort_order: number
          title: string
          updated_at: string
          year: string
        }
        ComputedFields: never
        Insert: {
          awarded_by?: string
          created_at?: string
          id?: string
          is_published?: boolean
          kind?: string
          sort_order?: number
          title: string
          updated_at?: string
          year: string
        }
        Update: {
          awarded_by?: string
          created_at?: string
          id?: string
          is_published?: boolean
          kind?: string
          sort_order?: number
          title?: string
          updated_at?: string
          year?: string
        }
        Relationships: []
      }
      content_items: {
        Row: {
          body_en: string
          body_id: string
          created_at: string
          group_key: string
          id: string
          media_key: string | null
          page: string
          sort_order: number
          title_en: string
          title_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_en?: string
          body_id?: string
          created_at?: string
          group_key: string
          id?: string
          media_key?: string | null
          page: string
          sort_order?: number
          title_en?: string
          title_id?: string
          updated_at?: string
        }
        Update: {
          body_en?: string
          body_id?: string
          created_at?: string
          group_key?: string
          id?: string
          media_key?: string | null
          page?: string
          sort_order?: number
          title_en?: string
          title_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      granular_asphalt_benefits: {
        Row: {
          created_at: string
          description_en: string
          description_id: string
          id: string
          product_id: string
          sort_order: number
          title_en: string
          title_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description_en?: string
          description_id?: string
          id?: string
          product_id: string
          sort_order?: number
          title_en?: string
          title_id?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description_en?: string
          description_id?: string
          id?: string
          product_id?: string
          sort_order?: number
          title_en?: string
          title_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "granular_asphalt_benefits_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "granular_asphalt_products"
            referencedColumns: ["id"]
          },
        ]
      }
      granular_asphalt_lines: {
        Row: {
          created_at: string
          id: string
          kind: string
          product_id: string
          sort_order: number
          text_en: string
          text_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          product_id: string
          sort_order?: number
          text_en?: string
          text_id?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          product_id?: string
          sort_order?: number
          text_en?: string
          text_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "granular_asphalt_lines_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "granular_asphalt_products"
            referencedColumns: ["id"]
          },
        ]
      }
      granular_asphalt_products: {
        Row: {
          applications_title_en: string
          applications_title_id: string
          back_label_en: string
          back_label_id: string
          benefits_title_en: string
          benefits_title_id: string
          bitumen_label_en: string
          bitumen_label_id: string
          bitumen_value_en: string
          bitumen_value_id: string
          created_at: string
          eyebrow_en: string
          eyebrow_id: string
          full_name_en: string
          full_name_id: string
          hero_media_key: string | null
          id: string
          inquiry_body_en: string
          inquiry_body_id: string
          inquiry_cta_en: string
          inquiry_cta_id: string
          inquiry_title_en: string
          inquiry_title_id: string
          introduction_en: string
          introduction_id: string
          is_published: boolean
          lab_description_en: string
          lab_description_id: string
          lab_pending_en: string
          lab_pending_id: string
          lab_title_en: string
          lab_title_id: string
          name_en: string
          name_id: string
          origin_en: string
          origin_id: string
          overview_title_en: string
          overview_title_id: string
          product_id: string | null
          report_media_key: string | null
          slug: string
          sort_order: number
          updated_at: string
          use_label_en: string
          use_label_id: string
          use_value_en: string
          use_value_id: string
        }
        ComputedFields: never
        Insert: {
          applications_title_en?: string
          applications_title_id?: string
          back_label_en?: string
          back_label_id?: string
          benefits_title_en?: string
          benefits_title_id?: string
          bitumen_label_en?: string
          bitumen_label_id?: string
          bitumen_value_en?: string
          bitumen_value_id?: string
          created_at?: string
          eyebrow_en?: string
          eyebrow_id?: string
          full_name_en?: string
          full_name_id?: string
          hero_media_key?: string | null
          id?: string
          inquiry_body_en?: string
          inquiry_body_id?: string
          inquiry_cta_en?: string
          inquiry_cta_id?: string
          inquiry_title_en?: string
          inquiry_title_id?: string
          introduction_en?: string
          introduction_id?: string
          is_published?: boolean
          lab_description_en?: string
          lab_description_id?: string
          lab_pending_en?: string
          lab_pending_id?: string
          lab_title_en?: string
          lab_title_id?: string
          name_en?: string
          name_id?: string
          origin_en?: string
          origin_id?: string
          overview_title_en?: string
          overview_title_id?: string
          product_id?: string | null
          report_media_key?: string | null
          slug: string
          sort_order?: number
          updated_at?: string
          use_label_en?: string
          use_label_id?: string
          use_value_en?: string
          use_value_id?: string
        }
        Update: {
          applications_title_en?: string
          applications_title_id?: string
          back_label_en?: string
          back_label_id?: string
          benefits_title_en?: string
          benefits_title_id?: string
          bitumen_label_en?: string
          bitumen_label_id?: string
          bitumen_value_en?: string
          bitumen_value_id?: string
          created_at?: string
          eyebrow_en?: string
          eyebrow_id?: string
          full_name_en?: string
          full_name_id?: string
          hero_media_key?: string | null
          id?: string
          inquiry_body_en?: string
          inquiry_body_id?: string
          inquiry_cta_en?: string
          inquiry_cta_id?: string
          inquiry_title_en?: string
          inquiry_title_id?: string
          introduction_en?: string
          introduction_id?: string
          is_published?: boolean
          lab_description_en?: string
          lab_description_id?: string
          lab_pending_en?: string
          lab_pending_id?: string
          lab_title_en?: string
          lab_title_id?: string
          name_en?: string
          name_id?: string
          origin_en?: string
          origin_id?: string
          overview_title_en?: string
          overview_title_id?: string
          product_id?: string | null
          report_media_key?: string | null
          slug?: string
          sort_order?: number
          updated_at?: string
          use_label_en?: string
          use_label_id?: string
          use_value_en?: string
          use_value_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "granular_asphalt_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      media: {
        Row: {
          alt_en: string
          alt_id: string
          created_at: string
          id: string
          key: string
          storage_path: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alt_en?: string
          alt_id?: string
          created_at?: string
          id?: string
          key: string
          storage_path?: string | null
          updated_at?: string
        }
        Update: {
          alt_en?: string
          alt_id?: string
          created_at?: string
          id?: string
          key?: string
          storage_path?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      nav_items: {
        Row: {
          badge_en: string | null
          badge_id: string | null
          created_at: string
          href: string
          id: string
          is_published: boolean
          key: string
          label_en: string
          label_id: string
          placement: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          badge_en?: string | null
          badge_id?: string | null
          created_at?: string
          href?: string
          id?: string
          is_published?: boolean
          key: string
          label_en: string
          label_id: string
          placement?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          badge_en?: string | null
          badge_id?: string | null
          created_at?: string
          href?: string
          id?: string
          is_published?: boolean
          key?: string
          label_en?: string
          label_id?: string
          placement?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      page_content: {
        Row: {
          created_at: string
          id: string
          key: string
          page: string
          updated_at: string
          value_en: string
          value_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          page: string
          updated_at?: string
          value_en?: string
          value_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          page?: string
          updated_at?: string
          value_en?: string
          value_id?: string
        }
        Relationships: []
      }
      product_card_lines: {
        Row: {
          card_id: string
          created_at: string
          id: string
          sort_order: number
          text_en: string
          text_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          created_at?: string
          id?: string
          sort_order?: number
          text_en?: string
          text_id?: string
          updated_at?: string
        }
        Update: {
          card_id?: string
          created_at?: string
          id?: string
          sort_order?: number
          text_en?: string
          text_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_card_lines_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "product_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      product_cards: {
        Row: {
          created_at: string
          id: string
          product_id: string
          sort_order: number
          title_en: string
          title_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          sort_order?: number
          title_en?: string
          title_id?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          sort_order?: number
          title_en?: string
          title_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_cards_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_logos: {
        Row: {
          created_at: string
          id: string
          media_key: string
          product_id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          media_key: string
          product_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          media_key?: string
          product_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_logos_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_paragraphs: {
        Row: {
          body_en: string
          body_id: string
          created_at: string
          id: string
          kind: string
          product_id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_en?: string
          body_id?: string
          created_at?: string
          id?: string
          kind?: string
          product_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          body_en?: string
          body_id?: string
          created_at?: string
          id?: string
          kind?: string
          product_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_paragraphs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          coming_soon_cta_en: string | null
          coming_soon_cta_id: string | null
          created_at: string
          desc_en: string
          desc_id: string
          hero_media_key: string | null
          hero_title_en: string
          hero_title_id: string
          id: string
          is_published: boolean
          lines_en: string | null
          lines_id: string | null
          mail_body: string
          mail_subject: string
          section_title_en: string | null
          section_title_id: string | null
          slug: string
          sort_order: number
          tag_en: string
          tag_id: string
          thumb_media_key: string | null
          title_en: string
          title_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          coming_soon_cta_en?: string | null
          coming_soon_cta_id?: string | null
          created_at?: string
          desc_en?: string
          desc_id?: string
          hero_media_key?: string | null
          hero_title_en?: string
          hero_title_id?: string
          id?: string
          is_published?: boolean
          lines_en?: string | null
          lines_id?: string | null
          mail_body?: string
          mail_subject?: string
          section_title_en?: string | null
          section_title_id?: string | null
          slug: string
          sort_order?: number
          tag_en?: string
          tag_id?: string
          thumb_media_key?: string | null
          title_en?: string
          title_id?: string
          updated_at?: string
        }
        Update: {
          coming_soon_cta_en?: string | null
          coming_soon_cta_id?: string | null
          created_at?: string
          desc_en?: string
          desc_id?: string
          hero_media_key?: string | null
          hero_title_en?: string
          hero_title_id?: string
          id?: string
          is_published?: boolean
          lines_en?: string | null
          lines_id?: string | null
          mail_body?: string
          mail_subject?: string
          section_title_en?: string | null
          section_title_id?: string | null
          slug?: string
          sort_order?: number
          tag_en?: string
          tag_id?: string
          thumb_media_key?: string | null
          title_en?: string
          title_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          value_en: string
          value_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          value_en?: string
          value_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          value_en?: string
          value_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "editor" | "user"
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
      app_role: ["admin", "editor", "user"],
    },
  },
} as const
