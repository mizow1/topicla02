'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Site, SiteUrl, TopicCluster } from '@/types';
import SiteHeader from '@/components/sites/SiteHeader';
import UrlList from '@/components/sites/UrlList';
import TopicClusterView from '@/components/sites/TopicClusterView';

type TabType = 'urls' | 'clusters' | 'analysis';

export default function SitePage() {
  const params = useParams();
  const router = useRouter();
  const siteId = params.id as string;
  
  const [site, setSite] = useState<Site | null>(null);
  const [urls, setUrls] = useState<SiteUrl[]>([]);
  const [clusters, setClusters] = useState<TopicCluster[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('urls');

  useEffect(() => {
    const fetchSiteData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth');
        return;
      }

      const { data: siteData, error: siteError } = await supabase
        .from('sites')
        .select('*')
        .eq('id', siteId)
        .eq('user_id', user.id)
        .single();

      if (siteError || !siteData) {
        router.push('/dashboard');
        return;
      }

      setSite({ ...siteData, description: siteData.description || undefined });

      const { data: urlsData } = await supabase
        .from('site_urls')
        .select('*')
        .eq('site_id', siteId)
        .order('created_at', { ascending: false });

      const { data: clustersData } = await supabase
        .from('topic_clusters')
        .select('*')
        .eq('site_id', siteId)
        .order('created_at', { ascending: false });

      setUrls((urlsData || []).map(url => ({ ...url, title: url.title || undefined, content: url.content || undefined })));
      setClusters((clustersData || []).map(cluster => ({ ...cluster, parent_id: cluster.parent_id || undefined, position: cluster.position as { x: number; y: number } })));
      setLoading(false);
    };

    if (siteId) {
      fetchSiteData();
    }
  }, [siteId, router]);

  const handleStartCrawl = async () => {
    if (!site) return;

    try {
      await fetch('/api/sites/crawl', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ siteId: site.id }),
      });

      setSite({ ...site, analysis_status: 'analyzing' });
    } catch (error) {
      console.error('Crawl failed:', error);
    }
  };

  const handleStartAnalysis = async () => {
    if (!site) return;

    try {
      await fetch('/api/sites/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ siteId: site.id }),
      });

      setSite({ ...site, analysis_status: 'analyzing' });
    } catch (error) {
      console.error('Analysis failed:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!site) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900">サイトが見つかりません</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SiteHeader 
        site={site} 
        onStartCrawl={handleStartCrawl}
        onStartAnalysis={handleStartAnalysis}
      />

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <nav className="flex space-x-8 mb-8">
            <button
              onClick={() => setActiveTab('urls')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'urls'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              URL管理 ({urls.length})
            </button>
            <button
              onClick={() => setActiveTab('clusters')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'clusters'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              トピッククラスター ({clusters.length})
            </button>
            <button
              onClick={() => setActiveTab('analysis')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'analysis'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              分析結果
            </button>
          </nav>

          {activeTab === 'urls' && <UrlList urls={urls} siteId={siteId} />}
          {activeTab === 'clusters' && <TopicClusterView clusters={clusters} siteId={siteId} />}
          {activeTab === 'analysis' && (
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">分析結果</h3>
              <p className="text-gray-500">分析機能は開発中です。</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}