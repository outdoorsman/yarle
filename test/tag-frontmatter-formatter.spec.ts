import assert from 'assert';
import { isFourDigitNumber, shouldQuoteTag, formatTagForFrontmatter } from '../src/utils/tag-frontmatter-formatter';

describe('Tag Frontmatter Formatting', () => {
    describe('isFourDigitNumber', () => {
        it('returns true for 4-digit numbers', () => {
            assert.strictEqual(isFourDigitNumber('2000'), true);
            assert.strictEqual(isFourDigitNumber('2023'), true);
            assert.strictEqual(isFourDigitNumber('1987'), true);
            assert.strictEqual(isFourDigitNumber('9999'), true);
        });

        it('returns false for non-4-digit numbers or tags with other characters', () => {
            assert.strictEqual(isFourDigitNumber('123'), false);
            assert.strictEqual(isFourDigitNumber('12'), false);
            assert.strictEqual(isFourDigitNumber('12345'), false);
            assert.strictEqual(isFourDigitNumber('2023.05'), false);
            assert.strictEqual(isFourDigitNumber('7.3l'), false);
            assert.strictEqual(isFourDigitNumber('123abc'), false);
            assert.strictEqual(isFourDigitNumber('v2'), false);
            assert.strictEqual(isFourDigitNumber('123-456'), false);
        });
    });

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
        it('prefixes 4-digit numbers with year-', () => {
            assert.strictEqual(formatTagForFrontmatter('2000'), 'year-2000');
            assert.strictEqual(formatTagForFrontmatter('2023'), 'year-2023');
            assert.strictEqual(formatTagForFrontmatter('1987'), 'year-1987');
            assert.strictEqual(formatTagForFrontmatter('9999'), 'year-9999');
        });

        it('does not prefix non-4-digit numbers', () => {
            assert.strictEqual(formatTagForFrontmatter('123'), '"123"');
            assert.strictEqual(formatTagForFrontmatter('12'), '"12"');
            assert.strictEqual(formatTagForFrontmatter('12345'), '"12345"');
        });

        it('does not prefix numeric tags that have periods or letters', () => {
            assert.strictEqual(formatTagForFrontmatter('2023.05'), '"2023_05"');
            assert.strictEqual(formatTagForFrontmatter('7.3l'), '"7_3l"');
            assert.strictEqual(formatTagForFrontmatter('123abc'), '"123abc"');
        });

        it('converts tags to lowercase', () => {
            assert.strictEqual(formatTagForFrontmatter('Technology'), 'technology');
            assert.strictEqual(formatTagForFrontmatter('Cloud-Computing'), 'cloud-computing');
            assert.strictEqual(formatTagForFrontmatter('AI'), 'ai');
        });

        it('quotes tags starting with digits and replaces periods (but not purely numeric)', () => {
            assert.strictEqual(formatTagForFrontmatter('1.2'), '"1_2"');
            assert.strictEqual(formatTagForFrontmatter('2023.05'), '"2023_05"');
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
