
import { ImageMeta } from '../types';

export const generateId = (): string => Math.random().toString(36).substring(2, 9);

export const processDroppedItem = async (
  item: DataTransferItem, 
  file?: File
): Promise<ImageMeta | null> => {
  let finalFile: File | null = file || null;
  let sourceType: ImageMeta['sourceType'] = 'file-drop';

  if (!finalFile && item.kind === 'file') {
    finalFile = item.getAsFile();
  } else if (item.kind === 'string' && item.type.match(/^text\/uri-list/)) {
    sourceType = 'web-drop';
    // handling URL drops is complex due to CORS, usually we rely on the browser
    // treating it as an img tag drag which often results in a file anyway if dragged from same browser
    // For this implementation, we focus on File objects which most drops resolve to.
  }

  if (!finalFile) return null;

  try {
    return await processFile(finalFile, sourceType);
  } catch (error) {
    console.warn(`Skipping invalid or unsupported file: ${finalFile.name}`, error);
    return null;
  }
};

export const processFile = (file: File, sourceType: ImageMeta['sourceType']): Promise<ImageMeta> => {
  return new Promise((resolve, reject) => {
    // Explicitly check for image MIME types
    if (!file.type.startsWith('image/')) {
      reject(new Error(`File '${file.name}' is not an image (Type: ${file.type || 'Unknown'}).`));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (!result || typeof result !== 'string') {
        reject(new Error(`Failed to read file data for '${file.name}'.`));
        return;
      }

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            reject(new Error("Canvas context failed"));
            return;
        }
        ctx.drawImage(img, 0, 0);
        
        // Convert to PNG
        const pngDataUrl = canvas.toDataURL('image/png');
        
        // Basic palette guess (simplification)
        const imageData = ctx.getImageData(0, 0, 1, 1).data;
        const palette = imageData[3] === 255 ? 'RGB' : 'RGBA'; // Very basic check

        const meta: ImageMeta = {
          id: generateId(),
          name: file.name,
          fileSize: file.size,
          width: img.width,
          height: img.height,
          colorPalette: palette,
          sourceType: sourceType,
          dataUrl: pngDataUrl,
          hasError: false
        };
        resolve(meta);
      };
      
      img.onerror = () => {
        reject(new Error(`Failed to decode image '${file.name}'. The file may be corrupted or an unsupported format.`));
      };
      
      img.src = result;
    };
    
    reader.onerror = () => {
      reject(new Error(`FileReader encountered an error reading '${file.name}'.`));
    };
    
    reader.readAsDataURL(file);
  });
};
