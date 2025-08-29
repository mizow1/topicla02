'use client';

import { useState } from 'react';
import { SiteUrl } from '@/types';
import AddUrlModal from './AddUrlModal';

interface UrlListProps {
  urls: SiteUrl[];
  siteId: string;
}

export default function UrlList({ urls, siteId }: UrlListProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [urlList, setUrlList] = useState(urls);

  const getStatusBadge = (status: SiteUrl['crawl_status']) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', text: 'クロール待ち' },
      crawling: { color: 'bg-blue-100 text-blue-800', text: 'クロール中' },
      completed: { color: 'bg-green-100 text-green-800', text: '完了' },
      failed: { color: 'bg-red-100 text-red-800', text: '失敗' },
    };

    const config = statusConfig[status];
    return (
      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${config.color}`}>
        {config.text}
      </span>
    );
  };

  const handleUrlAdded = (newUrl: SiteUrl) => {
    setUrlList([newUrl, ...urlList]);
    setShowAddModal(false);
  };

  return (
    <div>
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">URL一覧</h2>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
          >
            URLを手動追加
          </button>
        </div>
      </div>

      {urlList.length === 0 ? (
        <div className="bg-white shadow rounded-lg p-6 text-center">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">URLがありません</h3>
          <p className="mt-1 text-sm text-gray-500">
            クロールを開始するか、手動でURLを追加してください
          </p>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {urlList.map((url) => (
              <li key={url.id}>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center">
                          <p className="text-sm font-medium text-blue-600 truncate">
                            {url.title || url.url}
                          </p>
                          <div className="ml-2">
                            {getStatusBadge(url.crawl_status)}
                          </div>
                        </div>
                        <div className="mt-2">
                          <div className="flex items-center text-sm text-gray-500">
                            <svg className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
                            </svg>
                            <a
                              href={url.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-blue-600 truncate max-w-md"
                            >
                              {url.url}
                            </a>
                          </div>
                        </div>
                        {url.content && (
                          <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                            {url.content.substring(0, 200)}...
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 flex justify-between">
                    <p className="text-sm text-gray-500">
                      作成日: {new Date(url.created_at).toLocaleDateString('ja-JP')}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showAddModal && (
        <AddUrlModal
          onClose={() => setShowAddModal(false)}
          onUrlAdded={handleUrlAdded}
          siteId={siteId}
        />
      )}
    </div>
  );
}