-- Create database schema for SEO Topic Cluster Tool

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sites table
CREATE TABLE public.sites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  description TEXT,
  analysis_status TEXT NOT NULL DEFAULT 'pending' CHECK (analysis_status IN ('pending', 'analyzing', 'completed', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create site_urls table
CREATE TABLE public.site_urls (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  site_id UUID NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  title TEXT,
  content TEXT,
  crawl_status TEXT NOT NULL DEFAULT 'pending' CHECK (crawl_status IN ('pending', 'crawling', 'completed', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create topic_clusters table
CREATE TABLE public.topic_clusters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  site_id UUID NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('pillar', 'cluster')),
  parent_id UUID REFERENCES public.topic_clusters(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  meta_description TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  keywords TEXT[] DEFAULT '{}',
  position JSONB DEFAULT '{"x": 0, "y": 0}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create articles table
CREATE TABLE public.articles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cluster_id UUID NOT NULL REFERENCES public.topic_clusters(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT DEFAULT '',
  word_count INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'generating', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_sites_user_id ON public.sites(user_id);
CREATE INDEX idx_site_urls_site_id ON public.site_urls(site_id);
CREATE INDEX idx_topic_clusters_site_id ON public.topic_clusters(site_id);
CREATE INDEX idx_topic_clusters_parent_id ON public.topic_clusters(parent_id);
CREATE INDEX idx_articles_cluster_id ON public.articles(cluster_id);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sites_updated_at BEFORE UPDATE ON public.sites FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_site_urls_updated_at BEFORE UPDATE ON public.site_urls FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_topic_clusters_updated_at BEFORE UPDATE ON public.topic_clusters FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_articles_updated_at BEFORE UPDATE ON public.articles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically create a user in public.users when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, created_at, updated_at)
  VALUES (NEW.id, NEW.email, NOW(), NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create a user in public.users when a new user signs up
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Row Level Security (RLS) policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_urls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topic_clusters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

-- Sites table policies
CREATE POLICY "Users can view own sites" ON public.sites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own sites" ON public.sites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own sites" ON public.sites FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own sites" ON public.sites FOR DELETE USING (auth.uid() = user_id);

-- Site URLs table policies
CREATE POLICY "Users can view site URLs" ON public.site_urls FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.sites WHERE sites.id = site_urls.site_id AND sites.user_id = auth.uid())
);
CREATE POLICY "Users can create site URLs" ON public.site_urls FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.sites WHERE sites.id = site_urls.site_id AND sites.user_id = auth.uid())
);
CREATE POLICY "Users can update site URLs" ON public.site_urls FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.sites WHERE sites.id = site_urls.site_id AND sites.user_id = auth.uid())
);
CREATE POLICY "Users can delete site URLs" ON public.site_urls FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.sites WHERE sites.id = site_urls.site_id AND sites.user_id = auth.uid())
);

-- Topic clusters table policies
CREATE POLICY "Users can view topic clusters" ON public.topic_clusters FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.sites WHERE sites.id = topic_clusters.site_id AND sites.user_id = auth.uid())
);
CREATE POLICY "Users can create topic clusters" ON public.topic_clusters FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.sites WHERE sites.id = topic_clusters.site_id AND sites.user_id = auth.uid())
);
CREATE POLICY "Users can update topic clusters" ON public.topic_clusters FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.sites WHERE sites.id = topic_clusters.site_id AND sites.user_id = auth.uid())
);
CREATE POLICY "Users can delete topic clusters" ON public.topic_clusters FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.sites WHERE sites.id = topic_clusters.site_id AND sites.user_id = auth.uid())
);

-- Articles table policies
CREATE POLICY "Users can view articles" ON public.articles FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.topic_clusters tc 
    JOIN public.sites s ON s.id = tc.site_id 
    WHERE tc.id = articles.cluster_id AND s.user_id = auth.uid()
  )
);
CREATE POLICY "Users can create articles" ON public.articles FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.topic_clusters tc 
    JOIN public.sites s ON s.id = tc.site_id 
    WHERE tc.id = articles.cluster_id AND s.user_id = auth.uid()
  )
);
CREATE POLICY "Users can update articles" ON public.articles FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.topic_clusters tc 
    JOIN public.sites s ON s.id = tc.site_id 
    WHERE tc.id = articles.cluster_id AND s.user_id = auth.uid()
  )
);
CREATE POLICY "Users can delete articles" ON public.articles FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM public.topic_clusters tc 
    JOIN public.sites s ON s.id = tc.site_id 
    WHERE tc.id = articles.cluster_id AND s.user_id = auth.uid()
  )
);