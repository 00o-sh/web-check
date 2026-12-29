import { XMLParser, XMLValidator } from 'fast-xml-parser';

/**
 * Parses XML into plain objects, with attributes under `$` and mixed text under `_`.
 * Every child element is an array, unless `explicitArray` is false,
 * in which case only the repeated elements are.
 */
export const parseXml = (xml, { explicitArray = true } = {}) => {
  const isValid = XMLValidator.validate(xml);
  if (isValid !== true) {
    throw new Error(`Invalid XML: ${isValid.err.msg} (line ${isValid.err.line})`);
  }
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
    attributesGroupName: '$',
    textNodeName: '_',
    ignoreDeclaration: true,
    parseTagValue: false,
    trimValues: false,
    htmlEntities: true,
    // Drop the whitespace between elements
    tagValueProcessor: (_name, value) => (value.trim() ? value : ''),
    parseAttributeValue: false,
    isArray: (_name, path, _isLeaf, isAttribute) => explicitArray && !isAttribute && path.includes('.'),
  });
  return parser.parse(xml);
};
