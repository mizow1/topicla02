import puppeteer from 'puppeteer';
import * as cheerio from 'cheerio';

export interface ScrapedContent {
  url: string;
  title: string;
  content: string;
  links: string[];
}

export class WebScraper {
  private browser: any = null;

  async initialize() {
    this.browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  async scrapeUrl(url: string): Promise<ScrapedContent> {
    if (!this.browser) {
      await this.initialize();
    }

    const page = await this.browser.newPage();
    
    try {
      await page.goto(url, { 
        waitUntil: 'networkidle2',
        timeout: 30000 
      });

      const html = await page.content();
      const $ = cheerio.load(html);

      // Extract title
      const title = $('title').text().trim() || 
                   $('h1').first().text().trim() || 
                   'No Title';

      // Extract main content
      const content = this.extractContent($);

      // Extract internal links
      const links = this.extractLinks($, url);

      return {
        url,
        title,
        content,
        links,
      };
    } catch (error) {
      console.error(`Failed to scrape ${url}:`, error);
      throw new Error(`Failed to scrape ${url}`);
    } finally {
      await page.close();
    }
  }

  private extractContent($: any): string {
    // Remove unwanted elements
    $('script, style, nav, header, footer, aside, .sidebar, .menu').remove();

    // Try to find main content area
    let content = '';
    
    const mainSelectors = [
      'main',
      'article',
      '.content',
      '.main-content',
      '#content',
      '.post-content',
      '.entry-content',
    ];

    for (const selector of mainSelectors) {
      const element = $(selector).first();
      if (element.length > 0 && element.text().trim().length > 100) {
        content = element.text().trim();
        break;
      }
    }

    // Fallback to body content
    if (!content) {
      $('body').find('script, style, nav, header, footer').remove();
      content = $('body').text().trim();
    }

    // Clean up whitespace
    content = content.replace(/\s+/g, ' ').trim();

    // Limit content length
    return content.substring(0, 10000);
  }

  private extractLinks($: any, baseUrl: string): string[] {
    const links: string[] = [];
    const baseDomain = new URL(baseUrl).origin;

    $('a[href]').each((_: any, element: any) => {
      const href = $(element).attr('href');
      if (!href) return;

      try {
        const absoluteUrl = new URL(href, baseUrl).href;
        const urlObj = new URL(absoluteUrl);

        // Only include links from the same domain
        if (urlObj.origin === baseDomain) {
          // Exclude common non-content URLs
          const excludePatterns = [
            '/wp-admin/',
            '/admin/',
            '/login/',
            '/register/',
            '/search/',
            '/tag/',
            '/category/',
            '.pdf',
            '.doc',
            '.zip',
            '.jpg',
            '.jpeg',
            '.png',
            '.gif',
            '.css',
            '.js',
            '#',
            'mailto:',
            'tel:',
          ];

          const shouldExclude = excludePatterns.some(pattern => 
            absoluteUrl.toLowerCase().includes(pattern)
          );

          if (!shouldExclude && !links.includes(absoluteUrl)) {
            links.push(absoluteUrl);
          }
        }
      } catch (error) {
        // Invalid URL, skip
      }
    });

    return links.slice(0, 100); // Limit number of links
  }

  async crawlSite(baseUrl: string, maxPages: number = 50): Promise<ScrapedContent[]> {
    const visited = new Set<string>();
    const toVisit = [baseUrl];
    const results: ScrapedContent[] = [];

    const baseDomain = new URL(baseUrl).origin;
    const basePath = new URL(baseUrl).pathname;

    while (toVisit.length > 0 && visited.size < maxPages) {
      const currentUrl = toVisit.shift()!;
      
      if (visited.has(currentUrl)) continue;
      
      // Only crawl URLs in the same directory or subdirectories
      const currentPath = new URL(currentUrl).pathname;
      if (!currentPath.startsWith(basePath)) continue;

      visited.add(currentUrl);

      try {
        console.log(`Crawling: ${currentUrl}`);
        const content = await this.scrapeUrl(currentUrl);
        results.push(content);

        // Add new links to the queue
        for (const link of content.links) {
          if (!visited.has(link) && !toVisit.includes(link)) {
            const linkPath = new URL(link).pathname;
            // Only add links that are in the same directory or subdirectories
            if (linkPath.startsWith(basePath)) {
              toVisit.push(link);
            }
          }
        }

        // Add delay to be respectful
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Failed to crawl ${currentUrl}:`, error);
      }
    }

    return results;
  }
}