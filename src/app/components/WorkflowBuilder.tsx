import { useState, useRef, useCallback, useEffect } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Card } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { Plus, Play, Save, Trash2, Filter, Tag, FileText, Sparkles, CheckCircle, XCircle, ZoomIn, ZoomOut, Move, RotateCcw, PlayCircle } from 'lucide-react';
import { Badge } from '@/app/components/ui/badge';
import { ScrollArea } from '@/app/components/ui/scroll-area';

interface WorkflowNode {
  id: string;
  type: 'start' | 'filter' | 'condition' | 'action';
  position: { x: number; y: number };
  data: any;
  connections: string[];
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  nodes: WorkflowNode[];
  isActive: boolean;
  selectedNodeId?: string; // Track which node is selected for adding children
}

const nodeTypes = [
  { type: 'start', label: 'Start', icon: PlayCircle, color: 'bg-purple-500', bgColor: 'bg-purple-50', borderColor: 'border-purple-200' },
  { type: 'filter', label: 'Apply Filter', icon: Filter, color: 'bg-blue-500', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
  { type: 'condition', label: 'Check filter results', icon: CheckCircle, color: 'bg-amber-500', bgColor: 'bg-amber-50', borderColor: 'border-amber-200' },
  { type: 'action', label: 'Execute Action', icon: Tag, color: 'bg-green-500', bgColor: 'bg-green-50', borderColor: 'border-green-200' },
];

const filterPresets = [
  'Carrier screening Dominant',
  'Carrier screening Recessive',
  'Oncology Somatic',
  'Rare Disease',
  'Pharmacogenomics',
];

const actionTypes = [
  { value: 'apply_label', label: 'Apply Label' },
  { value: 'add_to_selection', label: 'Add to Selection' },
  { value: 'generate_ai_comment', label: 'Generate AI Comment' },
  { value: 'assign_analyst', label: 'Assign Analyst' },
  { value: 'send_notification', label: 'Send Notification' },
];

const labels = [
  'Negative',
  'Positive',
  'VUS',
  'Needs Review',
  'Urgent',
  'Validated',
];

const NodePalette = ({ workflow, onAddNode }: { workflow: Workflow; onAddNode: (type: string) => void }) => {
  // Get compatible node types based on current selection
  const getCompatibleNodeTypes = () => {
    if (workflow.nodes.length === 0) {
      // No nodes yet - only show start nodes
      return nodeTypes.filter(nt => nt.type === 'start');
    }
    
    const selectedNode = workflow.nodes.find(n => n.id === workflow.selectedNodeId);
    if (!selectedNode) {
      // No node selected - show all except start
      return nodeTypes.filter(nt => nt.type !== 'start');
    }
    
    // Show compatible child nodes based on selected node type
    switch (selectedNode.type) {
      case 'start':
        return nodeTypes.filter(nt => nt.type === 'filter');
      case 'filter':
        return nodeTypes.filter(nt => nt.type === 'condition');
      case 'condition':
        return nodeTypes.filter(nt => nt.type === 'action' || nt.type === 'filter');
      case 'action':
        return []; // Actions are terminal
      default:
        return [];
    }
  };
  
  const compatibleTypes = getCompatibleNodeTypes();
  const selectedNode = workflow.nodes.find(n => n.id === workflow.selectedNodeId);
  
  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold mb-3">Add Nodes</h3>
      
      {workflow.nodes.length === 0 ? (
        <p className="text-xs text-gray-500 mb-3">Start by adding a trigger node</p>
      ) : selectedNode ? (
        <p className="text-xs text-gray-500 mb-3">
          Add child to: <span className="font-medium">{nodeTypes.find(nt => nt.type === selectedNode.type)?.label}</span>
        </p>
      ) : (
        <p className="text-xs text-gray-500 mb-3">Select a node to add children</p>
      )}
      
      <div className="space-y-2">
        {compatibleTypes.map((nodeType) => {
          const Icon = nodeType.icon;
          return (
            <Button
              key={nodeType.type}
              variant="outline"
              className="w-full justify-start h-auto p-3"
              onClick={() => onAddNode(nodeType.type)}
            >
              <div className={`${nodeType.color} p-1.5 rounded mr-3`}>
                <Icon className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm">{nodeType.label}</span>
            </Button>
          );
        })}
        
        {compatibleTypes.length === 0 && workflow.nodes.length > 0 && (
          <p className="text-xs text-gray-400 italic">No compatible nodes available</p>
        )}
      </div>
    </Card>
  );
};

