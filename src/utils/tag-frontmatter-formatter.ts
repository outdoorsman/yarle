/**
 * Tag frontmatter formatting utilities
 * - Converts tags to lowercase
 * - Wraps numeric-only tags in quotes to prevent YAML interpretation as numbers
 */

/**
 * Checks if a tag should be quoted (contains only numbers and periods)
 */
export const shouldQuoteTag = (tag: string): boolean => {
  // Check if tag contains only digits and periods
  return /^[\d.]+$/.test(tag);
};

/**
 * Formats a single tag for YAML frontmatter: converts to lowercase and quotes if needed
 */
export const formatTagForFrontmatter = (tag: string): string => {
  // Remove leading/trailing whitespace
  tag = tag.trim();
  
  // Convert to lowercase
  tag = tag.toLowerCase();
  
  // Quote if it contains only numbers and periods
  if (shouldQuoteTag(tag)) {
    // If already quoted, don't double-quote
    if (tag.startsWith('"') && tag.endsWith('"')) {
      return tag;
    }
    return `"${tag}"`;
  }
  
  return tag;
};
