import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Checkbox } from '@/app/components/ui/checkbox';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Tag as TagIcon,
  Eye,
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/app/components/ui/tabs';
import { Card } from '@/app/components/ui/card';

interface Analysis {
  id: string;
  name: string;
  patient: string;
  creationDate: string;
  assignedTo: string;
  tags: string[];
  workflowProgress: { current: number; total: number };
  status: 'negative' | 'positive' | 'needs_review' | 'interpreting' | 'ready' | 'completed';
  triageStatus: 'auto_negative' | 'auto_positive' | 'manual_needed' | 'in_progress' | 'validated';
  automationApplied: boolean;
  aiGenerated: boolean;
  variantCount?: number;
  lastModified: string;
}

const mockAnalyses: Analysis[] = [
  {
    id: '123456',
    name: 'hg19_1000016824_HerCan',
    patient: 'Patient A',
    creationDate: 'Dec. 23, 2025',
    assignedTo: 'Gabriel Bompard',
    tags: ['Small tag'],
    workflowProgress: { current: 2, total: 7 },
    status: 'negative',
    triageStatus: 'auto_negative',
    automationApplied: true,
    aiGenerated: false,
    lastModified: '2 days ago',
  },
  {
    id: '654321',
    name: 'hg19_1000016824_HerCan',
    patient: 'Patient B',
    creationDate: 'Dec. 22, 2025',
    assignedTo: 'Gabriel Bompard',
    tags: [],
    workflowProgress: { current: 0, total: 7 },
    status: 'ready',
    triageStatus: 'auto_negative',
    automationApplied: true,
    aiGenerated: false,
    lastModified: '1 day ago',
  },
  {
    id: '987654',
    name: 'hg19_1000016824_HerCan',
    patient: 'Patient C',
    creationDate: 'Dec. 22, 2025',
    assignedTo: 'Unassigned',
    tags: [],
    workflowProgress: { current: 0, total: 7 },
    status: 'needs_review',
    triageStatus: 'manual_needed',
    automationApplied: true,
    aiGenerated: false,
    variantCount: 3,
    lastModified: '3 days ago',
  },
  {
    id: '456789',
    name: 'hg19_1000016824_HerCan',
    patient: 'Patient D',
    creationDate: 'Dec. 23, 2025',
    assignedTo: 'Sofia Kim',
    tags: ['Medium tag'],
    workflowProgress: { current: 1, total: 7 },
    status: 'interpreting',
    triageStatus: 'in_progress',
    automationApplied: false,
    aiGenerated: false,
    variantCount: 5,
    lastModified: '4 days ago',
  },
  {
    id: '321654',
    name: 'hg19_1000016824_HerCan',
    patient: 'Patient E',
    creationDate: 'Dec. 22, 2025',
    assignedTo: 'Raj Patel',
    tags: ['Large tag'],
    workflowProgress: { current: 2, total: 7 },
    status: 'positive',
    triageStatus: 'auto_positive',
    automationApplied: true,
    aiGenerated: true,
    variantCount: 2,
    lastModified: '5 days ago',
  },
  {
    id: '789123',
    name: 'hg19_1000016824_HerCan',
    patient: 'Patient F',
    creationDate: 'Dec. 23, 2025',
    assignedTo: 'Sofia Kim',
    tags: ['Large tag'],
    workflowProgress: { current: 1, total: 7 },
    status: 'interpreting',
    triageStatus: 'in_progress',
    automationApplied: false,
    aiGenerated: false,
    variantCount: 8,
    lastModified: '6 days ago',
  },
  {
    id: '147258',
    name: 'hg19_1000016824_HerCan',
    patient: 'Patient G',
    creationDate: 'Dec. 23, 2025',
    assignedTo: 'Mohammed Ali',
    tags: ['Large tag'],
    workflowProgress: { current: 1, total: 7 },
    status: 'negative',
    triageStatus: 'auto_negative',
    automationApplied: true,
    aiGenerated: false,
    lastModified: '1 week ago',
  },
  {
    id: '258369',
    name: 'hg19_1000016824_HerCan',
    patient: 'Patient H',
    creationDate: 'Dec. 22, 2025',
    assignedTo: 'Clara Zhang',
    tags: [],
    workflowProgress: { current: 0, total: 7 },
    status: 'negative',
    triageStatus: 'auto_negative',
    automationApplied: true,
    aiGenerated: false,
    lastModified: '2 weeks ago',
  },
];

