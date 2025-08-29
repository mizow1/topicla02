import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { WebScraper } from '@/lib/scraper';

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

    // Start crawling in background
    crawlSiteInBackground(site);

    return NextResponse.json({ message: 'Crawling started successfully' });
  } catch (error) {
    console.error('Crawling error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function crawlSiteInBackground(site: any) {
  const scraper = new WebScraper();
  
  try {
    await scraper.initialize();
    
    console.log(`Starting crawl for site: ${site.url}`);
    const scrapedContent = await scraper.crawlSite(site.url, 30);

    // Save scraped URLs to database
    const urlsToInsert = scrapedContent.map(content => ({
      site_id: site.id,
      url: content.url,
      title: content.title,
      content: content.content,
      crawl_status: 'completed' as const,
    }));

    if (urlsToInsert.length > 0) {
      await supabaseAdmin
        .from('site_urls')
        .insert(urlsToInsert);
    }

    // Update site status to completed
    await supabaseAdmin
      .from('sites')
      .update({ analysis_status: 'completed' })
      .eq('id', site.id);

    console.log(`Crawling completed for site: ${site.url}. Found ${scrapedContent.length} pages.`);
  } catch (error) {
    console.error('Background crawling error:', error);
    
    // Update site status to failed
    await supabaseAdmin
      .from('sites')
      .update({ analysis_status: 'failed' })
      .eq('id', site.id);
  } finally {
    await scraper.close();
  }
}