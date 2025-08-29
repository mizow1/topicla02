export interface User {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface Site {
  id: string;
  user_id: string;
  name: string;
  url: string;
  description?: string;
  analysis_status: 'pending' | 'analyzing' | 'completed' | 'failed';
  created_at: string;
  updated_at: string;
}

export interface SiteUrl {
  id: string;
  site_id: string;
  url: string;
  title?: string;
  content?: string;
  crawl_status: 'pending' | 'crawling' | 'completed' | 'failed';
  created_at: string;
  updated_at: string;
}

export interface TopicCluster {
  id: string;
  site_id: string;
  name: string;
  type: 'pillar' | 'cluster';
  parent_id?: string;
  title: string;
  meta_description: string;
  tags: string[];
  keywords: string[];
  position: { x: number; y: number };
  created_at: string;
  updated_at: string;
}

export interface Article {
  id: string;
  cluster_id: string;
  title: string;
  content: string;
  word_count: number;
  status: 'draft' | 'generating' | 'completed';
  created_at: string;
  updated_at: string;
}

export interface CreateSiteRequest {
  name: string;
  url: string;
  description?: string;
}

export interface GenerateArticleRequest {
  cluster_id: string;
  prompt?: string;
}

export interface AnalyzeSiteRequest {
  site_id: string;
}