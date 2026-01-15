
export const sanitizeData = (data: any): any => {
  if (data === null || data === undefined) return data;
  
  if (typeof data === 'string') {
    if (data.length > 100) {
        // Heuristic: Base64/DataURIs usually have no spaces (except line breaks sometimes) or start with data:
        // Text prompts usually have spaces.
        // We also explicitly check common fields in the recursion, but for raw strings:
        const hasSpaces = data.includes(' ');
        const isDataUri = data.startsWith('data:');
        
        if (!hasSpaces || isDataUri) {
            return `<Encoded data (${data.length} chars)>`;
        }
    }
    return data;
  }
  
  if (Array.isArray(data)) {
    return data.map(item => sanitizeData(item));
  }
  
  if (typeof data === 'object') {
    const newData: any = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        // Specialized handling for known large fields to be safe
        if (['image', 'imageBytes', 'data', 'inlineData', 'bytes'].includes(key) && typeof data[key] === 'string' && data[key].length > 100) {
            newData[key] = `<Encoded data (${data[key].length} chars)>`;
        } else if (key === 'parts' && Array.isArray(data[key])) {
             newData[key] = data[key].map((part: any) => sanitizeData(part));
        } else {
            newData[key] = sanitizeData(data[key]);
        }
      }
    }
    return newData;
  }
  
  return data;
};

export const safeJSON = (data: any): string => {
    try {
        const sanitized = sanitizeData(data);
        return JSON.stringify(sanitized, null, 2);
    } catch (e) {
        return `Error sanitizing data: ${e}`;
    }
};
