import assert from 'assert';
import { shouldQuoteTag, formatTagForFrontmatter } from '../src/utils/tag-frontmatter-formatter';

describe('Tag Frontmatter Formatting', () => {
    describe('shouldQuoteTag', () => {
        it('returns true for numeric tags', () => {
            assert.strictEqual(shouldQuoteTag('123'), true);
            assert.strictEqual(shouldQuoteTag('1.2'), true);
            assert.strictEqual(shouldQuoteTag('2023.05'), true);
            assert.strictEqual(shouldQuoteTag('1.2.3'), true);
        });

        it('returns false for non-numeric tags', () => {
            assert.strictEqual(shouldQuoteTag('technology'), false);
            assert.strictEqual(shouldQuoteTag('cloud-computing'), false);
            assert.strictEqual(shouldQuoteTag('123abc'), false);
            assert.strictEqual(shouldQuoteTag('abc123'), false);
            assert.strictEqual(shouldQuoteTag('v1.2'), false);
        });
    });

    describe('formatTagForFrontmatter', () => {
        it('converts tags to lowercase', () => {
            assert.strictEqual(formatTagForFrontmatter('Technology'), 'technology');
            assert.strictEqual(formatTagForFrontmatter('Cloud-Computing'), 'cloud-computing');
            assert.strictEqual(formatTagForFrontmatter('AI'), 'ai');
        });

        it('quotes numeric tags', () => {
            assert.strictEqual(formatTagForFrontmatter('1.2'), '"1.2"');
            assert.strictEqual(formatTagForFrontmatter('2023.05'), '"2023.05"');
            assert.strictEqual(formatTagForFrontmatter('123'), '"123"');
            assert.strictEqual(formatTagForFrontmatter('1.2.3'), '"1.2.3"');
        });

        it('combines lowercase and quoting for numeric tags', () => {
            assert.strictEqual(formatTagForFrontmatter('1.2'), '"1.2"');
            assert.strictEqual(formatTagForFrontmatter('456'), '"456"');
        });

        it('does not double-quote already quoted tags', () => {
            assert.strictEqual(formatTagForFrontmatter('"1.2"'), '"1.2"');
            assert.strictEqual(formatTagForFrontmatter('"2.3"'), '"2.3"');
        });

        it('handles mixed alphanumeric tags without quoting', () => {
            assert.strictEqual(formatTagForFrontmatter('Project123'), 'project123');
            assert.strictEqual(formatTagForFrontmatter('v2.0'), 'v2.0');
            assert.strictEqual(formatTagForFrontmatter('backend-api'), 'backend-api');
        });

        it('trims whitespace', () => {
            assert.strictEqual(formatTagForFrontmatter('  Technology  '), 'technology');
            assert.strictEqual(formatTagForFrontmatter(' 1.2 '), '"1.2"');
        });
    });
});
