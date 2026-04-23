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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      feedback: {
        Row: {
          created_at: string | null
          id: string
          improvements: string | null
          paper_id: string
          quality_rating: number | null
          strengths: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          improvements?: string | null
          paper_id: string
          quality_rating?: number | null
          strengths?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          improvements?: string | null
          paper_id?: string
          quality_rating?: number | null
          strengths?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_paper_id_fkey"
            columns: ["paper_id"]
            isOneToOne: false
            referencedRelation: "papers"
            referencedColumns: ["id"]
          },
        ]
      }
      paper_images: {
        Row: {
          caption: string | null
          created_at: string
          display_width: number
          id: string
          image_url: string
          paper_id: string
          position: number
          section: string
          user_id: string
        }
        Insert: {
          caption?: string | null
          created_at?: string
          display_width?: number
          id?: string
          image_url: string
          paper_id: string
          position?: number
          section: string
          user_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          display_width?: number
          id?: string
          image_url?: string
          paper_id?: string
          position?: number
          section?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "paper_images_paper_id_fkey"
            columns: ["paper_id"]
            isOneToOne: false
            referencedRelation: "papers"
            referencedColumns: ["id"]
          },
        ]
      }
      papers: {
        Row: {
          abstract: string | null
          ai_detection_score: number | null
          ai_disclosure: string | null
          citation_style: string | null
          conclusion: string | null
          created_at: string | null
          font_family: string | null
          font_size: number | null
          future_work: string | null
          id: string
          implementation: string | null
          introduction: string | null
          is_favorite: boolean | null
          keywords: string[] | null
          languages_detected: string[] | null
          literature_review: string | null
          methodology: string | null
          pdf_url: string | null
          plagiarism_score: number | null
          references_list: string | null
          results: string | null
          source_zip_name: string | null
          technical_domain: string | null
          template_used: string | null
          title: string | null
          user_id: string
          word_count: number | null
        }
        Insert: {
          abstract?: string | null
          ai_detection_score?: number | null
          ai_disclosure?: string | null
          citation_style?: string | null
          conclusion?: string | null
          created_at?: string | null
          font_family?: string | null
          font_size?: number | null
          future_work?: string | null
          id?: string
          implementation?: string | null
          introduction?: string | null
          is_favorite?: boolean | null
          keywords?: string[] | null
          languages_detected?: string[] | null
          literature_review?: string | null
          methodology?: string | null
          pdf_url?: string | null
          plagiarism_score?: number | null
          references_list?: string | null
          results?: string | null
          source_zip_name?: string | null
          technical_domain?: string | null
          template_used?: string | null
          title?: string | null
          user_id: string
          word_count?: number | null
        }
        Update: {
          abstract?: string | null
          ai_detection_score?: number | null
          ai_disclosure?: string | null
          citation_style?: string | null
          conclusion?: string | null
          created_at?: string | null
          font_family?: string | null
          font_size?: number | null
          future_work?: string | null
          id?: string
          implementation?: string | null
          introduction?: string | null
          is_favorite?: boolean | null
          keywords?: string[] | null
          languages_detected?: string[] | null
          literature_review?: string | null
          methodology?: string | null
          pdf_url?: string | null
          plagiarism_score?: number | null
          references_list?: string | null
          results?: string | null
          source_zip_name?: string | null
          technical_domain?: string | null
          template_used?: string | null
          title?: string | null
          user_id?: string
          word_count?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string | null
          default_citation_style: string | null
          default_font: string | null
          default_font_size: number | null
          default_template: string | null
          full_name: string | null
          gemini_api_key: string | null
          id: string
        }
        Insert: {
          created_at?: string | null
          default_citation_style?: string | null
          default_font?: string | null
          default_font_size?: number | null
          default_template?: string | null
          full_name?: string | null
          gemini_api_key?: string | null
          id: string
        }
        Update: {
          created_at?: string | null
          default_citation_style?: string | null
          default_font?: string | null
          default_font_size?: number | null
          default_template?: string | null
          full_name?: string | null
          gemini_api_key?: string | null
          id?: string
        }
        Relationships: []
      }
      training_patterns: {
        Row: {
          avg_quality_score: number | null
          created_at: string | null
          domain: string | null
          id: string
          template: string | null
          times_used: number | null
          vocabulary_hint: string | null
          writing_pattern: string | null
        }
        Insert: {
          avg_quality_score?: number | null
          created_at?: string | null
          domain?: string | null
          id?: string
          template?: string | null
          times_used?: number | null
          vocabulary_hint?: string | null
          writing_pattern?: string | null
        }
        Update: {
          avg_quality_score?: number | null
          created_at?: string | null
          domain?: string | null
          id?: string
          template?: string | null
          times_used?: number | null
          vocabulary_hint?: string | null
          writing_pattern?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
