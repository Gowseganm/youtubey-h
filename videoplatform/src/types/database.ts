export type Profile = {
  id: string;
  handle: string;
  display_name: string;
  avatar_url: string | null;
  banner_url: string | null;
  bio: string;
  is_admin: boolean;
  subscriber_count: number;
  created_at: string;
};

export type Video = {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail_url: string | null;
  duration_seconds: number;
  is_short: boolean;
  is_public: boolean;
  status: 'processing' | 'ready' | 'failed';
  view_count: number;
  like_count: number;
  dislike_count: number;
  tags: string[];
  category: string;
  created_at: string;
  profiles?: Profile;
};

export type Comment = {
  id: string;
  video_id: string;
  author_id: string;
  parent_id: string | null;
  body: string;
  original_language: string;
  is_flagged: boolean;
  toxicity_score: number;
  like_count: number;
  created_at: string;
  profiles?: Profile;
  replies?: Comment[];
};

export type LiveStream = {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  status: 'scheduled' | 'live' | 'ended';
  playback_url: string | null;
  thumbnail_url: string | null;
  viewer_count: number;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
  profiles?: Profile;
};

export type NotificationRow = {
  id: string;
  recipient_id: string;
  actor_id: string | null;
  type: 'upload' | 'comment' | 'reply' | 'like' | 'subscribe' | 'live';
  video_id: string | null;
  is_read: boolean;
  created_at: string;
  actor?: Profile;
  video?: Video;
};

// Minimal shape satisfying @supabase/ssr generics. Expand with `supabase gen types`
// once your project is live for full type safety on every table/column.
export type Database = {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile>; Update: Partial<Profile> };
      videos: { Row: Video; Insert: Partial<Video>; Update: Partial<Video> };
      comments: { Row: Comment; Insert: Partial<Comment>; Update: Partial<Comment> };
      live_streams: { Row: LiveStream; Insert: Partial<LiveStream>; Update: Partial<LiveStream> };
      notifications: { Row: NotificationRow; Insert: Partial<NotificationRow>; Update: Partial<NotificationRow> };
      [key: string]: any;
    };
  };
};