const statusConfig = {
  negative: {
    label: 'Negative',
    icon: CheckCircle2,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    badgeVariant: 'default' as const,
  },
  positive: {
    label: 'Positive',
    icon: AlertCircle,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    badgeVariant: 'destructive' as const,
  },
  needs_review: {
    label: 'Needs Review',
    icon: AlertCircle,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    badgeVariant: 'secondary' as const,
  },
  interpreting: {
    label: 'Interpreting',
    icon: Clock,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    badgeVariant: 'secondary' as const,
  },
  ready: {
    label: 'Ready to Interpret',
    icon: CheckCircle2,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    badgeVariant: 'default' as const,
  },
  completed: {
    label: 'Completed',
    icon: CheckCircle2,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    badgeVariant: 'default' as const,
  },
};

const triageStatusConfig = {
  auto_negative: {
    label: 'Auto: Negative',
    color: 'text-green-700',
    bgColor: 'bg-green-100',
  },
  auto_positive: {
    label: 'Auto: Positive',
    color: 'text-red-700',
    bgColor: 'bg-red-100',
  },
  manual_needed: {
    label: 'Manual Review',
    color: 'text-amber-700',
    bgColor: 'bg-amber-100',
  },
  in_progress: {
    label: 'In Progress',
    color: 'text-blue-700',
    bgColor: 'bg-blue-100',
  },
  validated: {
    label: 'Validated',
    color: 'text-gray-700',
    bgColor: 'bg-gray-100',
  },
};