const DraggableNodeType = ({ nodeType }: { nodeType: typeof nodeTypes[0] }) => {
  const Icon = nodeType.icon;
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'node',
    item: { nodeType: nodeType.type },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag}
      className={`flex items-center gap-2 p-2 rounded-md border border-gray-200 bg-white cursor-move hover:bg-gray-50 transition-colors ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <div className={`${nodeType.color} p-1.5 rounded`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <span className="text-sm">{nodeType.label}</span>
    </div>
  );
};

const WorkflowNode = ({
  node,
  onEdit,
  onDelete,
  onUpdatePosition,
  isConnecting,
  isConnectingFrom,
  onStartConnection,
  onEndConnection,
  scale,
  isSelected,
  onSelect,
}: {
  node: WorkflowNode;
  onEdit: (node: WorkflowNode) => void;
  onDelete: (nodeId: string) => void;
  onUpdatePosition: (nodeId: string, position: { x: number; y: number }) => void;
  isConnecting: boolean;
  isConnectingFrom: boolean;
  onStartConnection: (nodeId: string) => void;
  onEndConnection: (nodeId: string) => void;
  scale: number;
  isSelected?: boolean;
  onSelect?: () => void;
}) => {
  const nodeType = nodeTypes.find((nt) => nt.type === node.type);
  const Icon = nodeType?.icon || Filter;
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const nodeRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (isConnecting) return;
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  }, [isConnecting]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !dragStart) return;
    
    const deltaX = (e.clientX - dragStart.x) / scale;
    const deltaY = (e.clientY - dragStart.y) / scale;
    
    const newPosition = {
      x: Math.max(0, node.position.x + deltaX),
      y: Math.max(0, node.position.y + deltaY)
    };
    
    onUpdatePosition(node.id, newPosition);
    setDragStart({ x: e.clientX, y: e.clientY });
  }, [isDragging, dragStart, node.position, node.id, onUpdatePosition, scale]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDragStart(null);
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const getNodeDescription = () => {
    if (node.type === 'start') {
      return 'Analysis is completed';
    }
    if (node.type === 'filter') {
      if (node.data?.preset) {
        return node.data.preset;
      }
      // Show filter type if no preset is selected
      if (node.data?.filterType) {
        const filterTypeLabels = {
          'short_variants': 'Short Variants',
          'cnv': 'CNVs',
          'structural': 'Structural Variants'
        };
        return filterTypeLabels[node.data.filterType as keyof typeof filterTypeLabels] || node.data.filterType;
      }
      return 'Configure filter';
    }
    if (node.type === 'condition') {
      return node.data?.condition || 'If no results';
    }
    if (node.type === 'action' && node.data?.actionType) {
      const actionLabel = actionTypes.find((a) => a.value === node.data.actionType)?.label;
      return node.data.label ? `${actionLabel}: "${node.data.label}"` : actionLabel;
    }
    return nodeType?.label;
  };

  return (
    <div
      className="absolute select-none group"
      style={{ 
        left: node.position.x, 
        top: node.position.y,
        transform: `scale(${scale})`,
        transformOrigin: 'top left'
      }}
    >
      {/* Connection dots */}
      <div className="relative">
        {/* Input connection dot (left side) */}
        <div 
          className={`absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border border-gray-400 bg-gray-100 z-20 transition-all ${
            isConnecting && !isConnectingFrom
              ? 'cursor-pointer hover:border-blue-500 hover:bg-blue-100 scale-150 shadow-md'
              : 'opacity-0 group-hover:opacity-100'
          }`}
          onClick={(e: React.MouseEvent) => {
            if (isConnecting && !isConnectingFrom) {
              e.stopPropagation();
              onEndConnection(node.id);
            }
          }}
        />
        
        {/* Output connection dot (right side) */}
        <div 
          className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-2.5 h-2.5 rounded-full border border-gray-400 bg-gray-100 z-20 transition-all cursor-pointer ${
            isConnectingFrom ? 'border-blue-500 bg-blue-500 shadow-md scale-125' : 'opacity-0 group-hover:opacity-100 hover:border-blue-500 hover:bg-blue-100 hover:scale-125'
          }`}
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            onStartConnection(node.id);
          }}
        />

        {/* Main node */}
        <div
          ref={nodeRef}
          className={`relative w-20 h-20 rounded-xl border-2 transition-all cursor-pointer ${
            nodeType?.bgColor || 'bg-gray-50'
          } ${
            nodeType?.borderColor || 'border-gray-200'
          } ${
            isSelected ? 'ring-2 ring-blue-500 shadow-lg' : 'hover:shadow-md group-hover:shadow-lg'
          }`}
          onMouseDown={handleMouseDown}
          onClick={onSelect}
        >
          {/* Node icon */}
          <div className="flex items-center justify-center h-full">
            <div className={`${nodeType?.color} p-2 rounded-lg`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
          </div>

          {/* Action buttons (top-right corner) */}
          <div className="absolute -top-1 -right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0 bg-white border border-gray-200 rounded-full shadow-sm hover:bg-gray-50"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(node);
              }}
            >
              <FileText className="w-2.5 h-2.5 text-gray-600" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0 bg-white border border-gray-200 rounded-full shadow-sm hover:bg-red-50"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(node.id);
              }}
            >
              <Trash2 className="w-2.5 h-2.5 text-red-500" />
            </Button>
          </div>
        </div>
      </div>

      {/* Node label and description */}
      <div className="mt-2 text-center w-32 mx-auto -ml-6">
        <div className="text-xs font-medium text-gray-900 leading-tight">
          {nodeType?.label}
        </div>
        <div className="text-xs text-gray-500 leading-tight mt-1 break-words">
          {getNodeDescription()}
        </div>
      </div>
    </div>
  );
};

