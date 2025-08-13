import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";
import { AiChat } from "@/components/ai/ai-chat";
import { 
  Scale, 
  Calendar,
  FileText,
  Brain,
  Clock,
  CheckCircle,
  AlertTriangle,
  Plus,
  Search,
  Gavel,
  User
} from "lucide-react";

export default function ECourtIntegration() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [isAddCaseOpen, setIsAddCaseOpen] = useState(false);
  const [newCaseForm, setNewCaseForm] = useState({
    caseNumber: '',
    title: '',
    courtName: '',
    judgeName: '',
    partyDetails: '',
    stage: ''
  });

  const { data: cases = [], isLoading: casesLoading } = useQuery({
    queryKey: ['/api/cases'],
  });

  const { data: drafts = [] } = useQuery({
    queryKey: ['/api/drafts'],
  });

  const createCaseMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/cases', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cases'] });
      setIsAddCaseOpen(false);
      setNewCaseForm({
        caseNumber: '',
        title: '',
        courtName: '',
        judgeName: '',
        partyDetails: '',
        stage: ''
      });
      toast({ title: "Success", description: "Case added successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const generateDraftMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/ai/generate-draft', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/drafts'] });
      toast({ title: "Success", description: "Draft generated successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const checkComplianceMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/ai/check-compliance', data),
    onSuccess: (response: any) => {
      response.json().then((result: any) => {
        toast({ 
          title: "Compliance Check Complete", 
          description: `Score: ${result.score}/100` 
        });
      });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const handleAddCase = (e: React.FormEvent) => {
    e.preventDefault();
    createCaseMutation.mutate({
      ...newCaseForm,
      partyDetails: JSON.parse(newCaseForm.partyDetails || '{}')
    });
  };

  const mockCaseUpdates = [
    {
      caseNumber: "CRL/2024/123",
      title: "State vs. Kumar",
      lastUpdate: "Next hearing scheduled",
      date: "2024-03-20",
      status: "active"
    },
    {
      caseNumber: "CIV/2024/456",
      title: "Property Dispute - Sharma vs Patel",
      lastUpdate: "Documents filed",
      date: "2024-03-18",
      status: "pending"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">eCourt Integration ⚖️</h2>
              <p className="opacity-90">Real-time case data and AI-powered legal assistance</p>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold">Court Status</div>
              <div className="flex items-center space-x-2 mt-1">
                <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                <span className="text-sm opacity-75">Live Data Connected</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="cases" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="cases" data-testid="tab-cases">My Cases</TabsTrigger>
          <TabsTrigger value="drafts" data-testid="tab-drafts">AI Drafts</TabsTrigger>
          <TabsTrigger value="compliance" data-testid="tab-compliance">Compliance Check</TabsTrigger>
          <TabsTrigger value="updates" data-testid="tab-updates">Court Updates</TabsTrigger>
        </TabsList>

        {/* Cases Tab */}
        <TabsContent value="cases">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Active Cases</CardTitle>
                      <CardDescription>Your current legal matters with live updates</CardDescription>
                    </div>
                    <Dialog open={isAddCaseOpen} onOpenChange={setIsAddCaseOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-emerald-500 hover:bg-emerald-600" data-testid="button-add-case">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Case
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add New Case</DialogTitle>
                          <DialogDescription>Enter case details to start tracking</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleAddCase} className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="case-number">Case Number</Label>
                              <Input
                                id="case-number"
                                value={newCaseForm.caseNumber}
                                onChange={(e) => setNewCaseForm({ ...newCaseForm, caseNumber: e.target.value })}
                                placeholder="e.g., CRL/2024/123"
                                required
                                data-testid="input-case-number"
                              />
                            </div>
                            <div>
                              <Label htmlFor="court-name">Court Name</Label>
                              <Input
                                id="court-name"
                                value={newCaseForm.courtName}
                                onChange={(e) => setNewCaseForm({ ...newCaseForm, courtName: e.target.value })}
                                placeholder="e.g., District Court"
                                required
                              />
                            </div>
                          </div>
                          
                          <div>
                            <Label htmlFor="case-title">Case Title</Label>
                            <Input
                              id="case-title"
                              value={newCaseForm.title}
                              onChange={(e) => setNewCaseForm({ ...newCaseForm, title: e.target.value })}
                              placeholder="e.g., State vs. Kumar"
                              required
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="judge-name">Judge Name</Label>
                              <Input
                                id="judge-name"
                                value={newCaseForm.judgeName}
                                onChange={(e) => setNewCaseForm({ ...newCaseForm, judgeName: e.target.value })}
                                placeholder="Hon'ble Justice Name"
                              />
                            </div>
                            <div>
                              <Label htmlFor="case-stage">Case Stage</Label>
                              <Select value={newCaseForm.stage} onValueChange={(value) => setNewCaseForm({ ...newCaseForm, stage: value })}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select stage" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="filed">Filed</SelectItem>
                                  <SelectItem value="hearing">Under Hearing</SelectItem>
                                  <SelectItem value="evidence">Evidence Stage</SelectItem>
                                  <SelectItem value="arguments">Final Arguments</SelectItem>
                                  <SelectItem value="judgment">Awaiting Judgment</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div>
                            <Label htmlFor="party-details">Party Details (JSON)</Label>
                            <Textarea
                              id="party-details"
                              value={newCaseForm.partyDetails}
                              onChange={(e) => setNewCaseForm({ ...newCaseForm, partyDetails: e.target.value })}
                              placeholder='{"plaintiff": "State", "defendant": "Kumar"}'
                            />
                          </div>

                          <div className="flex justify-end space-x-2">
                            <Button type="button" variant="outline" onClick={() => setIsAddCaseOpen(false)}>
                              Cancel
                            </Button>
                            <Button type="submit" disabled={createCaseMutation.isPending}>
                              {createCaseMutation.isPending ? "Adding..." : "Add Case"}
                            </Button>
                          </div>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  {casesLoading ? (
                    <div className="text-center py-8">Loading cases...</div>
                  ) : !cases || cases.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Scale className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No cases found</p>
                      <p className="text-sm">Add your first case to get started</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cases.map((case_: any) => (
                        <div
                          key={case_.id}
                          className={`p-4 border rounded-lg cursor-pointer transition-all ${
                            selectedCase?.id === case_.id ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setSelectedCase(case_)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <h3 className="font-semibold">{case_.title}</h3>
                                <Badge variant="outline">{case_.caseNumber}</Badge>
                              </div>
                              <div className="space-y-1">
                                <p className="text-sm text-gray-600">Court: {case_.courtName}</p>
                                {case_.judgeName && (
                                  <p className="text-sm text-gray-600">Judge: {case_.judgeName}</p>
                                )}
                                <p className="text-sm text-gray-600">Stage: {case_.stage || 'Active'}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge variant={case_.caseStatus === 'active' ? 'default' : 'secondary'}>
                                {case_.caseStatus || 'Active'}
                              </Badge>
                              {case_.nextHearing && (
                                <p className="text-xs text-gray-500 mt-1">
                                  Next: {new Date(case_.nextHearing).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Case Details Sidebar */}
            <div>
              {selectedCase ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Case Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium">Case Number</Label>
                      <p className="text-sm text-gray-600">{selectedCase.caseNumber}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Title</Label>
                      <p className="text-sm text-gray-600">{selectedCase.title}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Court</Label>
                      <p className="text-sm text-gray-600">{selectedCase.courtName}</p>
                    </div>
                    {selectedCase.judgeName && (
                      <div>
                        <Label className="text-sm font-medium">Judge</Label>
                        <p className="text-sm text-gray-600">{selectedCase.judgeName}</p>
                      </div>
                    )}
                    <div>
                      <Label className="text-sm font-medium">Status</Label>
                      <Badge variant="outline" className="mt-1">
                        {selectedCase.caseStatus || 'Active'}
                      </Badge>
                    </div>
                    <div className="space-y-2 pt-4">
                      <Button className="w-full" size="sm" variant="outline">
                        <Calendar className="w-4 h-4 mr-2" />
                        Schedule Hearing
                      </Button>
                      <Button className="w-full" size="sm" variant="outline">
                        <FileText className="w-4 h-4 mr-2" />
                        Generate Draft
                      </Button>
                      <Button className="w-full" size="sm" variant="outline">
                        <Brain className="w-4 h-4 mr-2" />
                        AI Analysis
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="text-center py-8 text-gray-500">
                    <Scale className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Select a case to view details</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        {/* AI Drafts Tab */}
        <TabsContent value="drafts">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>AI Draft Generator</CardTitle>
                <CardDescription>Generate legal drafts using AI assistance</CardDescription>
              </CardHeader>
              <CardContent>
                <AiChat onDraftGenerated={(draft) => {
                  generateDraftMutation.mutate({
                    prompt: draft.prompt,
                    draftType: draft.type,
                    context: selectedCase
                  });
                }} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Drafts</CardTitle>
                <CardDescription>Your AI-generated legal documents</CardDescription>
              </CardHeader>
              <CardContent>
                {!drafts || drafts.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No drafts generated yet</p>
                    <p className="text-sm">Use the AI assistant to create your first draft</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {drafts.slice(0, 5).map((draft: any) => (
                      <div key={draft.id} className="p-3 border border-gray-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-sm">{draft.title}</h4>
                          <Badge variant={draft.aiGenerated ? "default" : "secondary"}>
                            {draft.aiGenerated ? "AI" : "Manual"}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-600">{draft.draftType}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(draft.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Compliance Check Tab */}
        <TabsContent value="compliance">
          <Card>
            <CardHeader>
              <CardTitle>Draft Compliance Checker</CardTitle>
              <CardDescription>Verify your legal documents meet required standards</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="compliance-text">Document Content</Label>
                    <Textarea
                      id="compliance-text"
                      placeholder="Paste your legal document content here..."
                      className="min-h-32"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="document-type">Document Type</Label>
                    <Select>
                      <SelectTrigger data-testid="select-document-type">
                        <SelectValue placeholder="Select document type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="petition">Petition</SelectItem>
                        <SelectItem value="application">Application</SelectItem>
                        <SelectItem value="affidavit">Affidavit</SelectItem>
                        <SelectItem value="notice">Legal Notice</SelectItem>
                        <SelectItem value="agreement">Agreement</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button 
                    className="w-full"
                    disabled={checkComplianceMutation.isPending}
                    data-testid="button-check-compliance"
                  >
                    {checkComplianceMutation.isPending ? "Checking..." : "Check Compliance"}
                    <CheckCircle className="w-4 h-4 ml-2" />
                  </Button>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-6">
                  <h3 className="font-semibold mb-4">Compliance Guidelines</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-start space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                      <span>Proper legal formatting</span>
                    </div>
                    <div className="flex items-start space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                      <span>Required clauses present</span>
                    </div>
                    <div className="flex items-start space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                      <span>Citation accuracy</span>
                    </div>
                    <div className="flex items-start space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                      <span>Language appropriateness</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Court Updates Tab */}
        <TabsContent value="updates">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Live Court Updates
                  </CardTitle>
                  <CardDescription>Real-time updates from eCourt system</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {mockCaseUpdates.map((update, index) => (
                    <div key={index} className="flex items-start space-x-4 p-4 border border-gray-100 rounded-lg">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        update.status === 'active' ? 'bg-green-100' : 'bg-orange-100'
                      }`}>
                        {update.status === 'active' ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <Clock className="w-5 h-5 text-orange-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{update.title}</h4>
                        <p className="text-sm text-gray-600">{update.lastUpdate}</p>
                        <div className="flex items-center justify-between mt-2">
                          <p className="text-xs text-gray-500">Case: {update.caseNumber}</p>
                          <p className="text-xs text-gray-500">{update.date}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    <Search className="w-4 h-4 mr-2" />
                    Search Cases
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    <Calendar className="w-4 h-4 mr-2" />
                    View Calendar
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    <FileText className="w-4 h-4 mr-2" />
                    File Application
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">System Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">eCourt API</span>
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-xs text-green-600">Online</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Case Sync</span>
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-xs text-green-600">Active</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">AI Services</span>
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-xs text-green-600">Running</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
