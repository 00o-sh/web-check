import { parse } from 'parse5';
import { adapter } from 'parse5-htmlparser2-tree-adapter';
import { selectAll, selectOne } from 'css-select';
import { getAttributeValue, textContent } from 'domutils';

/**
 * Parses a HTML page the way a browser would (no scripts run, and noscript content is ignored),
 * and returns helpers to look things up in it with CSS selectors
 */
export const parseHtml = (html) => {
  const document = parse(String(html), { treeAdapter: adapter, scriptingEnabled: true });
  return {
    // The value of an attribute, for every matching element
    attrs: (selector, name) => selectAll(selector, document)
      .map((element) => getAttributeValue(element, name)),
    // The value of an attribute, for the first matching element
    attr: (selector, name) => {
      const element = selectOne(selector, document);
      return element ? getAttributeValue(element, name) : undefined;
    },
    // The combined text of all matching elements
    text: (selector) => selectAll(selector, document).map((element) => textContent(element)).join(''),
  };
};
