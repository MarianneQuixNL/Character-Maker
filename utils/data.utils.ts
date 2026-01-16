
export interface DataNode {
  id: string;
  key: string;
  value?: any;
  type: 'object' | 'array' | 'primitive';
  children?: DataNode[];
}

export const parseJsonToNodes = (data: any, key: string = 'root'): DataNode => {
  const id = Math.random().toString(36).substring(2, 9);
  
  if (data === null) {
    return { id, key, value: 'null', type: 'primitive' };
  }
  
  if (Array.isArray(data)) {
    return {
      id,
      key,
      type: 'array',
      children: data.map((item, index) => parseJsonToNodes(item, `[${index}]`))
    };
  }
  
  if (typeof data === 'object') {
    return {
      id,
      key,
      type: 'object',
      children: Object.entries(data).map(([k, v]) => parseJsonToNodes(v, k))
    };
  }
  
  return { id, key, value: String(data), type: 'primitive' };
};

export const parseXmlToNodes = (xmlString: string): DataNode => {
  try {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, "text/xml");
    return elementToNode(xmlDoc.documentElement);
  } catch (e) {
    return { id: 'error', key: 'Error', value: 'Invalid XML', type: 'primitive' };
  }
};

const elementToNode = (el: Element): DataNode => {
  const id = Math.random().toString(36).substring(2, 9);
  const children: DataNode[] = [];
  
  // Attributes as children
  for (let i = 0; i < el.attributes.length; i++) {
    const attr = el.attributes[i];
    children.push({ id: id + i, key: `@${attr.name}`, value: attr.value, type: 'primitive' });
  }
  
  // Child elements
  for (let i = 0; i < el.children.length; i++) {
    children.push(elementToNode(el.children[i]));
  }
  
  // Text content if no child elements
  if (el.children.length === 0 && el.textContent) {
    return { id, key: el.tagName, value: el.textContent, type: 'primitive', children: children.length > 0 ? children : undefined };
  }
  
  return { id, key: el.tagName, type: 'object', children };
};
