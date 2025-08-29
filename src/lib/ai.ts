import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface SiteAnalysis {
  overview: string;
  mainTopics: string[];
  seoRecommendations: string[];
  contentGaps: string[];
}

export interface TopicClusterSuggestion {
  type: 'pillar' | 'cluster';
  title: string;
  meta_description: string;
  keywords: string[];
  tags: string[];
  parent_id?: string;
}

export class AIAnalyzer {
  async analyzeSiteContent(contents: string[]): Promise<SiteAnalysis> {
    const combinedContent = contents.join('\n\n').substring(0, 15000);

    const prompt = `
以下のWebサイトのコンテンツを分析して、SEO改善のための戦略的な提案を行ってください。

コンテンツ:
${combinedContent}

以下の形式でJSONレスポンスを返してください：
{
  "overview": "サイトの概要説明",
  "mainTopics": ["主要なトピック1", "主要なトピック2", ...],
  "seoRecommendations": ["SEO改善提案1", "SEO改善提案2", ...],
  "contentGaps": ["不足しているコンテンツ1", "不足しているコンテンツ2", ...]
}

すべての値は日本語で回答してください。
`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'あなたはSEOとコンテンツマーケティングの専門家です。Webサイトのコンテンツを分析し、SEO改善のための具体的で実行可能な提案を行います。'
          },
          { role: 'user', content: prompt }
        ],
        max_tokens: 2000,
        temperature: 0.7,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      return JSON.parse(content) as SiteAnalysis;
    } catch (error) {
      console.error('AI analysis error:', error);
      throw new Error('Failed to analyze site content');
    }
  }

  async generateTopicClusters(
    siteAnalysis: SiteAnalysis,
    existingClusters: any[] = []
  ): Promise<TopicClusterSuggestion[]> {
    const existingTitles = existingClusters.map(c => c.title);
    
    const prompt = `
以下のサイト分析結果を基に、トピッククラスター理論に基づいたピラーページとクラスターページの構成を提案してください。

サイト分析結果:
概要: ${siteAnalysis.overview}
主要トピック: ${siteAnalysis.mainTopics.join(', ')}
SEO改善提案: ${siteAnalysis.seoRecommendations.join(', ')}
コンテンツギャップ: ${siteAnalysis.contentGaps.join(', ')}

既存のクラスター: ${existingTitles.join(', ')}

以下のルールに従って提案してください：
1. まず1-2個のピラーページを提案
2. 各ピラーページに対して3-5個のクラスターページを提案
3. 既存のクラスターと重複しない内容にする
4. SEOに効果的なキーワードを含める

以下の形式でJSONレスポンスを返してください：
[
  {
    "type": "pillar",
    "title": "ピラーページタイトル",
    "meta_description": "メタディスクリプション（120文字以内）",
    "keywords": ["キーワード1", "キーワード2", ...],
    "tags": ["タグ1", "タグ2", ...]
  },
  {
    "type": "cluster",
    "title": "クラスターページタイトル",
    "meta_description": "メタディスクリプション（120文字以内）",
    "keywords": ["キーワード1", "キーワード2", ...],
    "tags": ["タグ1", "タグ2", ...],
    "parent_title": "親ピラーページのタイトル"
  }
]

すべての値は日本語で回答してください。
`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'あなたはSEOとトピッククラスター理論の専門家です。効果的なコンテンツ戦略を提案し、検索エンジンに評価される構造を作成します。'
          },
          { role: 'user', content: prompt }
        ],
        max_tokens: 3000,
        temperature: 0.7,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      return JSON.parse(content) as TopicClusterSuggestion[];
    } catch (error) {
      console.error('Topic cluster generation error:', error);
      throw new Error('Failed to generate topic clusters');
    }
  }

  async generateArticle(
    cluster: any,
    relatedClusters: any[] = []
  ): Promise<string> {
    const prompt = `
以下のクラスター情報に基づいて、2万文字以上の高品質なSEO記事をマークダウン形式で作成してください。

クラスター情報:
タイトル: ${cluster.title}
メタディスクリプション: ${cluster.meta_description}
キーワード: ${cluster.keywords.join(', ')}
タグ: ${cluster.tags.join(', ')}

関連クラスター: ${relatedClusters.map(c => c.title).join(', ')}

記事作成の要件:
1. SEOに最適化された構造（H1, H2, H3, H4, H5を適切に使用）
2. 対象キーワードを自然に含める
3. 読者の検索意図を満たす包括的な内容
4. 内部リンクの機会を示す（関連クラスターへの言及）
5. 実用的で具体的な情報を提供
6. 2万文字以上の詳細な記事

以下のマークダウン形式で出力してください：
- # (H1): メインタイトル
- ## (H2): 主要セクション
- ### (H3): サブセクション
- #### (H4): 詳細セクション
- **太字**: 重要なポイント
- - リスト項目
- 1. 番号付きリスト

記事は日本語で作成してください。
`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'あなたは経験豊富なSEOライターです。検索エンジンに評価され、読者にとって価値のある高品質な記事を作成します。指定された文字数要件を必ず満たしてください。'
          },
          { role: 'user', content: prompt }
        ],
        max_tokens: 4000,
        temperature: 0.7,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      return content;
    } catch (error) {
      console.error('Article generation error:', error);
      throw new Error('Failed to generate article');
    }
  }
}