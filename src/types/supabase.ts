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
      users: {
        Row: {
          id: string
          email: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      sites: {
        Row: {
          id: string
          user_id: string
          name: string
          url: string
          description: string | null
          analysis_status: 'pending' | 'analyzing' | 'completed' | 'failed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          url: string
          description?: string | null
          analysis_status?: 'pending' | 'analyzing' | 'completed' | 'failed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          url?: string
          description?: string | null
          analysis_status?: 'pending' | 'analyzing' | 'completed' | 'failed'
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      site_urls: {
        Row: {
          id: string
          site_id: string
          url: string
          title: string | null
          content: string | null
          crawl_status: 'pending' | 'crawling' | 'completed' | 'failed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          site_id: string
          url: string
          title?: string | null
          content?: string | null
          crawl_status?: 'pending' | 'crawling' | 'completed' | 'failed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          site_id?: string
          url?: string
          title?: string | null
          content?: string | null
          crawl_status?: 'pending' | 'crawling' | 'completed' | 'failed'
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_urls_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          }
        ]
      }
      topic_clusters: {
        Row: {
          id: string
          site_id: string
          name: string
          type: 'pillar' | 'cluster'
          parent_id: string | null
          title: string
          meta_description: string
          tags: string[]
          keywords: string[]
          position: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          site_id: string
          name: string
          type: 'pillar' | 'cluster'
          parent_id?: string | null
          title: string
          meta_description: string
          tags?: string[]
          keywords?: string[]
          position?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          site_id?: string
          name?: string
          type?: 'pillar' | 'cluster'
          parent_id?: string | null
          title?: string
          meta_description?: string
          tags?: string[]
          keywords?: string[]
          position?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "topic_clusters_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topic_clusters_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "topic_clusters"
            referencedColumns: ["id"]
          }
        ]
      }
      articles: {
        Row: {
          id: string
          cluster_id: string
          title: string
          content: string
          word_count: number
          status: 'draft' | 'generating' | 'completed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          cluster_id: string
          title: string
          content?: string
          word_count?: number
          status?: 'draft' | 'generating' | 'completed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          cluster_id?: string
          title?: string
          content?: string
          word_count?: number
          status?: 'draft' | 'generating' | 'completed'
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "articles_cluster_id_fkey"
            columns: ["cluster_id"]
            isOneToOne: false
            referencedRelation: "topic_clusters"
            referencedColumns: ["id"]
          }
        ]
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