const WorkflowCanvas = ({
  workflow,
  onEditNode,
  onDeleteNode,
  onConnectNodes,
  onUpdateNodePosition,
  updateSelectedWorkflow,
}: {
  workflow: Workflow;
  onEditNode: (node: WorkflowNode) => void;
  onDeleteNode: (nodeId: string) => void;
  onConnectNodes: (fromId: string, toId: string) => void;
  onUpdateNodePosition: (nodeId: string, position: { x: number; y: number }) => void;
  updateSelectedWorkflow: (updater: (workflow: Workflow) => Workflow) => void;
}) => {
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Remove drag and drop since we're using button-based node addition
  const isOver = false;

  // Zoom functionality
  const handleZoom = useCallback((delta: number, centerX?: number, centerY?: number) => {
    const newScale = Math.max(0.1, Math.min(3, scale + delta));
    
    if (centerX !== undefined && centerY !== undefined && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const mouseX = centerX - rect.left;
      const mouseY = centerY - rect.top;
      
      // Adjust pan to zoom towards mouse position
      const scaleRatio = newScale / scale;
      setPan(prev => ({
        x: mouseX - (mouseX - prev.x) * scaleRatio,
        y: mouseY - (mouseY - prev.y) * scaleRatio
      }));
    }
    
    setScale(newScale);
  }, [scale]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = -e.deltaY * 0.001;
      handleZoom(delta, e.clientX, e.clientY);
    }
  }, [handleZoom]);

  // Pan functionality
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) { // Middle mouse or Alt+Left mouse
      e.preventDefault();
      setIsPanning(true);
      setPanStart({ x: e.clientX, y: e.clientY });
    }
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isPanning && panStart) {
      const deltaX = e.clientX - panStart.x;
      const deltaY = e.clientY - panStart.y;
      
      setPan(prev => ({
        x: prev.x + deltaX,
        y: prev.y + deltaY
      }));
      
      setPanStart({ x: e.clientX, y: e.clientY });
    }
  }, [isPanning, panStart]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
    setPanStart(null);
  }, []);

  useEffect(() => {
    if (isPanning) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isPanning, handleMouseMove, handleMouseUp]);

  // Reset view
  const resetView = useCallback(() => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  }, []);

  // Validate connection based on node types
  const canConnect = (fromNodeId: string, toNodeId: string): { valid: boolean; error?: string } => {
    const fromNode = workflow.nodes.find((n) => n.id === fromNodeId);
    const toNode = workflow.nodes.find((n) => n.id === toNodeId);

    if (!fromNode || !toNode) {
      return { valid: false, error: 'Node not found' };
    }

    // Check if already connected
    if (fromNode.connections.includes(toNodeId)) {
      return { valid: false, error: 'Nodes are already connected' };
    }

    // Start can connect to Filter or Condition
    if (fromNode.type === 'start' && toNode.type !== 'filter' && toNode.type !== 'condition') {
      return { valid: false, error: 'Start nodes can only connect to Filter or Condition nodes' };
    }

    // Filter can only connect to Condition
    if (fromNode.type === 'filter' && toNode.type !== 'condition') {
      return { valid: false, error: 'Filter nodes can only connect to Condition nodes' };
    }

    // Condition can connect to Action or Filter
    if (fromNode.type === 'condition' && toNode.type !== 'action' && toNode.type !== 'filter') {
      return { valid: false, error: 'Condition nodes can only connect to Action or Filter nodes' };
    }

    // Action cannot connect to anything (terminal node)
    if (fromNode.type === 'action') {
      return { valid: false, error: 'Action nodes are terminal and cannot connect to other nodes' };
    }

    // Nothing can connect to Start (Start is always the beginning)
    if (toNode.type === 'start') {
      return { valid: false, error: 'Nothing can connect to Start nodes - Start nodes must be at the beginning' };
    }

    return { valid: true };
  };

  const handleNodeClick = (nodeId: string) => {
    if (connectingFrom) {
      if (connectingFrom !== nodeId) {
        const validation = canConnect(connectingFrom, nodeId);
        if (validation.valid) {
          onConnectNodes(connectingFrom, nodeId);
          setError(null);
        } else {
          setError(validation.error || 'Invalid connection');
          setTimeout(() => setError(null), 3000);
        }
      }
      setConnectingFrom(null);
    }
  };

  // Create smooth bezier curve path like N8N
  const createBezierPath = (x1: number, y1: number, x2: number, y2: number) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    
    // Control points for smooth curve
    const controlPointOffset = Math.min(Math.abs(dx) * 0.5, 150);
    const cp1x = x1 + controlPointOffset;
    const cp1y = y1;
    const cp2x = x2 - controlPointOffset;
    const cp2y = y2;
    
    return `M ${x1} ${y1} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x2} ${y2}`;
  };

  return (
    <div className="relative w-full h-full">
      {/* Canvas Controls */}
      <div className="absolute top-4 right-4 z-50 flex gap-2">
        <Card className="p-2">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleZoom(0.1)}
              className="h-8 w-8 p-0"
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
            <span className="text-sm font-mono min-w-[3rem] text-center">
              {Math.round(scale * 100)}%
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleZoom(-0.1)}
              className="h-8 w-8 p-0"
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={resetView}
              className="h-8 w-8 p-0"
              title="Reset view"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      </div>

      {/* Pan Instructions */}
      <div className="absolute bottom-4 left-4 z-50">
        <Card className="p-2">
          <p className="text-xs text-gray-600">
            <kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Ctrl</kbd> + scroll to zoom • 
            <kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Alt</kbd> + drag to pan
          </p>
        </Card>
      </div>

      <div
        ref={containerRef}
        className="w-full h-full overflow-hidden"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        style={{ cursor: isPanning ? 'grabbing' : 'default' }}
      >
        <div
          ref={canvasRef}
          id="workflow-canvas"
          className={`relative bg-gray-50 border-2 border-dashed rounded-lg transition-colors border-gray-300 ${
            isPanning ? 'cursor-grabbing' : 'cursor-default'
          }`}
          style={{ 
            minHeight: '600px',
            width: '200%',
            height: '200%',
            transform: `translate(${pan.x}px, ${pan.y}px)`,
            transformOrigin: '0 0'
          }}
        >
          {(connectingFrom || error) && (
            <div className="absolute top-4 left-4 z-50 max-w-sm">
              <Card className={`p-3 ${error ? 'bg-red-50 border-red-300' : 'bg-blue-50 border-blue-300'}`}>
                <p className={`text-sm font-medium ${error ? 'text-red-900' : 'text-blue-900'}`}>
                  {error || 'Click on a node to connect, or click "Cancel" to stop'}
                </p>
                {connectingFrom && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-2 w-full"
                    onClick={() => setConnectingFrom(null)}
                  >
                    Cancel
                  </Button>
                )}
              </Card>
            </div>
          )}
          
          {workflow.nodes.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <Plus className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Click "Start" in the palette to begin building your workflow</p>
              </div>
            </div>
          ) : (
            <>
              {/* Draw connections - behind nodes with lower z-index */}
              <svg 
                className="absolute inset-0 w-full h-full pointer-events-none" 
                style={{ 
                  zIndex: 1
                }}
              >
                {workflow.nodes.map((node) =>
                  node.connections.map((targetId) => {
                    const targetNode = workflow.nodes.find((n) => n.id === targetId);
                    if (!targetNode) return null;

                    const x1 = (node.position.x + 80) * scale; // Right edge of source node
                    const y1 = (node.position.y + 40) * scale; // Center of source node
                    const x2 = targetNode.position.x * scale; // Left edge of target node
                    const y2 = (targetNode.position.y + 40) * scale; // Center of target node

                    const path = createBezierPath(x1, y1, x2, y2);

                    return (
                      <g key={`${node.id}-${targetId}`}>
                        {/* Connection line with N8N style */}
                        <path
                          d={path}
                          fill="none"
                          stroke="#6b7280"
                          strokeWidth={2}
                          strokeDasharray="none"
                          className="transition-all duration-200 hover:stroke-blue-500"
                        />
                        {/* Connection dot at the end */}
                        <circle
                          cx={x2}
                          cy={y2}
                          r={3}
                          fill="#6b7280"
                          className="transition-all duration-200 hover:fill-blue-500"
                        />
                      </g>
                    );
                  })
                )}
                <defs>
                  {/* Subtle glow effect for connections */}
                  <filter id="connectionGlow">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                    <feMerge> 
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>
              </svg>

              {/* Render nodes */}
              {workflow.nodes.map((node) => (
                <WorkflowNode
                  key={node.id}
                  node={node}
                  onEdit={onEditNode}
                  onDelete={onDeleteNode}
                  onUpdatePosition={onUpdateNodePosition}
                  scale={scale}
                  onStartConnection={(nodeId) => setConnectingFrom(nodeId)}
                  onEndConnection={handleNodeClick}
                  isConnecting={!!connectingFrom}
                  isConnectingFrom={connectingFrom === node.id}
                  isSelected={workflow.selectedNodeId === node.id}
                  onSelect={() => {
                    updateSelectedWorkflow(w => ({ ...w, selectedNodeId: node.id }));
                  }}
                />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const NodeConfigDialog = ({
  node,
  open,
  onOpenChange,
  onSave,
}: {
  node: WorkflowNode | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (node: WorkflowNode) => void;
}) => {
  const [config, setConfig] = useState(node?.data || {});

  if (!node) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Configure Node</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {node.type === 'filter' && (
            <>
              <div className="space-y-2">
                <Label>Filter Type</Label>
                <Select
                  value={config.filterType || 'short_variants'}
                  onValueChange={(value) => setConfig({ ...config, filterType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="short_variants">Short Variants</SelectItem>
                    <SelectItem value="cnv">CNVs</SelectItem>
                    <SelectItem value="structural">Structural Variants</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Search Preset</Label>
                <Select
                  value={config.preset || ''}
                  onValueChange={(value) => setConfig({ ...config, preset: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a preset" />
                  </SelectTrigger>
                  <SelectContent>
                    {filterPresets.map((preset) => (
                      <SelectItem key={preset} value={preset}>
                        {preset}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {node.type === 'condition' && (
            <div className="space-y-2">
              <Label>Condition</Label>
              <Select
                value={config.condition || 'no_results'}
                onValueChange={(value) => setConfig({ ...config, condition: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="no_results">If no results</SelectItem>
                  <SelectItem value="has_results">If has results</SelectItem>
                  <SelectItem value="result_count">If result count &gt; threshold</SelectItem>
                  <SelectItem value="confidence_score">If confidence score &gt; threshold</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {node.type === 'action' && (
            <>
              <div className="space-y-2">
                <Label>Action Type</Label>
                <Select
                  value={config.actionType || ''}
                  onValueChange={(value) => setConfig({ ...config, actionType: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select an action" />
                  </SelectTrigger>
                  <SelectContent>
                    {actionTypes.map((action) => (
                      <SelectItem key={action.value} value={action.value}>
                        {action.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {config.actionType === 'apply_label' && (
                <div className="space-y-2">
                  <Label>Label</Label>
                  <Select
                    value={config.label || ''}
                    onValueChange={(value) => setConfig({ ...config, label: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a label" />
                    </SelectTrigger>
                    <SelectContent>
                      {labels.map((label) => (
                        <SelectItem key={label} value={label}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {config.actionType === 'generate_ai_comment' && (
                <div className="space-y-2">
                  <Label>AI Model</Label>
                  <Select
                    value={config.aiModel || 'default'}
                    onValueChange={(value) => setConfig({ ...config, aiModel: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Default Model</SelectItem>
                      <SelectItem value="detailed">Detailed Analysis</SelectItem>
                      <SelectItem value="clinical">Clinical Summary</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                onSave({ ...node, data: config });
                onOpenChange(false);
              }}
            >
              Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default function WorkflowBuilder() {
  const [workflows, setWorkflows] = useState<Workflow[]>([
    {
      id: '1',
      name: 'Negative Case Triage',
      description: 'Automatically label cases with no findings as negative',
      nodes: [],
      isActive: true,
      selectedNodeId: undefined,
    },
  ]);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string>('1');
  const [editingNode, setEditingNode] = useState<WorkflowNode | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const selectedWorkflow = workflows.find((w) => w.id === selectedWorkflowId) || workflows[0];

  const updateSelectedWorkflow = (updater: (workflow: Workflow) => Workflow) => {
    setWorkflows((prevWorkflows) =>
      prevWorkflows.map((w) => (w.id === selectedWorkflowId ? updater(w) : w))
    );
  };

  // Calculate automatic position for new node (horizontal layout)
  const calculateNodePosition = (parentNodeId?: string, workflow?: Workflow) => {
    if (!workflow) return { x: 100, y: 200 }; // Default position
    
    if (!parentNodeId) {
      // First node (start node) - left side
      return { x: 100, y: 200 };
    }
    
    const parentNode = workflow.nodes.find(n => n.id === parentNodeId);
    if (!parentNode) return { x: 100, y: 200 };
    
    // Count children of parent to position them side by side if multiple
    const childrenCount = parentNode.connections.length;
    const baseX = parentNode.position.x + 200; // 200px to the right of parent
    const baseY = parentNode.position.y;
    
    // If multiple children, spread them vertically
    const offsetY = childrenCount * 120; // 120px apart vertically
    
    return { x: baseX, y: baseY + offsetY };
  };

  const handleAddNode = (type: string) => {
    const workflow = selectedWorkflow;
    const parentNodeId = workflow.selectedNodeId;
    
    // Calculate position automatically
    const position = calculateNodePosition(parentNodeId, workflow);
    
    const newNode: WorkflowNode = {
      id: `node-${Date.now()}`,
      type: type as any,
      position,
      data: {},
      connections: [],
    };

    updateSelectedWorkflow((workflow) => {
      const updatedWorkflow = {
        ...workflow,
        nodes: [...workflow.nodes, newNode],
        selectedNodeId: newNode.id, // Select the new node for next addition
      };
      
      // If there's a parent, connect it to the new node
      if (parentNodeId) {
        const parentNode = updatedWorkflow.nodes.find(n => n.id === parentNodeId);
        if (parentNode) {
          parentNode.connections.push(newNode.id);
        }
      }
      
      return updatedWorkflow;
    });
  };

  const handleEditNode = (node: WorkflowNode) => {
    setEditingNode(node);
    setDialogOpen(true);
  };

  const handleSaveNode = (updatedNode: WorkflowNode) => {
    updateSelectedWorkflow((workflow) => ({
      ...workflow,
      nodes: workflow.nodes.map((n) => (n.id === updatedNode.id ? updatedNode : n)),
    }));
  };

  const handleDeleteNode = (nodeId: string) => {
    updateSelectedWorkflow((workflow) => ({
      ...workflow,
      nodes: workflow.nodes.filter((n) => n.id !== nodeId),
    }));
  };

  const handleConnectNodes = (fromId: string, toId: string) => {
    updateSelectedWorkflow((workflow) => {
      const fromNode = workflow.nodes.find((n) => n.id === fromId);
      if (fromNode) {
        fromNode.connections.push(toId);
      }
      return workflow;
    });
  };

  const handleUpdateNodePosition = (nodeId: string, position: { x: number; y: number }) => {
    updateSelectedWorkflow((workflow) => ({
      ...workflow,
      nodes: workflow.nodes.map((n) => (n.id === nodeId ? { ...n, position } : n)),
    }));
  };

  const handleSaveWorkflow = () => {
    // Workflow is already saved in state, just show a success message
    // Show success toast
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="h-screen flex flex-col">
        {/* Header */}
        <div className="border-b bg-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">{selectedWorkflow.name}</h2>
              <p className="text-sm text-gray-500">{selectedWorkflow.description}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Play className="w-4 h-4 mr-2" />
                Test Workflow
              </Button>
              <Button size="sm" onClick={handleSaveWorkflow}>
                <Save className="w-4 h-4 mr-2" />
                Save Workflow
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Node Palette */}
          <div className="w-64 border-r bg-white p-4 overflow-y-auto">
            <NodePalette workflow={selectedWorkflow} onAddNode={handleAddNode} />

            <Card className="p-4 mt-4">
              <h3 className="text-sm font-semibold mb-3">Workflows</h3>
              <ScrollArea className="h-64">
                <div className="space-y-2">
                  {workflows.map((workflow) => (
                    <div
                      key={workflow.id}
                      className={`p-2 rounded-md border cursor-pointer hover:bg-gray-50 ${
                        selectedWorkflow.id === workflow.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200'
                      }`}
                      onClick={() => setSelectedWorkflowId(workflow.id)}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{workflow.name}</span>
                        {workflow.isActive && (
                          <Badge variant="secondary" className="text-xs">
                            Active
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </Card>
          </div>

          {/* Canvas */}
          <div className="flex-1 p-4 overflow-auto">
            <WorkflowCanvas
              workflow={selectedWorkflow}
              onEditNode={handleEditNode}
              onDeleteNode={handleDeleteNode}
              onConnectNodes={handleConnectNodes}
              onUpdateNodePosition={handleUpdateNodePosition}
              updateSelectedWorkflow={updateSelectedWorkflow}
            />
          </div>
        </div>

        <NodeConfigDialog
          node={editingNode}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSave={handleSaveNode}
        />
      </div>
    </DndProvider>
  );
}