import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { AIAnalyzer } from '@/lib/ai';

export async function POST(request: NextRequest) {
  try {
    const { siteId } = await request.json();

    if (!siteId) {
      return NextResponse.json({ error: 'Site ID is required' }, { status: 400 });
    }

    // Get site information
    const { data: site, error: siteError } = await supabaseAdmin
      .from('sites')
      .select('*')
      .eq('id', siteId)
      .single();

    if (siteError || !site) {
      return NextResponse.json({ error: 'Site not found' }, { status: 404 });
    }

    // Update site status to analyzing
    await supabaseAdmin
      .from('sites')
      .update({ analysis_status: 'analyzing' })
      .eq('id', siteId);

    // Start analysis in background
    analyzeSiteInBackground(site);

    return NextResponse.json({ message: 'Analysis started successfully' });
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function analyzeSiteInBackground(site: any) {
  const analyzer = new AIAnalyzer();
  
  try {
    console.log(`Starting analysis for site: ${site.url}`);

    // Get all site URLs content
    const { data: siteUrls } = await supabaseAdmin
      .from('site_urls')
      .select('content')
      .eq('site_id', site.id)
      .eq('crawl_status', 'completed')
      .not('content', 'is', null);

    if (!siteUrls || siteUrls.length === 0) {
      throw new Error('No content found for analysis');
    }

    const contents = siteUrls.map(url => url.content).filter((content): content is string => Boolean(content));
    
    // Analyze site content
    const siteAnalysis = await analyzer.analyzeSiteContent(contents);

    // Get existing clusters to avoid duplicates
    const { data: existingClusters } = await supabaseAdmin
      .from('topic_clusters')
      .select('*')
      .eq('site_id', site.id);

    // Generate topic clusters
    const clusterSuggestions = await analyzer.generateTopicClusters(
      siteAnalysis,
      existingClusters || []
    );

    // Save clusters to database
    const clustersToInsert: any[] = [];
    const pillarsByTitle = new Map<string, any>();

    // First, save pillar pages
    for (const suggestion of clusterSuggestions) {
      if (suggestion.type === 'pillar') {
        const clusterData = {
          site_id: site.id,
          name: suggestion.title.toLowerCase().replace(/\s+/g, '-'),
          type: suggestion.type,
          title: suggestion.title,
          meta_description: suggestion.meta_description,
          keywords: suggestion.keywords,
          tags: suggestion.tags,
          position: { x: Math.random() * 800, y: Math.random() * 600 },
        };
        
        clustersToInsert.push(clusterData);
        pillarsByTitle.set(suggestion.title, clusterData);
      }
    }

    // Save pillar pages first
    let insertedPillars: any[] = [];
    if (clustersToInsert.length > 0) {
      const { data: pillars } = await supabaseAdmin
        .from('topic_clusters')
        .insert(clustersToInsert)
        .select();
      
      insertedPillars = pillars || [];
    }

    // Create mapping of pillar titles to IDs
    const pillarTitleToId = new Map();
    insertedPillars.forEach((pillar, index) => {
      const originalTitle = clustersToInsert[index].title;
      pillarTitleToId.set(originalTitle, pillar.id);
    });

    // Now save cluster pages
    const clusterClustersToInsert = [];
    for (const suggestion of clusterSuggestions) {
      if (suggestion.type === 'cluster') {
        const parentId = (suggestion as any).parent_title ? 
          pillarTitleToId.get((suggestion as any).parent_title) : null;

        const clusterData = {
          site_id: site.id,
          name: suggestion.title.toLowerCase().replace(/\s+/g, '-'),
          type: suggestion.type,
          parent_id: parentId,
          title: suggestion.title,
          meta_description: suggestion.meta_description,
          keywords: suggestion.keywords,
          tags: suggestion.tags,
          position: { x: Math.random() * 800, y: Math.random() * 600 },
        };
        
        clusterClustersToInsert.push(clusterData);
      }
    }

    if (clusterClustersToInsert.length > 0) {
      await supabaseAdmin
        .from('topic_clusters')
        .insert(clusterClustersToInsert);
    }

    // Update site status to completed
    await supabaseAdmin
      .from('sites')
      .update({ analysis_status: 'completed' })
      .eq('id', site.id);

    console.log(`Analysis completed for site: ${site.url}. Generated ${clusterSuggestions.length} clusters.`);
  } catch (error) {
    console.error('Background analysis error:', error);
    
    // Update site status to failed
    await supabaseAdmin
      .from('sites')
      .update({ analysis_status: 'failed' })
      .eq('id', site.id);
  }
}