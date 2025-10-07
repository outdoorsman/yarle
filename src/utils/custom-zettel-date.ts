import Moment from 'moment';
import { EvernoteNoteData } from '../models';

/**
 * Custom utility for handling Zettelkasten dates with special logic for notes
 * that have dates at the beginning of their titles.
 * 
 * If a note title starts with a date in format YYYY-MM-DD (e.g., "2025-01-01"),
 * that date will be used for the Zettelkasten ID and file creation date (set to midnight).
 * Otherwise, the default behavior (using note.created) is used.
 */

export interface CustomZettelDateResult {
  // The date to use for Zettelkasten ID
  zettelDate: Date;
  // Whether a custom date was extracted from the title
  isCustomDate: boolean;
  // The original date from the note
  originalDate: Date | string | undefined;
}

/**
 * Extracts date from note title if it starts with YYYY-MM-DD format.
 * Returns null if no date is found at the beginning of the title.
 */
export const extractDateFromTitle = (title: string | undefined): Date | null => {
  if (!title) {
    return null;
  }

  // Match YYYY-MM-DD at the start of the title
  // Supports variations like "2025-01-01", "2025-01-01 My Note", "2025-01-01: My Note", etc.
  const datePattern = /^(\d{4}-\d{2}-\d{2})/;
  const match = title.match(datePattern);

  if (!match) {
    return null;
  }

  const dateString = match[1];
  const parsedDate = Moment(dateString, 'YYYY-MM-DD', true);

  if (!parsedDate.isValid()) {
    return null;
  }

  // Set time to midnight (00:00:00)
  parsedDate.startOf('day');
  
  return parsedDate.toDate();
};

/**
 * Gets the appropriate date to use for Zettelkasten ID and file creation.
 * Checks if the note title starts with a date. If yes, uses that date (set to midnight).
 * Otherwise, uses the note's created date.
 */
export const getCustomZettelDate = (note: EvernoteNoteData): CustomZettelDateResult => {
  const titleDate = extractDateFromTitle(note.title);

  if (titleDate) {
    return {
      zettelDate: titleDate,
      isCustomDate: true,
      originalDate: note.created,
    };
  }

  // Use default behavior - note's created date
  const createdDate = note.created ? Moment(note.created).toDate() : new Date();
  
  return {
    zettelDate: createdDate,
    isCustomDate: false,
    originalDate: note.created,
  };
};

/**
 * Formats a date as a Zettelkasten ID (YYYYMMDDHHmmss format).
 * Includes seconds to allow for collision handling.
 */
export const formatAsZettelId = (date: Date): string => {
  return Moment(date).format('YYYYMMDDHHmmss');
};

/**
 * Parses a Zettelkasten ID back to a Date object.
 * Supports both 12-digit (YYYYMMDDHHmm) and 14-digit (YYYYMMDDHHmmss) formats.
 */
export const parseZettelId = (zettelId: string): Date | null => {
  let format = 'YYYYMMDDHHmmss';
  if (zettelId.length === 12) {
    format = 'YYYYMMDDHHmm';
  }
  const parsed = Moment(zettelId, format, true);
  return parsed.isValid() ? parsed.toDate() : null;
};

/**
 * Removes the date prefix (YYYY-MM-DD) from the beginning of a title.
 * Also removes the space or colon+space after the date if present.
 * Returns the original title if no date prefix is found.
 * 
 * Examples:
 * "2025-01-01 My Note" -> "My Note"
 * "2025-01-01: My Note" -> "My Note"
 * "2025-01-01" -> "" (empty string)
 * "My Note" -> "My Note" (unchanged)
 */
export const removeDatePrefixFromTitle = (title: string | undefined): string => {
  if (!title) {
    return '';
  }

  // Match YYYY-MM-DD at the start, optionally followed by space, colon+space, or dash+space
  const datePattern = /^(\d{4}-\d{2}-\d{2})(:?\s*-?\s*)?/;
  const titleWithoutDate = title.replace(datePattern, '');
  
  return titleWithoutDate.trim();
};
