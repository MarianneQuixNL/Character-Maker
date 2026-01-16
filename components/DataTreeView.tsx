
import React, { useState } from 'react';
import { DataNode, parseJsonToNodes, parseXmlToNodes } from '../utils/data.utils';

interface Props {
  data: any;
  format: 'json' | 'xml';
}

const DataTreeView: React.FC<Props> = ({ data, format }) => {
  const nodes = React.useMemo(() => {
    if (!data) return null;
    if (format === 'json') {
      try {
        const obj = typeof data === 'string' ? JSON.parse(data) : data;
        return parseJsonToNodes(obj);
      } catch (e) {
        return parseJsonToNodes({ error: "Invalid JSON Data" });
      }
    } else {
      return parseXmlToNodes(data);
    }
  }, [data, format]);

  if (!nodes) return <div className="p-4 text-gray-500 italic">No data to display.</div>;

  return (
    <div className="font-mono text-sm overflow-auto h-full bg-white p-4 rounded-lg border border-gray-200">
      <TreeNode node={nodes} depth={0} />
    </div>
  );
};

const TreeNode: React.FC<{ node: DataNode; depth: number }> = ({ node, depth }) => {
  const [isExpanded, setIsExpanded] = useState(depth < 2);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="select-none">
      <div 
        className={`flex items-center py-1 hover:bg-violet-50 rounded transition-colors cursor-pointer`}
        style={{ paddingLeft: `${depth * 20}px` }}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <span className="mr-2 w-4 flex items-center justify-center text-violet-500 font-bold">
          {hasChildren ? (isExpanded ? '▼' : '▶') : '•'}
        </span>
        <span className="text-gray-800 font-bold mr-2">{node.key}:</span>
        {node.value !== undefined && (
          <span className="text-violet-600 break-all">{node.value}</span>
        )}
        {hasChildren && !isExpanded && (
          <span className="text-gray-400 italic text-xs ml-2">
            {node.type === 'array' ? `[${node.children?.length} items]` : '{...}'}
          </span>
        )}
      </div>
      {hasChildren && isExpanded && (
        <div className="border-l border-gray-100">
          {node.children?.map(child => (
            <TreeNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

export default DataTreeView;
