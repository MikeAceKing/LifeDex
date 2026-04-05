export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      entries: {
        Row: {
          id: string;
          entry_number: string;
          name: string;
          normalized_name: string | null;
          canonical_slug: string | null;
          category: string;
          title: string;
          short_description: string | null;
          image_url: string | null;
          confidence: number | null;
          rarity: string | null;
          status: string | null;
          verification_status: string;
          is_active: boolean;
          merged_into_entry_id: string | null;
          merge_note: string | null;
          discovered_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          entry_number: string;
          name: string;
          normalized_name?: string | null;
          canonical_slug?: string | null;
          category: string;
          title: string;
          short_description?: string | null;
          image_url?: string | null;
          confidence?: number | null;
          rarity?: string | null;
          status?: string | null;
          verification_status?: string;
          is_active?: boolean;
          merged_into_entry_id?: string | null;
          merge_note?: string | null;
          discovered_at?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["entries"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "entries_merged_into_entry_id_fkey";
            columns: ["merged_into_entry_id"];
            isOneToOne: false;
            referencedRelation: "entries";
            referencedColumns: ["id"];
          },
        ];
      };
      entry_aliases: {
        Row: {
          id: string;
          entry_id: string;
          alias: string;
          normalized_alias: string;
          alias_type: string;
          confidence: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          entry_id: string;
          alias: string;
          normalized_alias: string;
          alias_type?: string;
          confidence?: number | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["entry_aliases"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "entry_aliases_entry_id_fkey";
            columns: ["entry_id"];
            isOneToOne: false;
            referencedRelation: "entries";
            referencedColumns: ["id"];
          },
        ];
      };
      entry_images: {
        Row: {
          id: string;
          entry_id: string;
          image_url: string;
          source_label: string | null;
          source_url: string | null;
          visibility: string;
          is_primary: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          entry_id: string;
          image_url: string;
          source_label?: string | null;
          source_url?: string | null;
          visibility?: string;
          is_primary?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["entry_images"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "entry_images_entry_id_fkey";
            columns: ["entry_id"];
            isOneToOne: false;
            referencedRelation: "entries";
            referencedColumns: ["id"];
          },
        ];
      };
      entry_sections: {
        Row: {
          id: string;
          entry_id: string;
          section_key: string;
          section_title: string;
          content_json: Json;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          entry_id: string;
          section_key: string;
          section_title: string;
          content_json: Json;
          sort_order?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["entry_sections"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "entry_sections_entry_id_fkey";
            columns: ["entry_id"];
            isOneToOne: false;
            referencedRelation: "entries";
            referencedColumns: ["id"];
          },
        ];
      };
      scan_jobs: {
        Row: {
          id: string;
          source_image_url: string | null;
          source_image_storage_path: string | null;
          detected_category: string | null;
          detected_label: string | null;
          normalized_name: string | null;
          vision_confidence: number | null;
          enrichment_confidence: number | null;
          provider_metadata: Json | null;
          raw_ai_response: Json | null;
          status: string;
          matched_entry_id: string | null;
          resolution_strategy: string | null;
          matched_value: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          source_image_url?: string | null;
          source_image_storage_path?: string | null;
          detected_category?: string | null;
          detected_label?: string | null;
          normalized_name?: string | null;
          vision_confidence?: number | null;
          enrichment_confidence?: number | null;
          provider_metadata?: Json | null;
          raw_ai_response?: Json | null;
          status?: string;
          matched_entry_id?: string | null;
          resolution_strategy?: string | null;
          matched_value?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["scan_jobs"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "scan_jobs_matched_entry_id_fkey";
            columns: ["matched_entry_id"];
            isOneToOne: false;
            referencedRelation: "entries";
            referencedColumns: ["id"];
          },
        ];
      };
      scans: {
        Row: {
          id: string;
          source_image_url: string | null;
          detected_category: string | null;
          confidence: number | null;
          raw_ai_response: Json | null;
          entry_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          source_image_url?: string | null;
          detected_category?: string | null;
          confidence?: number | null;
          raw_ai_response?: Json | null;
          entry_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["scans"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "scans_entry_id_fkey";
            columns: ["entry_id"];
            isOneToOne: false;
            referencedRelation: "entries";
            referencedColumns: ["id"];
          },
        ];
      };
      saved_entries: {
        Row: {
          id: string;
          entry_id: string;
          saved_at: string;
        };
        Insert: {
          id?: string;
          entry_id: string;
          saved_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["saved_entries"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "saved_entries_entry_id_fkey";
            columns: ["entry_id"];
            isOneToOne: false;
            referencedRelation: "entries";
            referencedColumns: ["id"];
          },
        ];
      };
      user_scans: {
        Row: {
          id: string;
          scan_job_id: string;
          entry_id: string | null;
          actor_key: string | null;
          saved_to_collection: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          scan_job_id: string;
          entry_id?: string | null;
          actor_key?: string | null;
          saved_to_collection?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["user_scans"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "user_scans_entry_id_fkey";
            columns: ["entry_id"];
            isOneToOne: false;
            referencedRelation: "entries";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_scans_scan_job_id_fkey";
            columns: ["scan_job_id"];
            isOneToOne: false;
            referencedRelation: "scan_jobs";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      lifedex_entry_usage_counts: {
        Args: Record<PropertyKey, never>;
        Returns: {
          entry_id: string;
          scan_count: number;
          scan_job_count: number;
          user_scan_count: number;
          saved_entry_count: number;
          alias_count: number;
          image_count: number;
          total_usage_count: number;
        }[];
      };
      lifedex_merge_entry_loser: {
        Args: {
          winner_entry_id: string;
          loser_entry_id: string;
          merge_reason?: string | null;
        };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
