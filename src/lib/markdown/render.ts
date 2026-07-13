/**
 * Markdown Rendering Pipeline
 * Converts Markdown to HTML with safe sanitization
 * Allows only safe formatting tags: <p>, <strong>, <em>, <ul>, <li>, <h2>, <h3>, <blockquote>
 */

/**
 * Allowed HTML tags for product descriptions
 */
const ALLOWED_TAGS = [
  'p',
  'strong',
  'em',
  'u',
  'br',
  'ul',
  'ol',
  'li',
  'h2',
  'h3',
  'h4',
  'blockquote',
  'a',
  'code',
  'pre',
];

/**
 * Allowed HTML attributes
 */
const ALLOWED_ATTRIBUTES: Record<string, string[]> = {
  a: ['href', 'title', 'target', 'rel'],
  code: ['class'],
  pre: ['class'],
};

/**
 * Sanitize HTML by removing unsafe tags and attributes
 * Only allows safe formatting tags
 */
export function sanitizeHtml(html: string): string {
  if (!html) return '';

  // 1. Remove script tags, style tags, and style sheets completely
  let sanitized = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');

  // 2. Pre-filter common obfuscation patterns
  sanitized = sanitized
    .replace(/javascript:/gi, '')
    .replace(/vbscript:/gi, '');

  // 3. Simple tag allowlist implementation with safe reconstruction
  const tagPattern = /<\/?([a-z][a-z0-9]*)\b[^>]*>/gi;
  const attrRegex = /([a-zA-Z0-9:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|`([^`]*)`|([^\s/>]+))/g;
  
  sanitized = sanitized.replace(tagPattern, (match, tagName) => {
    const lowerTag = tagName.toLowerCase();
    
    // Allow closing tags for allowed tags
    if (match.startsWith('</')) {
      return ALLOWED_TAGS.includes(lowerTag) ? `</${lowerTag}>` : '';
    }
    
    // Allow opening tags for allowed tags (rebuilt from scratch for absolute safety)
    if (ALLOWED_TAGS.includes(lowerTag)) {
      const allowedAttrs = ALLOWED_ATTRIBUTES[lowerTag] || [];
      const cleanAttrs: string[] = [];
      let attrMatch;
      
      // Reset index before matching attributes in this specific tag
      attrRegex.lastIndex = 0;

      while ((attrMatch = attrRegex.exec(match)) !== null) {
        if (!attrMatch || !attrMatch[1]) continue;
        const name = attrMatch[1].toLowerCase();
        const value = attrMatch[2] || attrMatch[3] || attrMatch[4] || attrMatch[5] || '';

        if (allowedAttrs.includes(name)) {
          // Additional safety checks for URLs (href or src)
          if (name === 'href' || name === 'src') {
            // Strip all whitespace and control characters from value for checking scheme
            const cleanVal = value.replace(/[\s\x00-\x1F\x7F-\x9F]/g, '').toLowerCase();
            // Block javascript:, data:, vbscript:, and hex/html entity bypasses
            if (
              cleanVal.includes('javascript:') ||
              cleanVal.includes('data:') ||
              cleanVal.includes('vbscript:') ||
              cleanVal.includes('&#')
            ) {
              continue;
            }
          }

          let formattedAttr = `${name}="${value.replace(/"/g, '&quot;')}"`;

          // Additional security configuration: rel="noopener noreferrer" for external links
          if (name === 'href' && value.trim().startsWith('http')) {
            formattedAttr += ' rel="noopener noreferrer"';
          }

          cleanAttrs.push(formattedAttr);
        }
      }
      
      const attrsStr = cleanAttrs.length > 0 ? ' ' + cleanAttrs.join(' ') : '';
      return `<${lowerTag}${attrsStr}>`;
    }
    
    return '';
  });

  return sanitized.trim();
}

/**
 * Convert Markdown to HTML
 * Supports basic Markdown syntax
 */
export function markdownToHtml(markdown: string): string {
  if (!markdown) return '';

  let html = markdown;

  // Headers
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');

  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');

  // Italic
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  html = html.replace(/_(.*?)_/g, '<em>$1</em>');

  // Links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  // Unordered lists
  html = html.replace(/^\* (.*$)/gim, '<li>$1</li>');
  html = html.replace(/^- (.*$)/gim, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');

  // Ordered lists
  html = html.replace(/^\d+\. (.*$)/gim, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/s, (match) => {
    if (!match.includes('<ul>')) {
      return '<ol>' + match + '</ol>';
    }
    return match;
  });

  // Blockquotes
  html = html.replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>');

  // Code blocks
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Line breaks
  html = html.replace(/\n\n/g, '</p><p>');
  html = html.replace(/\n/g, '<br>');

  // Wrap in paragraphs if not already wrapped
  if (!html.startsWith('<')) {
    html = '<p>' + html + '</p>';
  }

  // Clean up empty paragraphs
  html = html.replace(/<p><\/p>/g, '');
  html = html.replace(/<p>(<[^>]+>)/g, '$1');
  html = html.replace(/(<\/[^>]+>)<\/p>/g, '$1');

  return html;
}

/**
 * Render Markdown description to safe HTML
 * Combines markdown conversion and HTML sanitization
 */
export function renderMarkdownDescription(markdown: string | null | undefined): string {
  if (!markdown) return '';

  // Check if content is already HTML
  const hasHtmlTags = /<[^>]+>/.test(markdown);
  
  if (hasHtmlTags) {
    // If already HTML, just sanitize it
    return sanitizeHtml(markdown);
  }

  // Convert Markdown to HTML
  const html = markdownToHtml(markdown);
  
  // Sanitize the HTML
  return sanitizeHtml(html);
}

/**
 * Generate excerpt from description
 * Strips HTML/Markdown and returns plain text excerpt (160-240 chars)
 */
export function generateExcerpt(description: string | null | undefined, maxLength: number = 200): string {
  if (!description) return '';

  // First, strip all HTML tags completely (most important step)
  let text = description.replace(/<[^>]+>/g, '');

  // Remove Markdown syntax
  text = text
    .replace(/^#+\s+/gm, '') // Headers
    .replace(/\*\*(.*?)\*\*/g, '$1') // Bold
    .replace(/\*(.*?)\*/g, '$1') // Italic
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Links
    .replace(/`([^`]+)`/g, '$1') // Code
    .replace(/```[\s\S]*?```/g, '') // Code blocks
    .replace(/^[-*+]\s+/gm, '') // List items
    .replace(/^\d+\.\s+/gm, '') // Ordered list items
    .replace(/^>\s+/gm, '') // Blockquotes
    .replace(/\n+/g, ' ') // Newlines to spaces
    .replace(/\s+/g, ' ') // Collapse multiple spaces
    .trim();

  // Decode HTML entities
  text = text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&[a-zA-Z]+;/g, '') // Remove other HTML entities
    .replace(/\s+/g, ' ') // Collapse spaces again after entity replacement
    .trim();

  // Truncate to maxLength
  if (text.length > maxLength) {
    text = text.substring(0, maxLength).trim();
    // Try to cut at word boundary
    const lastSpace = text.lastIndexOf(' ');
    if (lastSpace > maxLength * 0.8) {
      text = text.substring(0, lastSpace);
    }
    text += '...';
  }

  return text;
}



