/**
 * Tag frontmatter formatting utilities
 * - Replaces periods with underscores (Obsidian doesn't support periods in tags)
 * - Converts tags to lowercase
 * - Wraps tags that start with digits in quotes (Obsidian doesn't support tags starting with numbers)
 */

/**
 * Checks if a tag should be quoted (starts with a digit)
 */
export const shouldQuoteTag = (tag: string): boolean => {
  // Check if tag starts with a digit (Obsidian doesn't allow tags starting with numbers)
  return /^\d/.test(tag);
};

/**
 * Formats a single tag for YAML frontmatter: replaces periods, converts to lowercase, and quotes if needed
 */
export const formatTagForFrontmatter = (tag: string): string => {
  // Remove leading/trailing whitespace
  tag = tag.trim();
  
  // Replace periods with underscores (Obsidian doesn't support periods in tags)
  tag = tag.replace(/\./g, '_');
  
  // Convert to lowercase
  tag = tag.toLowerCase();
  
  // Quote if it starts with a digit (Obsidian requirement)
  if (shouldQuoteTag(tag)) {
    // If already quoted, don't double-quote
    if (tag.startsWith('"') && tag.endsWith('"')) {
      return tag;
    }
    return `"${tag}"`;
  }
  
  return tag;
};
