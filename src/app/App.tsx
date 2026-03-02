import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/app/components/ui/tabs';
import WorkflowBuilder from '@/app/components/WorkflowBuilder';
import AnalysisList from '@/app/components/AnalysisList';
import {
  Settings,
  Workflow,
  List,
  Bell,
  Mail,
  User,
  Search,
  HelpCircle,
} from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Avatar, AvatarFallback } from '@/app/components/ui/avatar';

export default function App() {
  const [activeTab, setActiveTab] = useState('analyses');

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Top Navigation Bar */}
      <div className="bg-[#1a3a52] text-white px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="bg-white/10 p-1.5 rounded">
              <div className="w-6 h-6 bg-white/20 rounded" />
            </div>
            <span className="text-lg font-semibold">SeqOne</span>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
            <Input
              placeholder="Search an analysis, a patient, a variant"
              className="pl-9 bg-white/10 border-white/20 text-white placeholder:text-white/60 w-80"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
            <HelpCircle className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
            <Bell className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
            <Mail className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
            <User className="w-5 h-5" />
          </Button>
          <Avatar className="w-8 h-8">
            <AvatarFallback className="bg-blue-500 text-white text-sm">GB</AvatarFallback>
          </Avatar>
        </div>
      </div>

      {/* Secondary Navigation and Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-white border-b px-6">
          <TabsList className="h-12 bg-transparent border-b-0 w-full justify-start rounded-none">
            <TabsTrigger
              value="analyses"
              className="data-[state=active]:border-b-2 data-[state=active]:border-blue-500 rounded-none"
            >
              <List className="w-4 h-4 mr-2" />
              Analyses
            </TabsTrigger>
            <TabsTrigger
              value="workflows"
              className="data-[state=active]:border-b-2 data-[state=active]:border-blue-500 rounded-none"
            >
              <Workflow className="w-4 h-4 mr-2" />
              Workflows
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="data-[state=active]:border-b-2 data-[state=active]:border-blue-500 rounded-none"
            >
              <Settings className="w-4 h-4 mr-2" />
              Global Settings
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Main Content */}
        <TabsContent value="analyses" className="flex-1 overflow-hidden m-0">
          <AnalysisList />
        </TabsContent>
        <TabsContent value="workflows" className="flex-1 overflow-hidden m-0">
          <WorkflowBuilder />
        </TabsContent>
        <TabsContent value="settings" className="flex-1 overflow-hidden m-0">
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">Global Settings</h2>
            <p className="text-gray-600">Configure your NGS interpretation platform settings here.</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}