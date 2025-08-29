import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { AIAnalyzer } from '@/lib/ai';

export async function POST(request: NextRequest) {
  try {
    const { cluster_id } = await request.json();

    if (!cluster_id) {
      return NextResponse.json({ error: 'Cluster ID is required' }, { status: 400 });
    }

    // Get cluster information
    const { data: cluster, error: clusterError } = await supabaseAdmin
      .from('topic_clusters')
      .select('*')
      .eq('id', cluster_id)
      .single();

    if (clusterError || !cluster) {
      return NextResponse.json({ error: 'Cluster not found' }, { status: 404 });
    }

    // Check if article already exists
    const { data: existingArticle } = await supabaseAdmin
      .from('articles')
      .select('id')
      .eq('cluster_id', cluster_id)
      .single();

    if (existingArticle) {
      return NextResponse.json({ error: 'Article already exists for this cluster' }, { status: 400 });
    }

    // Create article record with generating status
    const { data: article, error: articleError } = await supabaseAdmin
      .from('articles')
      .insert([
        {
          cluster_id: cluster_id,
          title: cluster.title,
          content: '',
          status: 'generating',
        }
      ])
      .select()
      .single();

    if (articleError || !article) {
      return NextResponse.json({ error: 'Failed to create article' }, { status: 500 });
    }

    // Start article generation in background
    generateArticleInBackground(article, cluster);

    return NextResponse.json({ 
      message: 'Article generation started successfully',
      article_id: article.id 
    });
  } catch (error) {
    console.error('Article generation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function generateArticleInBackground(article: any, cluster: any) {
  const analyzer = new AIAnalyzer();
  
  try {
    console.log(`Starting article generation for cluster: ${cluster.title}`);

    // Get related clusters for context
    const { data: relatedClusters } = await supabaseAdmin
      .from('topic_clusters')
      .select('*')
      .eq('site_id', cluster.site_id)
      .neq('id', cluster.id)
      .limit(5);

    // Generate article content
    const articleContent = await analyzer.generateArticle(
      cluster,
      relatedClusters || []
    );

    // Calculate word count (approximate)
    const wordCount = articleContent.split(/\s+/).length;

    // Update article with generated content
    await supabaseAdmin
      .from('articles')
      .update({
        content: articleContent,
        word_count: wordCount,
        status: 'completed',
      })
      .eq('id', article.id);

    console.log(`Article generation completed for cluster: ${cluster.title}. Word count: ${wordCount}`);
  } catch (error) {
    console.error('Background article generation error:', error);
    
    // Update article status to failed (keep as draft)
    await supabaseAdmin
      .from('articles')
      .update({
        status: 'draft',
        content: 'Error: Failed to generate article content. Please try again.',
      })
      .eq('id', article.id);
  }
}