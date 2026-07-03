/**
 * Hand-authored to mirror supabase/migrations/*.sql exactly.
 *
 * Once you've connected a real Supabase project and applied the migrations,
 * you can regenerate this file from the live schema instead:
 *   npx supabase gen types typescript --project-id <ref> > types/database.types.ts
 * Until then, keep this file in sync by hand whenever a migration changes the schema.
 *
 * Note: every table/view below declares `Relationships: []` rather than encoding real
 * foreign-key relationship metadata. That's required to satisfy postgrest-js's generic
 * constraints, but it means Postgrest's embedded-resource typing (`.select('*, foo(*)')`)
 * won't be fully type-checked until this file is regenerated from a live project.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: "student" | "teacher" | "admin";
          full_name: string;
          email: string;
          is_suspended: boolean;
          welcomed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role?: "student" | "teacher" | "admin";
          full_name: string;
          email: string;
          is_suspended?: boolean;
          welcomed_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      categories: {
        Row: {
          id: number;
          name: string;
          slug: string;
          created_at: string;
        };
        Insert: { name: string; slug: string };
        Update: Partial<Database["public"]["Tables"]["categories"]["Insert"]>;
        Relationships: [];
      };
      teacher_profiles: {
        Row: {
          teacher_id: string;
          bio: string | null;
          skills: string[];
          years_experience: number | null;
          portfolio_url: string | null;
          linkedin_url: string | null;
          behance_url: string | null;
          dribbble_url: string | null;
          languages: string[];
          hourly_rate_kobo: number | null;
          is_approved: boolean;
          approved_at: string | null;
          approved_by: string | null;
          completed_sessions_count: number;
          average_rating: number | null;
          rating_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          teacher_id: string;
          bio?: string | null;
          skills?: string[];
          years_experience?: number | null;
          portfolio_url?: string | null;
          linkedin_url?: string | null;
          behance_url?: string | null;
          dribbble_url?: string | null;
          languages?: string[];
          hourly_rate_kobo?: number | null;
        };
        Update: Partial<Database["public"]["Tables"]["teacher_profiles"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "teacher_profiles_teacher_id_fkey";
            columns: ["teacher_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      teacher_categories: {
        Row: { teacher_id: string; category_id: number };
        Insert: { teacher_id: string; category_id: number };
        Update: Partial<Database["public"]["Tables"]["teacher_categories"]["Insert"]>;
        Relationships: [];
      };
      availability_rules: {
        Row: {
          id: string;
          teacher_id: string;
          day_of_week: number;
          start_time: string;
          end_time: string;
          timezone: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          teacher_id: string;
          day_of_week: number;
          start_time: string;
          end_time: string;
          timezone?: string;
          is_active?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["availability_rules"]["Insert"]>;
        Relationships: [];
      };
      bookings: {
        Row: {
          id: string;
          teacher_id: string;
          student_id: string;
          start_time: string;
          end_time: string;
          duration_hours: 1 | 2 | 3;
          price_kobo: number;
          status: "pending_payment" | "confirmed" | "completed" | "cancelled";
          reminder_sent_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          teacher_id: string;
          student_id: string;
          start_time: string;
          end_time: string;
          duration_hours: 1 | 2 | 3;
          price_kobo: number;
          status?: "pending_payment" | "confirmed" | "completed" | "cancelled";
        };
        Update: Partial<Database["public"]["Tables"]["bookings"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "bookings_teacher_id_fkey";
            columns: ["teacher_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bookings_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      booking_reschedules: {
        Row: {
          id: string;
          booking_id: string;
          teacher_id: string;
          student_id: string;
          old_start_time: string;
          old_end_time: string;
          new_start_time: string;
          new_end_time: string;
          rescheduled_at: string;
          reschedule_month: string;
        };
        Insert: {
          id?: string;
          booking_id: string;
          teacher_id: string;
          student_id: string;
          old_start_time: string;
          old_end_time: string;
          new_start_time: string;
          new_end_time: string;
          rescheduled_at?: string;
          reschedule_month?: string;
        };
        Update: never;
        Relationships: [];
      };
      payments: {
        Row: {
          id: string;
          paystack_reference: string;
          payer_id: string;
          type: "student_subscription" | "teacher_subscription" | "session";
          booking_id: string | null;
          amount_kobo: number;
          status: "pending" | "success" | "failed";
          paystack_raw_response: Json | null;
          verified_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          paystack_reference: string;
          payer_id: string;
          type: "student_subscription" | "teacher_subscription" | "session";
          booking_id?: string | null;
          amount_kobo: number;
          status?: "pending" | "success" | "failed";
        };
        Update: Partial<Database["public"]["Tables"]["payments"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "payments_payer_id_fkey";
            columns: ["payer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          type: "student" | "teacher";
          payment_id: string;
          current_period_start: string;
          current_period_end: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: "student" | "teacher";
          payment_id: string;
          current_period_start?: string;
          current_period_end: string;
        };
        Update: never;
        Relationships: [
          {
            foreignKeyName: "subscriptions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      receipts: {
        Row: {
          id: string;
          receipt_number: string;
          payment_id: string;
          payer_id: string;
          teacher_id: string | null;
          type: "student_subscription" | "teacher_subscription" | "session";
          amount_kobo: number;
          issued_at: string;
        };
        Insert: {
          id?: string;
          receipt_number?: string;
          payment_id: string;
          payer_id: string;
          teacher_id?: string | null;
          type: "student_subscription" | "teacher_subscription" | "session";
          amount_kobo: number;
          issued_at?: string;
        };
        Update: never;
        Relationships: [
          {
            foreignKeyName: "receipts_payer_id_fkey";
            columns: ["payer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "receipts_teacher_id_fkey";
            columns: ["teacher_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      reviews: {
        Row: {
          id: string;
          booking_id: string;
          student_id: string;
          teacher_id: string;
          rating: 1 | 2 | 3 | 4 | 5;
          comment: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          booking_id: string;
          student_id: string;
          teacher_id: string;
          rating: 1 | 2 | 3 | 4 | 5;
          comment?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["reviews"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "reviews_teacher_id_fkey";
            columns: ["teacher_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reviews_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      saved_teachers: {
        Row: { student_id: string; teacher_id: string; created_at: string };
        Insert: { student_id: string; teacher_id: string };
        Update: never;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string | null;
          read_at: string | null;
          metadata: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          body?: string | null;
          metadata?: Json | null;
        };
        Update: { read_at?: string | null };
        Relationships: [];
      };
      platform_settings: {
        Row: {
          key: string;
          value: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: { key: string; value: string; updated_by?: string | null; updated_at?: string };
        Update: Partial<Database["public"]["Tables"]["platform_settings"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: {
      public_teacher_listings: {
        Row: {
          teacher_id: string;
          full_name: string;
          bio: string | null;
          skills: string[];
          years_experience: number | null;
          portfolio_url: string | null;
          linkedin_url: string | null;
          behance_url: string | null;
          dribbble_url: string | null;
          languages: string[];
          hourly_rate_kobo: number;
          completed_sessions_count: number;
          average_rating: number | null;
          rating_count: number;
          created_at: string;
          category_names: string[];
          category_ids: number[];
        };
        Relationships: [];
      };
      admin_dashboard_stats: {
        Row: {
          total_students: number;
          total_teachers: number;
          pending_approvals: number;
          total_revenue_kobo: number;
          active_bookings: number;
          completed_bookings: number;
          active_subscriptions: number;
        };
        Relationships: [];
      };
    };
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      has_active_subscription: {
        Args: { p_user_id: string; p_type: string };
        Returns: boolean;
      };
      reschedule_booking: {
        Args: { p_booking_id: string; p_new_start: string; p_new_end: string };
        Returns: Database["public"]["Tables"]["bookings"]["Row"];
      };
    };
    Enums: Record<string, never>;
  };
}
