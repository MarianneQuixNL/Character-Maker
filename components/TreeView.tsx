import React, { useState } from 'react';
import { TreeItem } from '../constants/treeData';

interface TreeViewProps {
  data: TreeItem[];
  level?: number;
}

const TreeView: React.FC<TreeViewProps> = ({ data, level = 0 }) => {
  return (
    <ul className={`pl-${level === 0 ? '0' : '4'} space-y-1`}>
      {data.map((item) => (
        <TreeNode key={item.id} item={item} level={level} />
      ))}
    </ul>
  );
};

const TreeNode: React.FC<{ item: TreeItem; level: number }> = ({ item, level }) => {
  const [isOpen, setIsOpen] = useState(false);
  const hasChildren = item.children && item.children.length > 0;

  return (
    <li>
      <div 
        className={`flex items-center p-1 rounded cursor-pointer hover:bg-gray-100 ${level === 0 ? 'font-bold text-gray-800' : 'text-gray-700'}`}
        onClick={() => setIsOpen(!isOpen)}
        style={{ paddingLeft: `${level * 12}px` }}
      >
        <span className={`mr-2 w-4 text-center ${hasChildren ? 'text-gray-500' : 'text-transparent'}`}>
          {hasChildren ? (isOpen ? '▼' : '▶') : '•'}
        </span>
        <span className="text-sm">{item.name}</span>
      </div>
      {hasChildren && isOpen && (
        <div className="border-l border-gray-300 ml-3">
          <TreeView data={item.children!} level={level + 1} />
        </div>
      )}
    </li>
  );
};

export default TreeView;