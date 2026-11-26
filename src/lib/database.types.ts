/**
 * Tipos del esquema de Supabase (001_esquema_inicial.sql).
 * Escritos a mano con la misma forma que genera la CLI. Cuando tengas el proyecto creado,
 * puedes regenerarlos con:
 *   npx supabase gen types typescript --project-id <id> > src/lib/database.types.ts
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type WishCategory = 'necesario' | 'importante' | 'capricho';
export type ReservationStatus = 'reservado' | 'comprado';

type SpaceRow = {
  id: string;
  name: string;
  invite_code: string;
  created_by: string;
  created_at: string;
};

export type Database = {
  __InternalSupabase: { PostgrestVersion: '12' };
  public: {
    Tables: {
      profiles: {
        Row: { id: string; display_name: string; avatar_url: string | null; created_at: string };
        Insert: { id: string; display_name: string; avatar_url?: string | null; created_at?: string };
        Update: { id?: string; display_name?: string; avatar_url?: string | null; created_at?: string };
        Relationships: [];
      };
      spaces: {
        Row: SpaceRow;
        Insert: { id?: string; name?: string; invite_code?: string; created_by: string; created_at?: string };
        Update: { id?: string; name?: string; invite_code?: string; created_by?: string; created_at?: string };
        Relationships: [];
      };
      space_members: {
        Row: { space_id: string; user_id: string; joined_at: string };
        Insert: { space_id: string; user_id: string; joined_at?: string };
        Update: { space_id?: string; user_id?: string; joined_at?: string };
        Relationships: [
          {
            foreignKeyName: 'space_members_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      wishes: {
        Row: {
          id: string;
          space_id: string;
          author_id: string;
          title: string;
          description: string | null;
          category: WishCategory;
          image_path: string | null;
          url: string | null;
          price_estimate: number | null;
          received_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          space_id: string;
          author_id: string;
          title: string;
          description?: string | null;
          category?: WishCategory;
          image_path?: string | null;
          url?: string | null;
          price_estimate?: number | null;
          received_at?: string | null;
        };
        Update: {
          title?: string;
          description?: string | null;
          category?: WishCategory;
          image_path?: string | null;
          url?: string | null;
          price_estimate?: number | null;
          received_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'wishes_author_id_fkey';
            columns: ['author_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      wish_reservations: {
        Row: {
          wish_id: string;
          reserved_by: string;
          status: ReservationStatus;
          note: string | null;
          reserved_at: string;
          updated_at: string;
        };
        Insert: { wish_id: string; reserved_by: string; status?: ReservationStatus; note?: string | null };
        Update: { status?: ReservationStatus; note?: string | null };
        Relationships: [
          {
            foreignKeyName: 'wish_reservations_wish_id_fkey';
            columns: ['wish_id'];
            isOneToOne: true;
            referencedRelation: 'wishes';
            referencedColumns: ['id'];
          },
        ];
      };
      preferences: {
        Row: {
          id: string;
          space_id: string;
          about_user_id: string;
          author_id: string;
          topic: string;
          note: string;
          image_path: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          space_id: string;
          about_user_id: string;
          author_id: string;
          topic: string;
          note: string;
          image_path?: string | null;
        };
        Update: { topic?: string; note?: string; image_path?: string | null };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      create_space: { Args: { p_name?: string }; Returns: SpaceRow };
      join_space: { Args: { p_invite_code: string }; Returns: SpaceRow };
    };
    Enums: { wish_category: WishCategory; reservation_status: ReservationStatus };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicTables = Database['public']['Tables'];
export type Tables<T extends keyof PublicTables> = PublicTables[T]['Row'];
export type TablesInsert<T extends keyof PublicTables> = PublicTables[T]['Insert'];
export type TablesUpdate<T extends keyof PublicTables> = PublicTables[T]['Update'];

export type Profile = Tables<'profiles'>;
export type Space = Tables<'spaces'>;
export type Wish = Tables<'wishes'>;
export type Reservation = Tables<'wish_reservations'>;
export type Preference = Tables<'preferences'>;
