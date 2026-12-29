import axios from 'axios';
import middleware from './_common/middleware.js';
import { parseHtml } from './_common/html.js';

const socialTagsHandler = async (url) => {
  
  // Check if url includes protocol
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'http://' + url;
  }
  
  try {
    const response = await axios.get(url);
    const html = response.data;
    const page = parseHtml(html);
    
    const metadata = {
      // Basic meta tags
      title: page.text('head title'),
      description: page.attr('meta[name="description"]', 'content'),
      keywords: page.attr('meta[name="keywords"]', 'content'),
      canonicalUrl: page.attr('link[rel="canonical"]', 'href'),

      // OpenGraph Protocol
      ogTitle: page.attr('meta[property="og:title"]', 'content'),
      ogType: page.attr('meta[property="og:type"]', 'content'),
      ogImage: page.attr('meta[property="og:image"]', 'content'),
      ogUrl: page.attr('meta[property="og:url"]', 'content'),
      ogDescription: page.attr('meta[property="og:description"]', 'content'),
      ogSiteName: page.attr('meta[property="og:site_name"]', 'content'),
      
      // Twitter Cards
      twitterCard: page.attr('meta[name="twitter:card"]', 'content'),
      twitterSite: page.attr('meta[name="twitter:site"]', 'content'),
      twitterCreator: page.attr('meta[name="twitter:creator"]', 'content'),
      twitterTitle: page.attr('meta[name="twitter:title"]', 'content'),
      twitterDescription: page.attr('meta[name="twitter:description"]', 'content'),
      twitterImage: page.attr('meta[name="twitter:image"]', 'content'),

      // Misc
      themeColor: page.attr('meta[name="theme-color"]', 'content'),
      robots: page.attr('meta[name="robots"]', 'content'),
      googlebot: page.attr('meta[name="googlebot"]', 'content'),
      generator: page.attr('meta[name="generator"]', 'content'),
      viewport: page.attr('meta[name="viewport"]', 'content'),
      author: page.attr('meta[name="author"]', 'content'),
      publisher: page.attr('link[rel="publisher"]', 'href'),
      favicon: page.attr('link[rel="icon"]', 'href')
    };

    if (Object.keys(metadata).length === 0) {
      return { skipped: 'No metadata found' };
    }
    return metadata;
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed fetching data' }),
    };
  }
};

export const handler = middleware(socialTagsHandler);
export default handler;