export default function AnalysisList() {
  const [selectedTab, setSelectedTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAnalyses, setSelectedAnalyses] = useState<string[]>([]);

  const filteredAnalyses = mockAnalyses.filter((analysis) => {
    if (selectedTab === 'needs_review') {
      return analysis.triageStatus === 'manual_needed';
    }
    if (selectedTab === 'auto_triaged') {
      return analysis.automationApplied;
    }
    if (selectedTab === 'negative') {
      return analysis.status === 'negative';
    }
    if (selectedTab === 'positive') {
      return analysis.status === 'positive';
    }
    return true;
  });

  const stats = {
    total: mockAnalyses.length,
    needsReview: mockAnalyses.filter((a) => a.triageStatus === 'manual_needed').length,
    autoTriaged: mockAnalyses.filter((a) => a.automationApplied).length,
    negative: mockAnalyses.filter((a) => a.status === 'negative').length,
    positive: mockAnalyses.filter((a) => a.status === 'positive').length,
  };

  return (
    <div className="h-full flex flex-col">
      {/* Stats Cards */}
      <div className="grid grid-cols-5 gap-4 p-4 bg-gray-50">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Analyses</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-gray-400" />
          </div>
        </Card>
        <Card className="p-4 border-amber-200 bg-amber-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-amber-700">Needs Review</p>
              <p className="text-2xl font-bold text-amber-900">{stats.needsReview}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-amber-500" />
          </div>
        </Card>
        <Card className="p-4 border-blue-200 bg-blue-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-700">Auto-Triaged</p>
              <p className="text-2xl font-bold text-blue-900">{stats.autoTriaged}</p>
            </div>
            <Sparkles className="w-8 h-8 text-blue-500" />
          </div>
        </Card>
        <Card className="p-4 border-green-200 bg-green-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-700">Negative</p>
              <p className="text-2xl font-bold text-green-900">{stats.negative}</p>
            </div>
            <CheckCircle2 className="w-8 h-8 text-green-500" />
          </div>
        </Card>
        <Card className="p-4 border-red-200 bg-red-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-700">Positive</p>
              <p className="text-2xl font-bold text-red-900">{stats.positive}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
        </Card>
      </div>

      {/* Tabs and Filters */}
      <div className="border-b bg-white">
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="px-4">
          <div className="flex items-center justify-between py-3">
            <TabsList>
              <TabsTrigger value="all">
                All
                <Badge variant="secondary" className="ml-2">
                  {stats.total}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="needs_review">
                Needs Review
                <Badge variant="secondary" className="ml-2 bg-amber-100 text-amber-700">
                  {stats.needsReview}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="auto_triaged">
                Auto-Triaged
                <Badge variant="secondary" className="ml-2">
                  {stats.autoTriaged}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="negative">Negative</TabsTrigger>
              <TabsTrigger value="positive">Positive</TabsTrigger>
            </TabsList>

            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search analyses..."
                  className="pl-9 w-64"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
            </div>
          </div>
        </Tabs>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader className="sticky top-0 bg-white z-10">
            <TableRow>
              <TableHead className="w-12">
                <Checkbox />
              </TableHead>
              <TableHead>Analysis ID</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Creation Date</TableHead>
              <TableHead>Assigned To</TableHead>
              <TableHead>Tags</TableHead>
              <TableHead>Workflow</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Triage</TableHead>
              <TableHead>Variants</TableHead>
              <TableHead>Modified</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAnalyses.map((analysis) => {
              const statusInfo = statusConfig[analysis.status];
              const triageInfo = triageStatusConfig[analysis.triageStatus];
              const StatusIcon = statusInfo.icon;

              return (
                <TableRow
                  key={analysis.id}
                  className={`cursor-pointer hover:bg-gray-50 ${
                    analysis.triageStatus === 'manual_needed' ? 'bg-amber-50/30' : ''
                  }`}
                >
                  <TableCell>
                    <Checkbox
                      checked={selectedAnalyses.includes(analysis.id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedAnalyses([...selectedAnalyses, analysis.id]);
                        } else {
                          setSelectedAnalyses(selectedAnalyses.filter((id) => id !== analysis.id));
                        }
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-8 h-8 rounded-full ${statusInfo.bgColor} flex items-center justify-center`}
                      >
                        <span className="text-xs font-medium">
                          {analysis.patient.split(' ')[1]}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-sm">{analysis.id}</div>
                        <div className="text-xs text-gray-500">{analysis.name}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{analysis.patient}</TableCell>
                  <TableCell className="text-sm">{analysis.creationDate}</TableCell>
                  <TableCell>
                    <span
                      className={
                        analysis.assignedTo === 'Unassigned' ? 'text-amber-600' : 'text-gray-900'
                      }
                    >
                      {analysis.assignedTo}
                    </span>
                  </TableCell>
                  <TableCell>
                    {analysis.tags.length > 0 ? (
                      <div className="flex gap-1">
                        {analysis.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-400 text-sm">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">
                        {analysis.workflowProgress.current}/{analysis.workflowProgress.total}
                      </span>
                      <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{
                            width: `${
                              (analysis.workflowProgress.current /
                                analysis.workflowProgress.total) *
                              100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusInfo.badgeVariant} className="gap-1">
                      <StatusIcon className="w-3 h-3" />
                      {statusInfo.label}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <Badge
                        variant="secondary"
                        className={`${triageInfo.bgColor} ${triageInfo.color} border-0`}
                      >
                        {triageInfo.label}
                      </Badge>
                      {analysis.automationApplied && (
                        <Sparkles className="w-3.5 h-3.5 text-blue-500" title="Automation applied" />
                      )}
                      {analysis.aiGenerated && (
                        <Sparkles
                          className="w-3.5 h-3.5 text-purple-500"
                          title="AI comment generated"
                        />
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {analysis.variantCount !== undefined ? (
                      <Badge variant="outline" className="font-mono text-xs">
                        {analysis.variantCount}
                      </Badge>
                    ) : (
                      <span className="text-gray-400 text-sm">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">{analysis.lastModified}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Action Bar */}
      {selectedAnalyses.length > 0 && (
        <div className="border-t bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              {selectedAnalyses.length} analysis selected
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <TagIcon className="w-4 h-4 mr-2" />
                Apply Tags
              </Button>
              <Button variant="outline" size="sm">
                Assign
              </Button>
              <Button size="sm">
                <ArrowRight className="w-4 h-4 mr-2" />
                Run Workflow
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
