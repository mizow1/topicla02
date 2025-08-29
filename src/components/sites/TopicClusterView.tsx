'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { TopicCluster } from '@/types';
import { supabase } from '@/lib/supabase';

interface TopicClusterViewProps {
  clusters: TopicCluster[];
  siteId: string;
}

export default function TopicClusterView({ clusters, siteId }: TopicClusterViewProps) {
  const [selectedClusters, setSelectedClusters] = useState<string[]>([]);
  const [articles, setArticles] = useState<any[]>([]);

  useEffect(() => {
    const fetchArticles = async () => {
      const { data } = await supabase
        .from('articles')
        .select('*, topic_clusters(title)')
        .in('cluster_id', clusters.map(c => c.id));
      
      setArticles(data || []);
    };

    if (clusters.length > 0) {
      fetchArticles();
    }
  }, [clusters]);

  const pillars = clusters.filter(c => c.type === 'pillar');
  const clustersByParent = clusters.filter(c => c.type === 'cluster').reduce((acc, cluster) => {
    const parentId = cluster.parent_id || 'orphan';
    if (!acc[parentId]) acc[parentId] = [];
    acc[parentId].push(cluster);
    return acc;
  }, {} as Record<string, TopicCluster[]>);

  const handleClusterSelect = (clusterId: string) => {
    setSelectedClusters(prev =>
      prev.includes(clusterId)
        ? prev.filter(id => id !== clusterId)
        : [...prev, clusterId]
    );
  };

  const getArticleForCluster = (clusterId: string) => {
    return articles.find(article => article.cluster_id === clusterId);
  };

  const handleGenerateArticles = async () => {
    if (selectedClusters.length === 0) return;

    try {
      for (const clusterId of selectedClusters) {
        await fetch('/api/articles/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ cluster_id: clusterId }),
        });
      }
      alert('記事生成を開始しました');
      setSelectedClusters([]);
    } catch (error) {
      console.error('Article generation failed:', error);
      alert('記事生成に失敗しました');
    }
  };

  if (clusters.length === 0) {
    return (
      <div className="bg-white shadow rounded-lg p-6 text-center">
        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v14a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v14a4 4 0 004 4h4a2 2 0 002-2V5z" />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">トピッククラスターがありません</h3>
        <p className="mt-1 text-sm text-gray-500">
          まずサイト分析を実行してトピッククラスターを生成してください
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">トピッククラスター</h2>
          {selectedClusters.length > 0 && (
            <button
              onClick={handleGenerateArticles}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              選択した記事を生成 ({selectedClusters.length}件)
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {pillars.map((pillar) => (
          <div key={pillar.id} className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedClusters.includes(pillar.id)}
                    onChange={() => handleClusterSelect(pillar.id)}
                    className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">{pillar.title}</h3>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          ピラーページ
                        </span>
                      </div>
                      {(() => {
                        const article = getArticleForCluster(pillar.id);
                        return article ? (
                          <Link
                            href={`/articles/${article.id}`}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          >
                            記事を編集
                          </Link>
                        ) : null;
                      })()}
                    </div>
                  </div>
                </div>
              </div>
              
              <p className="mt-2 text-sm text-gray-600">{pillar.meta_description}</p>
              
              <div className="mt-3 flex flex-wrap gap-2">
                {pillar.keywords.map((keyword, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800"
                  >
                    {keyword}
                  </span>
                ))}
              </div>

              {clustersByParent[pillar.id] && (
                <div className="mt-4 ml-6 space-y-3 border-l-2 border-gray-200 pl-4">
                  {clustersByParent[pillar.id].map((cluster) => (
                    <div key={cluster.id} className="border rounded-lg p-3 bg-gray-50">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedClusters.includes(cluster.id)}
                          onChange={() => handleClusterSelect(cluster.id)}
                          className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <div className="flex-1">
                          <div className="flex items-center">
                            <h4 className="text-sm font-medium text-gray-900">{cluster.title}</h4>
                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              クラスター
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{cluster.meta_description}</p>
                          <div className="mt-2 flex flex-wrap gap-1">
                            {cluster.keywords.slice(0, 3).map((keyword, index) => (
                              <span
                                key={index}
                                className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-gray-200 text-gray-700"
                              >
                                {keyword}
                              </span>
                            ))}
                            {cluster.keywords.length > 3 && (
                              <span className="text-xs text-gray-500">+{cluster.keywords.length - 3}個</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {clustersByParent['orphan'] && (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">独立クラスター</h3>
              <div className="space-y-3">
                {clustersByParent['orphan'].map((cluster) => (
                  <div key={cluster.id} className="border rounded-lg p-3">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedClusters.includes(cluster.id)}
                        onChange={() => handleClusterSelect(cluster.id)}
                        className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <div className="flex-1">
                        <div className="flex items-center">
                          <h4 className="text-sm font-medium text-gray-900">{cluster.title}</h4>
                          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            独立クラスター
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{cluster.meta_description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}