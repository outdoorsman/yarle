// Custom table rule to fix Evernote table imports
// Evernote tables don't have thead/th elements, so we treat the first row as the header

const indexOf = Array.prototype.indexOf;
const every = Array.prototype.every;

interface TurndownNode {
  nodeName: string;
  childNodes: any;
  rows?: any[];
  parentNode: any;
  previousSibling?: any;
  firstChild?: any;
  getAttribute?: (attr: string) => string | null;
  textContent?: string;
}

export const tableRule = {
  filter: (node: TurndownNode) => {
    return node.nodeName === 'TABLE';
  },

  replacement: (content: string, node: TurndownNode) => {
    if (tableShouldBeSkipped(node)) { return content; }

    // Ensure there are no blank lines
    content = content.replace(/\n+/g, '\n');

    // Check if we already have a proper header (second line is divider)
    const lines = content.trim().split('\n');
    const secondLineIsDivider = lines.length >= 2 && lines[1].indexOf('| ---') === 0;

    // If we don't have a divider in the second line, the GFM plugin added an empty header
    // We need to remove it and treat the first data row as the header
    if (!secondLineIsDivider && lines.length >= 3) {
      // Check if first line is empty header (all spaces between pipes)
      const firstLineIsEmpty = /^\|\s+\|(\s+\|)*$/.test(lines[0]);
      
      if (firstLineIsEmpty) {
        // Remove the empty header and divider, reconstruct with first data row as header
        const emptyHeaderLines = 2; // empty header + divider
        const dataLines = lines.slice(emptyHeaderLines);
        
        if (dataLines.length > 0) {
          // First data row becomes the header
          const headerRow = dataLines[0];
          
          // Count columns from the header row
          const columnCount = (headerRow.match(/\|/g) || []).length - 1;
          
          // Create the divider row
          const dividerRow = '|' + ' --- |'.repeat(columnCount);
          
          // Reconstruct content: header + divider + remaining rows
          const newLines = [headerRow, dividerRow, ...dataLines.slice(1)];
          content = '\n' + newLines.join('\n');
        }
      }
    }

    return '\n\n' + content + '\n\n';
  },
};

export const tableCellRule = {
  filter: ['th', 'td'],
  replacement: (content: string, node: TurndownNode) => {
    const parentTable = nodeParentTable(node);
    if (tableShouldBeSkipped(parentTable)) { return content; }
    
    // Check if this cell is in the first row (header row)
    const parentRow = node.parentNode;
    const isFirstRowOfTable = parentTable && 
                              parentTable.rows && 
                              parentTable.rows.length > 0 && 
                              parentTable.rows[0] === parentRow;
    
    // Remove bold formatting from header cells since markdown headers are already bold
    if (isFirstRowOfTable) {
      // Remove markdown bold syntax: **text** or __text__
      content = content.replace(/\*\*(.+?)\*\*/g, '$1').replace(/__(.+?)__/g, '$1');
    }
    
    return cell(content, node);
  },
};

export const tableRowRule = {
  filter: 'tr',
  replacement: (content: string, node: TurndownNode) => {
    const parentTable = nodeParentTable(node);
    if (tableShouldBeSkipped(parentTable)) { return content; }

    let borderCells = '';
    const alignMap: { [key: string]: string } = { left: ':--', right: '--:', center: ':-:' };

    // Check if this is a heading row (in thead, first row with all th elements, OR first row of table with td elements)
    // The last case handles Evernote tables which use td for everything
    const isFirstRowOfTable = parentTable && 
                              parentTable.rows && 
                              parentTable.rows.length > 0 && 
                              parentTable.rows[0] === node;
    
    if (isHeadingRow(node) || (isFirstRowOfTable && !isHeadingRow(node))) {
      const colCount = tableColCount(parentTable);
      for (let i = 0; i < colCount; i++) {
        const childNode = i < node.childNodes.length ? node.childNodes[i] : null;
        let border = '---';
        const align = childNode ? (childNode.getAttribute?.('align') || '').toLowerCase() : '';

        if (align) { border = alignMap[align] || border; }

        if (childNode) {
          borderCells += cell(border, node.childNodes[i], i);
        } else {
          borderCells += cell(border, null, i);
        }
      }
    }
    return '\n' + content + (borderCells ? '\n' + borderCells : '');
  },
};

export const tableSectionRule = {
  filter: ['thead', 'tbody', 'tfoot'],
  replacement: (content: string) => {
    return content;
  },
};

// Helper functions (adapted from joplin-turndown-plugin-gfm)

function isHeadingRow(tr: TurndownNode): boolean {
  const parentNode = tr.parentNode;
  return (
    parentNode.nodeName === 'THEAD' ||
    (
      parentNode.firstChild === tr &&
      (parentNode.nodeName === 'TABLE' || isFirstTbody(parentNode)) &&
      every.call(tr.childNodes, (n: TurndownNode) => n.nodeName === 'TH')
    )
  );
}

function isFirstTbody(element: TurndownNode): boolean {
  const previousSibling = element.previousSibling;
  return (
    element.nodeName === 'TBODY' && (
      !previousSibling ||
      (
        previousSibling.nodeName === 'THEAD' &&
        /^\s*$/i.test(previousSibling.textContent || '')
      )
    )
  );
}

function cell(content: string, node: TurndownNode | null = null, index: number | null = null): string {
  if (index === null && node) {
    index = indexOf.call(node.parentNode.childNodes, node);
  }
  let prefix = ' ';
  if (index === 0) { prefix = '| '; }
  
  let filteredContent = content.trim().replace(/\n\r/g, '<br>').replace(/\n/g, '<br>');
  filteredContent = filteredContent.replace(/\|+/g, '\\|');
  while (filteredContent.length < 3) { filteredContent += ' '; }
  
  if (node && node.getAttribute) {
    filteredContent = handleColSpan(filteredContent, node, ' ');
  }
  
  return prefix + filteredContent + ' |';
}

function nodeContainsTable(node: TurndownNode): boolean {
  if (!node.childNodes) { return false; }

  for (let i = 0; i < node.childNodes.length; i++) {
    const child = node.childNodes[i];
    if (child.nodeName === 'TABLE') { return true; }
    if (nodeContainsTable(child)) { return true; }
  }
  return false;
}

function tableShouldBeSkipped(tableNode: TurndownNode | null): boolean {
  if (!tableNode) { return true; }
  if (!tableNode.rows) { return true; }
  if (tableNode.rows.length === 1 && tableNode.rows[0].childNodes.length <= 1) { return true; }
  if (nodeContainsTable(tableNode)) { return true; }
  return false;
}

function nodeParentTable(node: TurndownNode): TurndownNode | null {
  let parent = node.parentNode;
  while (parent && parent.nodeName !== 'TABLE') {
    parent = parent.parentNode;
  }
  return parent;
}

function handleColSpan(content: string, node: TurndownNode, emptyChar: string): string {
  const colspan = parseInt(node.getAttribute?.('colspan') || '1', 10);
  for (let i = 1; i < colspan; i++) {
    content += ' | ' + emptyChar.repeat(3);
  }
  return content;
}

function tableColCount(node: TurndownNode): number {
  let maxColCount = 0;
  if (!node.rows) { return 0; }
  
  for (let i = 0; i < node.rows.length; i++) {
    const row = node.rows[i];
    const colCount = row.childNodes.length;
    if (colCount > maxColCount) { maxColCount = colCount; }
  }
  return maxColCount;
}
