'use client';

import { useState } from 'react';
import { Article } from '@/types';
import ReactMarkdown from 'react-markdown';

interface ArticleEditorProps {
  article: Article;
  onSave: (content: string) => Promise<boolean>;
}

export default function ArticleEditor({ article, onSave }: ArticleEditorProps) {
  const [content, setContent] = useState(article.content);
  const [isPreview, setIsPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const handleSave = async () => {
    setSaving(true);
    const success = await onSave(content);
    setSaving(false);
    
    if (success) {
      setLastSaved(new Date());
    }
  };

  const wordCount = content.split(/\s+/).filter(word => word.length > 0).length;

  return (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden">
      <div className="border-b border-gray-200">
        <div className="flex justify-between items-center px-6 py-3">
          <div className="flex space-x-4">
            <button
              onClick={() => setIsPreview(false)}
              className={`px-3 py-1 text-sm font-medium rounded ${
                !isPreview
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              編集
            </button>
            <button
              onClick={() => setIsPreview(true)}
              className={`px-3 py-1 text-sm font-medium rounded ${
                isPreview
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              プレビュー
            </button>
          </div>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-500">
              {wordCount.toLocaleString()}文字
            </span>
            {lastSaved && (
              <span className="text-xs text-gray-400">
                最後の保存: {lastSaved.toLocaleTimeString()}
              </span>
            )}
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-sm font-medium rounded"
            >
              {saving ? '保存中...' : '保存'}
            </button>
          </div>
        </div>
      </div>

      <div className="h-96 lg:h-[600px]">
        {!isPreview ? (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-full p-6 border-none resize-none focus:outline-none font-mono text-sm leading-relaxed"
            placeholder="記事の内容をマークダウン形式で入力してください..."
          />
        ) : (
          <div className="h-full overflow-y-auto p-6 prose prose-lg max-w-none">
            {content ? (
              <ReactMarkdown
                components={{
                  h1: ({node, ...props}) => <h1 className="text-3xl font-bold text-gray-900 mb-4" {...props} />,
                  h2: ({node, ...props}) => <h2 className="text-2xl font-semibold text-gray-800 mb-3 mt-6" {...props} />,
                  h3: ({node, ...props}) => <h3 className="text-xl font-semibold text-gray-800 mb-2 mt-5" {...props} />,
                  h4: ({node, ...props}) => <h4 className="text-lg font-semibold text-gray-800 mb-2 mt-4" {...props} />,
                  h5: ({node, ...props}) => <h5 className="text-base font-semibold text-gray-800 mb-2 mt-3" {...props} />,
                  p: ({node, ...props}) => <p className="mb-4 text-gray-700 leading-relaxed" {...props} />,
                  ul: ({node, ...props}) => <ul className="list-disc list-inside mb-4 space-y-1" {...props} />,
                  ol: ({node, ...props}) => <ol className="list-decimal list-inside mb-4 space-y-1" {...props} />,
                  li: ({node, ...props}) => <li className="text-gray-700" {...props} />,
                  strong: ({node, ...props}) => <strong className="font-semibold text-gray-900" {...props} />,
                  em: ({node, ...props}) => <em className="italic" {...props} />,
                  code: ({node, ...props}) => <code className="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono" {...props} />,
                  blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-600 mb-4" {...props} />,
                }}
              >
                {content}
              </ReactMarkdown>
            ) : (
              <p className="text-gray-500 italic">プレビューするコンテンツがありません</p>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-gray-200 px-6 py-3 bg-gray-50">
        <div className="flex justify-between items-center text-sm text-gray-500">
          <div>
            マークダウン形式で記事を編集できます。プレビューで確認してから保存してください。
          </div>
          <div>
            目標: 20,000文字以上 {wordCount >= 20000 && <span className="text-green-600">✓</span>}
          </div>
        </div>
      </div>
    </div>
  );
}