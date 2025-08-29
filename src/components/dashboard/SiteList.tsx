'use client';

import Link from 'next/link';
import { Site } from '@/types';

interface SiteListProps {
  sites: Site[];
}

export default function SiteList({ sites }: SiteListProps) {
  const getStatusBadge = (status: Site['analysis_status']) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', text: '分析待ち' },
      analyzing: { color: 'bg-blue-100 text-blue-800', text: '分析中' },
      completed: { color: 'bg-green-100 text-green-800', text: '分析完了' },
      failed: { color: 'bg-red-100 text-red-800', text: '分析失敗' },
    };

    const config = statusConfig[status];
    return (
      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${config.color}`}>
        {config.text}
      </span>
    );
  };

  if (sites.length === 0) {
    return (
      <div className="text-center py-12">
        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m-9 0a9 9 0 019-9" />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">サイトがありません</h3>
        <p className="mt-1 text-sm text-gray-500">
          新しいサイトを追加して始めましょう
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-md">
      <ul className="divide-y divide-gray-200">
        {sites.map((site) => (
          <li key={site.id}>
            <Link href={`/sites/${site.id}`} className="block hover:bg-gray-50">
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center">
                        <span className="text-white font-medium text-sm">
                          {site.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="flex items-center">
                        <p className="text-sm font-medium text-blue-600 truncate">
                          {site.name}
                        </p>
                        <div className="ml-2">
                          {getStatusBadge(site.analysis_status)}
                        </div>
                      </div>
                      <div className="mt-2 flex">
                        <div className="flex items-center text-sm text-gray-500">
                          <svg className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
                          </svg>
                          <p className="truncate max-w-xs">
                            {site.url}
                          </p>
                        </div>
                      </div>
                      {site.description && (
                        <p className="mt-2 text-sm text-gray-600">
                          {site.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="mt-2 sm:flex sm:justify-between">
                  <div className="sm:flex">
                    <p className="flex items-center text-sm text-gray-500">
                      作成日: {new Date(site.created_at).toLocaleDateString('ja-JP')}
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}