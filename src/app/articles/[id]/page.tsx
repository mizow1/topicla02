'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Article } from '@/types';
import ArticleEditor from '@/components/articles/ArticleEditor';

export default function ArticlePage() {
  const params = useParams();
  const router = useRouter();
  const articleId = params.id as string;
  
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth');
        return;
      }

      // Get article with cluster and site information
      const { data: articleData, error } = await supabase
        .from('articles')
        .select(`
          *,
          topic_clusters!inner(
            *,
            sites!inner(
              user_id
            )
          )
        `)
        .eq('id', articleId)
        .single();

      if (error || !articleData || articleData.topic_clusters.sites.user_id !== user.id) {
        router.push('/dashboard');
        return;
      }

      setArticle(articleData);
      setLoading(false);
    };

    if (articleId) {
      fetchArticle();
    }
  }, [articleId, router]);

  const handleSave = async (content: string): Promise<boolean> => {
    if (!article) return false;

    const wordCount = content.split(/\s+/).length;
    
    const { error } = await supabase
      .from('articles')
      .update({
        content,
        word_count: wordCount,
      })
      .eq('id', article.id);

    if (!error) {
      setArticle({ ...article, content, word_count: wordCount });
      return true;
    }
    return false;
  };

  const handleExport = (format: 'markdown' | 'html') => {
    if (!article) return;

    let content = article.content;
    let fileName = `${article.title.replace(/[^a-zA-Z0-9]/g, '_')}.${format === 'markdown' ? 'md' : 'html'}`;
    let mimeType = format === 'markdown' ? 'text/markdown' : 'text/html';

    if (format === 'html') {
      // Convert markdown to basic HTML
      content = content
        .replace(/^# (.*$)/gm, '<h1>$1</h1>')
        .replace(/^## (.*$)/gm, '<h2>$1</h2>')
        .replace(/^### (.*$)/gm, '<h3>$1</h3>')
        .replace(/^#### (.*$)/gm, '<h4>$1</h4>')
        .replace(/^##### (.*$)/gm, '<h5>$1</h5>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/^\- (.*$)/gm, '<li>$1</li>')
        .replace(/(<li>[\s\S]*?<\/li>)/g, '<ul>$1</ul>')
        .replace(/^\d+\. (.*$)/gm, '<li>$1</li>')
        .replace(/\n\n/g, '</p><p>')
        .replace(/^(?!<[hu]|<li)/gm, '<p>')
        .replace(/$/g, '</p>');
      
      content = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${article.title}</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
    h1, h2, h3, h4, h5 { color: #333; }
    p { margin-bottom: 16px; }
  </style>
</head>
<body>
  ${content}
</body>
</html>`;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900">記事が見つかりません</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <button
                onClick={() => router.back()}
                className="mr-4 text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">{article.title}</h1>
                <p className="text-sm text-gray-500">
                  {article.word_count.toLocaleString()}文字 • 
                  {article.status === 'completed' ? '完成' : 
                   article.status === 'generating' ? '生成中' : '下書き'}
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handleExport('markdown')}
                className="px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50"
              >
                MD出力
              </button>
              <button
                onClick={() => handleExport('html')}
                className="px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50"
              >
                HTML出力
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6">
        <ArticleEditor
          article={article}
          onSave={handleSave}
        />
      </main>
    </div>
  );
}