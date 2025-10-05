import assert from 'assert';
import { shouldQuoteTag, formatTagForFrontmatter } from '../src/utils/tag-frontmatter-formatter';

describe('Tag Frontmatter Formatting', () => {
    describe('shouldQuoteTag', () => {
        it('returns true for tags starting with digits', () => {
            assert.strictEqual(shouldQuoteTag('123'), true);
            assert.strictEqual(shouldQuoteTag('1_2'), true);
            assert.strictEqual(shouldQuoteTag('2023_05'), true);
            assert.strictEqual(shouldQuoteTag('1_2_3'), true);
            assert.strictEqual(shouldQuoteTag('7_3l'), true);
            assert.strictEqual(shouldQuoteTag('123abc'), true);
        });

        it('returns false for tags not starting with digits', () => {
            assert.strictEqual(shouldQuoteTag('technology'), false);
            assert.strictEqual(shouldQuoteTag('cloud-computing'), false);
            assert.strictEqual(shouldQuoteTag('abc123'), false);
            assert.strictEqual(shouldQuoteTag('v1_2'), false);
        });
    });

    describe('formatTagForFrontmatter', () => {
        it('converts tags to lowercase', () => {
            assert.strictEqual(formatTagForFrontmatter('Technology'), 'technology');
            assert.strictEqual(formatTagForFrontmatter('Cloud-Computing'), 'cloud-computing');
            assert.strictEqual(formatTagForFrontmatter('AI'), 'ai');
        });

        it('quotes tags starting with digits and replaces periods', () => {
            assert.strictEqual(formatTagForFrontmatter('1.2'), '"1_2"');
            assert.strictEqual(formatTagForFrontmatter('2023.05'), '"2023_05"');
            assert.strictEqual(formatTagForFrontmatter('123'), '"123"');
            assert.strictEqual(formatTagForFrontmatter('1.2.3'), '"1_2_3"');
            assert.strictEqual(formatTagForFrontmatter('7.3l'), '"7_3l"');
            assert.strictEqual(formatTagForFrontmatter('7.3L'), '"7_3l"');
            assert.strictEqual(formatTagForFrontmatter('123abc'), '"123abc"');
            assert.strictEqual(formatTagForFrontmatter('70.3-123'), '"70_3-123"');
        });

        it('replaces periods in all tags', () => {
            assert.strictEqual(formatTagForFrontmatter('v1.2'), 'v1_2');
            assert.strictEqual(formatTagForFrontmatter('version.2.0'), 'version_2_0');
            assert.strictEqual(formatTagForFrontmatter('node.js'), 'node_js');
        });

        it('does not double-quote already quoted tags', () => {
            assert.strictEqual(formatTagForFrontmatter('"1.2"'), '"1.2"');
            assert.strictEqual(formatTagForFrontmatter('"2.3"'), '"2.3"');
        });

        it('handles mixed alphanumeric tags without quoting but replaces periods', () => {
            assert.strictEqual(formatTagForFrontmatter('Project123'), 'project123');
            assert.strictEqual(formatTagForFrontmatter('v2.0'), 'v2_0');
            assert.strictEqual(formatTagForFrontmatter('backend-api'), 'backend-api');
        });

        it('trims whitespace and replaces periods', () => {
            assert.strictEqual(formatTagForFrontmatter('  Technology  '), 'technology');
            assert.strictEqual(formatTagForFrontmatter(' 1.2 '), '"1_2"');
        });
    });
});
