export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      ai_calls: {
        Row: {
          created_at: string
          id: number
          latency_ms: number
          outcome: string
          prompt_version: string
          provider: string | null
        }
        Insert: {
          created_at?: string
          id?: never
          latency_ms: number
          outcome: string
          prompt_version: string
          provider?: string | null
        }
        Update: {
          created_at?: string
          id?: never
          latency_ms?: number
          outcome?: string
          prompt_version?: string
          provider?: string | null
        }
        Relationships: []
      }
      app_health: {
        Row: {
          id: number
          message: string
          status: string
          updated_at: string
        }
        Insert: {
          id: number
          message: string
          status: string
          updated_at?: string
        }
        Update: {
          id?: number
          message?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      attempts: {
        Row: {
          created_at: string
          error_tags: string[]
          feedback: string
          hint: string | null
          id: string
          sentence_id: string
          user_id: string
          user_translation: string
          verdict: Database["public"]["Enums"]["translation_verdict"]
        }
        Insert: {
          created_at?: string
          error_tags?: string[]
          feedback?: string
          hint?: string | null
          id?: string
          sentence_id: string
          user_id: string
          user_translation: string
          verdict: Database["public"]["Enums"]["translation_verdict"]
        }
        Update: {
          created_at?: string
          error_tags?: string[]
          feedback?: string
          hint?: string | null
          id?: string
          sentence_id?: string
          user_id?: string
          user_translation?: string
          verdict?: Database["public"]["Enums"]["translation_verdict"]
        }
        Relationships: [
          {
            foreignKeyName: "attempts_sentence_id_fkey"
            columns: ["sentence_id"]
            isOneToOne: false
            referencedRelation: "sentences"
            referencedColumns: ["id"]
          },
        ]
      }
      attempt_flags: {
        Row: {
          attempt_id: string
          created_at: string
          user_id: string
        }
        Insert: {
          attempt_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          attempt_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      battle_answers: {
        Row: {
          battle_id: string
          created_at: string
          points: number
          sentence_index: number
          translation: string
          user_id: string
          verdict: Database["public"]["Enums"]["translation_verdict"]
        }
        Insert: {
          battle_id: string
          created_at?: string
          points: number
          sentence_index: number
          translation: string
          user_id: string
          verdict: Database["public"]["Enums"]["translation_verdict"]
        }
        Update: {
          battle_id?: string
          created_at?: string
          points?: number
          sentence_index?: number
          translation?: string
          user_id?: string
          verdict?: Database["public"]["Enums"]["translation_verdict"]
        }
        Relationships: [
          {
            foreignKeyName: "battle_answers_battle_id_fkey"
            columns: ["battle_id"]
            isOneToOne: false
            referencedRelation: "battles"
            referencedColumns: ["id"]
          },
        ]
      }
      battle_players: {
        Row: {
          answered: number
          battle_id: string
          finished_at: string | null
          last_seen_at: string
          score: number
          user_id: string
        }
        Insert: {
          answered?: number
          battle_id: string
          finished_at?: string | null
          last_seen_at?: string
          score?: number
          user_id: string
        }
        Update: {
          answered?: number
          battle_id?: string
          finished_at?: string | null
          last_seen_at?: string
          score?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "battle_players_battle_id_fkey"
            columns: ["battle_id"]
            isOneToOne: false
            referencedRelation: "battles"
            referencedColumns: ["id"]
          },
        ]
      }
      battles: {
        Row: {
          created_at: string
          created_by: string
          finished_at: string | null
          ghost_battle_id: string | null
          ghost_user_id: string | null
          id: string
          language: Database["public"]["Enums"]["learning_language"]
          level: Database["public"]["Enums"]["proficiency_level"]
          sentences: string[]
          started_at: string | null
          status: Database["public"]["Enums"]["battle_status"]
          winner_id: string | null
        }
        Insert: {
          created_at?: string
          created_by: string
          finished_at?: string | null
          ghost_battle_id?: string | null
          ghost_user_id?: string | null
          id?: string
          language: Database["public"]["Enums"]["learning_language"]
          level: Database["public"]["Enums"]["proficiency_level"]
          sentences: string[]
          started_at?: string | null
          status?: Database["public"]["Enums"]["battle_status"]
          winner_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          finished_at?: string | null
          ghost_battle_id?: string | null
          ghost_user_id?: string | null
          id?: string
          language?: Database["public"]["Enums"]["learning_language"]
          level?: Database["public"]["Enums"]["proficiency_level"]
          sentences?: string[]
          started_at?: string | null
          status?: Database["public"]["Enums"]["battle_status"]
          winner_id?: string | null
        }
        Relationships: []
      }
      cloze_sets: {
        Row: {
          blanks: Json
          created_at: string
          id: string
          lesson_id: string
          level: Database["public"]["Enums"]["proficiency_level"]
          user_id: string
        }
        Insert: {
          blanks?: Json
          created_at?: string
          id?: string
          lesson_id: string
          level: Database["public"]["Enums"]["proficiency_level"]
          user_id: string
        }
        Update: {
          blanks?: Json
          created_at?: string
          id?: string
          lesson_id?: string
          level?: Database["public"]["Enums"]["proficiency_level"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cloze_sets_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          body: string
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_goal_days: {
        Row: {
          created_at: string
          focus_done_at: string | null
          local_date: string
          review_done_at: string | null
          review_target: number
          rewarded_at: string | null
          translate_done_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          focus_done_at?: string | null
          local_date: string
          review_done_at?: string | null
          review_target: number
          rewarded_at?: string | null
          translate_done_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          focus_done_at?: string | null
          local_date?: string
          review_done_at?: string | null
          review_target?: number
          rewarded_at?: string | null
          translate_done_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      dictionary_entries: {
        Row: {
          common: boolean
          id: string
          kana: string[]
          kanji: string[]
          senses: Json
        }
        Insert: {
          common?: boolean
          id: string
          kana?: string[]
          kanji?: string[]
          senses?: Json
        }
        Update: {
          common?: boolean
          id?: string
          kana?: string[]
          kanji?: string[]
          senses?: Json
        }
        Relationships: []
      }
      english_entries: {
        Row: {
          ipa: string | null
          oxford: boolean
          rank: number | null
          senses: Json
          word: string
        }
        Insert: {
          ipa?: string | null
          oxford?: boolean
          rank?: number | null
          senses?: Json
          word: string
        }
        Update: {
          ipa?: string | null
          oxford?: boolean
          rank?: number | null
          senses?: Json
          word?: string
        }
        Relationships: []
      }
      english_forms: {
        Row: {
          form: string
          ipa: string | null
          kind: string
          lemma: string
        }
        Insert: {
          form: string
          ipa?: string | null
          kind: string
          lemma: string
        }
        Update: {
          form?: string
          ipa?: string | null
          kind?: string
          lemma?: string
        }
        Relationships: [
          {
            foreignKeyName: "english_forms_lemma_fkey"
            columns: ["lemma"]
            isOneToOne: false
            referencedRelation: "english_entries"
            referencedColumns: ["word"]
          },
        ]
      }
      error_logs: {
        Row: {
          attempt_id: string
          created_at: string
          id: string
          tag: string
          user_id: string
        }
        Insert: {
          attempt_id: string
          created_at?: string
          id?: string
          tag: string
          user_id: string
        }
        Update: {
          attempt_id?: string
          created_at?: string
          id?: string
          tag?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "error_logs_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "attempts"
            referencedColumns: ["id"]
          },
        ]
      }
      flashcards: {
        Row: {
          created_at: string
          due_date: string
          ease: number
          id: string
          interval_days: number
          lapses: number
          last_reviewed_at: string | null
          repetitions: number
          user_id: string
          vocab_item_id: string
        }
        Insert: {
          created_at?: string
          due_date?: string
          ease?: number
          id?: string
          interval_days?: number
          lapses?: number
          last_reviewed_at?: string | null
          repetitions?: number
          user_id: string
          vocab_item_id: string
        }
        Update: {
          created_at?: string
          due_date?: string
          ease?: number
          id?: string
          interval_days?: number
          lapses?: number
          last_reviewed_at?: string | null
          repetitions?: number
          user_id?: string
          vocab_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "flashcards_vocab_item_id_fkey"
            columns: ["vocab_item_id"]
            isOneToOne: true
            referencedRelation: "vocab_items"
            referencedColumns: ["id"]
          },
        ]
      }
      garden_decorations: {
        Row: {
          created_at: string
          garden_index: number
          item_id: string
          slot_index: number
          user_id: string
        }
        Insert: {
          created_at?: string
          garden_index: number
          item_id: string
          slot_index: number
          user_id: string
        }
        Update: {
          created_at?: string
          garden_index?: number
          item_id?: string
          slot_index?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "garden_decorations_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "shop_items"
            referencedColumns: ["id"]
          },
        ]
      }
      garden_trees: {
        Row: {
          created_at: string
          garden_index: number
          id: string
          legacy: boolean
          matured_at: string | null
          planted_at: string
          plot_index: number
          sessions: number
          species: Database["public"]["Enums"]["tree_species"]
          user_id: string
        }
        Insert: {
          created_at?: string
          garden_index: number
          id?: string
          legacy?: boolean
          matured_at?: string | null
          planted_at?: string
          plot_index: number
          sessions?: number
          species: Database["public"]["Enums"]["tree_species"]
          user_id: string
        }
        Update: {
          created_at?: string
          garden_index?: number
          id?: string
          legacy?: boolean
          matured_at?: string | null
          planted_at?: string
          plot_index?: number
          sessions?: number
          species?: Database["public"]["Enums"]["tree_species"]
          user_id?: string
        }
        Relationships: []
      }
      grading_cache: {
        Row: {
          cache_key: string
          created_at: string
          hits: number
          prompt_version: string
          result: Json
        }
        Insert: {
          cache_key: string
          created_at?: string
          hits?: number
          prompt_version: string
          result: Json
        }
        Update: {
          cache_key?: string
          created_at?: string
          hits?: number
          prompt_version?: string
          result?: Json
        }
        Relationships: []
      }
      lessons: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          language: Database["public"]["Enums"]["learning_language"]
          level: Database["public"]["Enums"]["proficiency_level"]
          skill_node: string | null
          source: Database["public"]["Enums"]["lesson_source"]
          source_credits: string | null
          source_license: string | null
          source_name: string | null
          source_url: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          language: Database["public"]["Enums"]["learning_language"]
          level: Database["public"]["Enums"]["proficiency_level"]
          skill_node?: string | null
          source?: Database["public"]["Enums"]["lesson_source"]
          source_credits?: string | null
          source_license?: string | null
          source_name?: string | null
          source_url?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          language?: Database["public"]["Enums"]["learning_language"]
          level?: Database["public"]["Enums"]["proficiency_level"]
          skill_node?: string | null
          source?: Database["public"]["Enums"]["lesson_source"]
          source_credits?: string | null
          source_license?: string | null
          source_name?: string | null
          source_url?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      level_ups: {
        Row: {
          created_at: string
          from_level: number
          from_stars: number
          id: string
          idempotency_key: string
          kind: string
          seen_at: string | null
          source_reason: string
          to_level: number
          to_stars: number
          user_id: string
          xp_into_level: number
          xp_to_next: number
          xp_total: number
        }
        Insert: {
          created_at?: string
          from_level: number
          from_stars: number
          id?: string
          idempotency_key: string
          kind: string
          seen_at?: string | null
          source_reason: string
          to_level: number
          to_stars: number
          user_id: string
          xp_into_level: number
          xp_to_next: number
          xp_total: number
        }
        Update: {
          created_at?: string
          from_level?: number
          from_stars?: number
          id?: string
          idempotency_key?: string
          kind?: string
          seen_at?: string | null
          source_reason?: string
          to_level?: number
          to_stars?: number
          user_id?: string
          xp_into_level?: number
          xp_to_next?: number
          xp_total?: number
        }
        Relationships: []
      }
      likes: {
        Row: {
          created_at: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      moderators: {
        Row: {
          created_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      news_rewrites: {
        Row: {
          created_at: string
          level: Database["public"]["Enums"]["proficiency_level"]
          passage: string
          prompt_version: string
          source_url: string
          title: string
        }
        Insert: {
          created_at?: string
          level: Database["public"]["Enums"]["proficiency_level"]
          passage: string
          prompt_version: string
          source_url: string
          title: string
        }
        Update: {
          created_at?: string
          level?: Database["public"]["Enums"]["proficiency_level"]
          passage?: string
          prompt_version?: string
          source_url?: string
          title?: string
        }
        Relationships: []
      }
      pomodoro_sessions: {
        Row: {
          created_at: string
          ended_at: string | null
          garden_tree_id: string | null
          id: string
          planned_minutes: number
          species: Database["public"]["Enums"]["tree_species"] | null
          started_at: string
          status: Database["public"]["Enums"]["pomodoro_status"]
          user_id: string
        }
        Insert: {
          created_at?: string
          ended_at?: string | null
          garden_tree_id?: string | null
          id?: string
          planned_minutes?: number
          species?: Database["public"]["Enums"]["tree_species"] | null
          started_at?: string
          status?: Database["public"]["Enums"]["pomodoro_status"]
          user_id: string
        }
        Update: {
          created_at?: string
          ended_at?: string | null
          garden_tree_id?: string | null
          id?: string
          planned_minutes?: number
          species?: Database["public"]["Enums"]["tree_species"] | null
          started_at?: string
          status?: Database["public"]["Enums"]["pomodoro_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pomodoro_sessions_garden_tree_id_fkey"
            columns: ["garden_tree_id"]
            isOneToOne: false
            referencedRelation: "garden_trees"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          created_at: string
          hidden_at: string | null
          id: string
          language: Database["public"]["Enums"]["learning_language"]
          lesson_id: string | null
          pairs: Json
          reviewed_at: string | null
          title: string
          user_id: string
        }
        Insert: {
          created_at?: string
          hidden_at?: string | null
          id?: string
          language: Database["public"]["Enums"]["learning_language"]
          lesson_id?: string | null
          pairs: Json
          reviewed_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          hidden_at?: string | null
          id?: string
          language?: Database["public"]["Enums"]["learning_language"]
          lesson_id?: string | null
          pairs?: Json
          reviewed_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "posts_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          accent: string | null
          avatar_path: string | null
          companion_pet: string | null
          created_at: string
          display_language: Database["public"]["Enums"]["display_language"]
          display_name: string | null
          learning_language:
            | Database["public"]["Enums"]["learning_language"]
            | null
          level: Database["public"]["Enums"]["proficiency_level"] | null
          onboarded_at: string | null
          timezone: string
          updated_at: string
          user_id: string
        }
        Insert: {
          accent?: string | null
          avatar_path?: string | null
          companion_pet?: string | null
          created_at?: string
          display_language?: Database["public"]["Enums"]["display_language"]
          display_name?: string | null
          learning_language?:
            | Database["public"]["Enums"]["learning_language"]
            | null
          level?: Database["public"]["Enums"]["proficiency_level"] | null
          onboarded_at?: string | null
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          accent?: string | null
          avatar_path?: string | null
          companion_pet?: string | null
          created_at?: string
          display_language?: Database["public"]["Enums"]["display_language"]
          display_name?: string | null
          learning_language?:
            | Database["public"]["Enums"]["learning_language"]
            | null
          level?: Database["public"]["Enums"]["proficiency_level"] | null
          onboarded_at?: string | null
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_accent_fkey"
            columns: ["accent"]
            isOneToOne: false
            referencedRelation: "shop_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_companion_pet_fkey"
            columns: ["companion_pet"]
            isOneToOne: false
            referencedRelation: "shop_items"
            referencedColumns: ["id"]
          },
        ]
      }
      purchases: {
        Row: {
          created_at: string
          item_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          item_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          item_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchases_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "shop_items"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          bucket: string
          count: number
          key: string
          user_id: string
        }
        Insert: {
          bucket: string
          count?: number
          key: string
          user_id: string
        }
        Update: {
          bucket?: string
          count?: number
          key?: string
          user_id?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          post_id: string
          reason: string
          user_id: string
        }
        Insert: {
          created_at?: string
          post_id: string
          reason: string
          user_id: string
        }
        Update: {
          created_at?: string
          post_id?: string
          reason?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      reward_claims: {
        Row: {
          capped: boolean
          claim_key: string
          coins: number
          created_at: string
          kind: string
          lesson_id: string | null
          points: number
          source: Database["public"]["Enums"]["lesson_source"]
          user_id: string
          xp: number
        }
        Insert: {
          capped?: boolean
          claim_key: string
          coins?: number
          created_at?: string
          kind: string
          lesson_id?: string | null
          points?: number
          source: Database["public"]["Enums"]["lesson_source"]
          user_id: string
          xp?: number
        }
        Update: {
          capped?: boolean
          claim_key?: string
          coins?: number
          created_at?: string
          kind?: string
          lesson_id?: string | null
          points?: number
          source?: Database["public"]["Enums"]["lesson_source"]
          user_id?: string
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "reward_claims_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      sentences: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          lesson_id: string
          position: number
          reference_translation: string | null
          source_text: string
          tokens: Json | null
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          lesson_id: string
          position: number
          reference_translation?: string | null
          source_text: string
          tokens?: Json | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          lesson_id?: string
          position?: number
          reference_translation?: string | null
          source_text?: string
          tokens?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sentences_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_items: {
        Row: {
          available: boolean
          id: string
          kind: Database["public"]["Enums"]["shop_item_kind"]
          price: number
          sort_order: number
        }
        Insert: {
          available?: boolean
          id: string
          kind: Database["public"]["Enums"]["shop_item_kind"]
          price: number
          sort_order?: number
        }
        Update: {
          available?: boolean
          id?: string
          kind?: Database["public"]["Enums"]["shop_item_kind"]
          price?: number
          sort_order?: number
        }
        Relationships: []
      }
      transactions: {
        Row: {
          coins_delta: number
          created_at: string
          id: string
          idempotency_key: string
          metadata: Json
          reason: string
          user_id: string
          xp_delta: number
        }
        Insert: {
          coins_delta?: number
          created_at?: string
          id?: string
          idempotency_key: string
          metadata?: Json
          reason: string
          user_id: string
          xp_delta?: number
        }
        Update: {
          coins_delta?: number
          created_at?: string
          id?: string
          idempotency_key?: string
          metadata?: Json
          reason?: string
          user_id?: string
          xp_delta?: number
        }
        Relationships: []
      }
      vocab_items: {
        Row: {
          context_sentence: string | null
          context_translation: string | null
          created_at: string
          id: string
          language: Database["public"]["Enums"]["learning_language"]
          meaning: string
          part_of_speech: string | null
          reading: string | null
          sentence_id: string | null
          term: string
          updated_at: string
          user_id: string
        }
        Insert: {
          context_sentence?: string | null
          context_translation?: string | null
          created_at?: string
          id?: string
          language: Database["public"]["Enums"]["learning_language"]
          meaning?: string
          part_of_speech?: string | null
          reading?: string | null
          sentence_id?: string | null
          term: string
          updated_at?: string
          user_id: string
        }
        Update: {
          context_sentence?: string | null
          context_translation?: string | null
          created_at?: string
          id?: string
          language?: Database["public"]["Enums"]["learning_language"]
          meaning?: string
          part_of_speech?: string | null
          reading?: string | null
          sentence_id?: string | null
          term?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vocab_items_sentence_id_fkey"
            columns: ["sentence_id"]
            isOneToOne: false
            referencedRelation: "sentences"
            referencedColumns: ["id"]
          },
        ]
      }
      wallets: {
        Row: {
          coins: number
          created_at: string
          last_active_date: string | null
          streak_best: number
          streak_current: number
          streak_freezes: number
          updated_at: string
          user_id: string
          xp: number
        }
        Insert: {
          coins?: number
          created_at?: string
          last_active_date?: string | null
          streak_best?: number
          streak_current?: number
          streak_freezes?: number
          updated_at?: string
          user_id: string
          xp?: number
        }
        Update: {
          coins?: number
          created_at?: string
          last_active_date?: string | null
          streak_best?: number
          streak_current?: number
          streak_freezes?: number
          updated_at?: string
          user_id?: string
          xp?: number
        }
        Relationships: []
      }
      welcome_gifts: {
        Row: {
          ends_at: string | null
          item_id: string
          starts_at: string
        }
        Insert: {
          ends_at?: string | null
          item_id: string
          starts_at?: string
        }
        Update: {
          ends_at?: string | null
          item_id?: string
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "welcome_gifts_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: true
            referencedRelation: "shop_items"
            referencedColumns: ["id"]
          },
        ]
      }
      word_explanations: {
        Row: {
          created_at: string
          display_language: Database["public"]["Enums"]["display_language"]
          id: string
          language: Database["public"]["Enums"]["learning_language"]
          meaning: string
          note: string | null
          part_of_speech: string | null
          reading: string
          term: string
        }
        Insert: {
          created_at?: string
          display_language: Database["public"]["Enums"]["display_language"]
          id?: string
          language: Database["public"]["Enums"]["learning_language"]
          meaning: string
          note?: string | null
          part_of_speech?: string | null
          reading?: string
          term: string
        }
        Update: {
          created_at?: string
          display_language?: Database["public"]["Enums"]["display_language"]
          id?: string
          language?: Database["public"]["Enums"]["learning_language"]
          meaning?: string
          note?: string | null
          part_of_speech?: string | null
          reading?: string
          term?: string
        }
        Relationships: []
      }
    }
    Views: {
      profile_cards: {
        Row: {
          avatar_path: string | null
          display_name: string | null
          user_id: string | null
        }
        Insert: {
          avatar_path?: string | null
          display_name?: string | null
          user_id?: string | null
        }
        Update: {
          avatar_path?: string | null
          display_name?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      wallet_summaries: {
        Row: {
          coins: number | null
          effective_streak: number | null
          level: number | null
          stars: number | null
          streak_best: number | null
          streak_freezes: number | null
          user_id: string | null
          xp: number | null
          xp_into_level: number | null
          xp_to_next: number | null
        }
        Insert: {
          coins?: number | null
          effective_streak?: never
          level?: never
          stars?: never
          streak_best?: number | null
          streak_freezes?: number | null
          user_id?: string | null
          xp?: number | null
          xp_into_level?: never
          xp_to_next?: never
        }
        Update: {
          coins?: number | null
          effective_streak?: never
          level?: never
          stars?: never
          streak_best?: number | null
          streak_freezes?: number | null
          user_id?: string | null
          xp?: number | null
          xp_into_level?: never
          xp_to_next?: never
        }
        Relationships: []
      }
    }
    Functions: {
      abandon_pomodoro: { Args: { p_session_id: string }; Returns: undefined }
      award_battle: { Args: { p_battle_id: string }; Returns: undefined }
      award_lesson_completion: {
        Args: {
          p_bonus_xp: number
          p_coins: number
          p_lesson_id: string
          p_user_id: string
        }
        Returns: Json
      }
      award_review_clear: { Args: { p_user_id: string }; Returns: number }
      award_sentence_xp: {
        Args: { p_points: number; p_sentence_id: string; p_user_id: string }
        Returns: Json
      }
      backfill_garden_trees: { Args: { p_user_id?: string }; Returns: number }
      battle_heartbeat: { Args: { p_battle_id: string }; Returns: undefined }
      buy_streak_freeze: { Args: never; Returns: number }
      buy_item: { Args: { p_item_id: string }; Returns: number }
      can_plant_species: {
        Args: {
          p_species: Database["public"]["Enums"]["tree_species"]
          p_user_id: string
        }
        Returns: boolean
      }
      claim_battle_timeout: { Args: { p_battle_id: string }; Returns: boolean }
      close_abandoned_battles: { Args: never; Returns: number }
      complete_pomodoro: { Args: { p_session_id: string }; Returns: number }
      create_lesson: {
        Args: {
          p_language: Database["public"]["Enums"]["learning_language"]
          p_level: Database["public"]["Enums"]["proficiency_level"]
          p_sentences: string[]
          p_source_credits?: string
          p_source_license?: string
          p_source_name?: string
          p_source_url?: string
          p_title: string
        }
        Returns: string
      }
      create_lesson_for_user: {
        Args: {
          p_language: Database["public"]["Enums"]["learning_language"]
          p_level: Database["public"]["Enums"]["proficiency_level"]
          p_sentences: string[]
          p_source: Database["public"]["Enums"]["lesson_source"]
          p_source_credits?: string
          p_source_license?: string
          p_source_name?: string
          p_source_url?: string
          p_title: string
          p_user_id: string
        }
        Returns: string
      }
      effective_streak: {
        Args: { w: Database["public"]["Tables"]["wallets"]["Row"] }
        Returns: number
      }
      ghost_timeline: {
        Args: { p_battle_id: string }
        Returns: {
          offset_seconds: number
          points: number
          sentence_index: number
        }[]
      }
      insert_lesson_rows: {
        Args: {
          p_language: Database["public"]["Enums"]["learning_language"]
          p_level: Database["public"]["Enums"]["proficiency_level"]
          p_sentences: string[]
          p_source: Database["public"]["Enums"]["lesson_source"]
          p_source_credits: string
          p_source_license: string
          p_source_name: string
          p_source_url: string
          p_title: string
          p_user_id: string
        }
        Returns: string
      }
      is_battle_player: { Args: { p_battle_id: string }; Returns: boolean }
      is_moderator: { Args: never; Returns: boolean }
      join_battle_as: {
        Args: {
          p_language: Database["public"]["Enums"]["learning_language"]
          p_level: Database["public"]["Enums"]["proficiency_level"]
          p_sentences: string[]
          p_user_id: string
        }
        Returns: string
      }
      kpi_summary: { Args: { p_days?: number }; Returns: Json }
      leaderboard: {
        Args: { p_metric: string; p_period: string }
        Returns: {
          avatar_path: string
          display_name: string
          rank: number
          user_id: string
          value: number
        }[]
      }
      leaderboard_period_start: { Args: { p_period: string }; Returns: string }
      leaderboard_personal_bests: { Args: never; Returns: Json }
      leaderboard_scores: {
        Args: { p_metric: string; p_period: string }
        Returns: {
          user_id: string
          value: number
        }[]
      }
      leave_battle: { Args: { p_battle_id: string }; Returns: undefined }
      level_for_xp: { Args: { p_xp: number }; Returns: number }
      level_matches_language: {
        Args: {
          lang: Database["public"]["Enums"]["learning_language"]
          lvl: Database["public"]["Enums"]["proficiency_level"]
        }
        Returns: boolean
      }
      manual_xp_today: { Args: { p_user_id: string }; Returns: number }
      mark_level_ups_seen: { Args: { p_ids: string[] }; Returns: number }
      my_leaderboard_rank: {
        Args: { p_metric: string; p_period: string }
        Returns: {
          rank: number
          total: number
          value: number
        }[]
      }
      moderate_post: {
        Args: { p_action: string; p_post_id: string }
        Returns: undefined
      }
      moderation_queue: {
        Args: never
        Returns: {
          author_id: string
          created_at: string
          hidden_at: string
          open_reports: number
          pairs: Json
          post_id: string
          title: string
        }[]
      }
      next_garden_plot: {
        Args: { p_user_id: string }
        Returns: Record<string, unknown>
      }
      place_decoration: {
        Args: {
          p_garden_index: number
          p_item_id: string
          p_slot_index: number
        }
        Returns: undefined
      }
      pomodoro_reward_coins: { Args: { p_minutes: number }; Returns: number }
      rate_limit_hit: {
        Args: { p_key: string; p_limit: number }
        Returns: boolean
      }
      record_study_activity: { Args: { p_user_id: string }; Returns: undefined }
      remove_decoration: { Args: { p_item_id: string }; Returns: undefined }
      review_count: { Args: never; Returns: number }
      stars_for_xp: { Args: { p_xp: number }; Returns: number }
      streak_milestone_coins: { Args: { p_days: number }; Returns: number }
      skill_tree_progress: {
        Args: never
        Returns: {
          best_accuracy: number
          lessons_done: number
          skill_node: string
        }[]
      }
      start_ghost_battle: { Args: { p_battle_id: string }; Returns: string }
      start_pomodoro: {
        Args: {
          p_planned_minutes?: number
          p_species?: Database["public"]["Enums"]["tree_species"]
        }
        Returns: {
          created_at: string
          ended_at: string | null
          garden_tree_id: string | null
          id: string
          planned_minutes: number
          species: Database["public"]["Enums"]["tree_species"] | null
          started_at: string
          status: Database["public"]["Enums"]["pomodoro_status"]
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "pomodoro_sessions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      tend_garden: {
        Args: { p_session_id: string; p_user_id: string }
        Returns: undefined
      }
      today_goals: { Args: never; Returns: Json }
      wallet_apply: {
        Args: {
          p_coins_delta: number
          p_idempotency_key: string
          p_metadata?: Json
          p_reason: string
          p_user_id: string
          p_xp_delta: number
        }
        Returns: boolean
      }
      xp_into_level: { Args: { p_xp: number }; Returns: number }
      xp_to_next_level: { Args: { p_xp: number }; Returns: number }
      xp_to_reach: { Args: { p_level: number }; Returns: number }
    }
    Enums: {
      battle_status:
        | "waiting"
        | "active"
        | "finished"
        | "cancelled"
        | "abandoned"
      display_language: "vi" | "en" | "ja" | "my" | "id"
      learning_language: "ja" | "en"
      lesson_source: "manual" | "ai" | "news"
      pomodoro_status: "running" | "completed" | "abandoned"
      proficiency_level:
        | "N5"
        | "N4"
        | "N3"
        | "N2"
        | "N1"
        | "A1"
        | "A2"
        | "B1"
        | "B2"
        | "C1"
        | "C2"
      shop_item_kind: "theme" | "decoration" | "topic_pack" | "seed" | "pet"
      translation_verdict: "exact" | "acceptable" | "incorrect"
      tree_species: "pine" | "bamboo" | "maple" | "sakura" | "flower" | "mushroom"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      battle_status: [
        "waiting",
        "active",
        "finished",
        "cancelled",
        "abandoned",
      ],
      display_language: ["vi", "en", "ja", "my", "id"],
      learning_language: ["ja", "en"],
      lesson_source: ["manual", "ai", "news"],
      pomodoro_status: ["running", "completed", "abandoned"],
      proficiency_level: [
        "N5",
        "N4",
        "N3",
        "N2",
        "N1",
        "A1",
        "A2",
        "B1",
        "B2",
        "C1",
        "C2",
      ],
      shop_item_kind: ["theme", "decoration", "topic_pack", "seed", "pet"],
      translation_verdict: ["exact", "acceptable", "incorrect"],
      tree_species: ["pine", "bamboo", "maple", "sakura", "flower", "mushroom"],
    },
  },
} as const

