'use client';

import Link from 'next/link';
import { Site } from '@/types';

interface SiteHeaderProps {
  site: Site;
  onStartCrawl: () => void;
  onStartAnalysis: () => void;
}

export default function SiteHeader({ site, onStartCrawl, onStartAnalysis }: SiteHeaderProps) {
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

  return (
    <header className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-6">
          <div className="flex items-center">
            <Link
              href="/dashboard"
              className="mr-4 text-gray-500 hover:text-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <div>
              <div className="flex items-center">
                <h1 className="text-3xl font-bold text-gray-900">{site.name}</h1>
                <div className="ml-4">
                  {getStatusBadge(site.analysis_status)}
                </div>
              </div>
              <div className="mt-1 flex items-center text-sm text-gray-500">
                <svg className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
                </svg>
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600"
                >
                  {site.url}
                </a>
              </div>
              {site.description && (
                <p className="mt-2 text-sm text-gray-600">{site.description}</p>
              )}
            </div>
          </div>
          
          <div className="flex space-x-3">
            {site.analysis_status === 'pending' && (
              <>
                <button
                  onClick={onStartCrawl}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  URLクロール開始
                </button>
                <button
                  onClick={onStartAnalysis}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  分析開始
                </button>
              </>
            )}
            {site.analysis_status === 'completed' && (
              <button
                onClick={onStartAnalysis}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                再分析
              </button>
            )}
            {site.analysis_status === 'failed' && (
              <button
                onClick={onStartAnalysis}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                分析再実行
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}