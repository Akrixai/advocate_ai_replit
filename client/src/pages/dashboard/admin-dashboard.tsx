import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";
import { 
  Users, 
  FileText, 
  MapPin, 
  Settings,
  Plus,
  Edit,
  Trash2,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  BarChart3
} from "lucide-react";

export default function AdminDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [selectedLocation, setSelectedLocation] = useState<any>(null);
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [isLocationDialogOpen, setIsLocationDialogOpen] = useState(false);

  const { data: analytics = {}, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/analytics/admin'],
  });

  const { data: templates = [] } = useQuery({
    queryKey: ['/api/templates'],
  });

  const { data: locations = [] } = useQuery({
    queryKey: ['/api/locations'],
  });

  const [templateForm, setTemplateForm] = useState({
    name: '',
    description: '',
    category: '',
    content: '',
    language: 'english',
    requiredDocuments: '',
    placeholders: ''
  });

  const [locationForm, setLocationForm] = useState({
    state: '',
    district: '',
    circleRate: ''
  });

  const createTemplateMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/templates', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/templates'] });
      setIsTemplateDialogOpen(false);
      setTemplateForm({
        name: '',
        description: '',
        category: '',
        content: '',
        language: 'english',
        requiredDocuments: '',
        placeholders: ''
      });
      toast({ title: "Success", description: "Template created successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const updateTemplateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      apiRequest('PUT', `/api/templates/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/templates'] });
      setSelectedTemplate(null);
      toast({ title: "Success", description: "Template updated successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: (id: string) => apiRequest('DELETE', `/api/templates/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/templates'] });
      toast({ title: "Success", description: "Template deleted successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const createLocationMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/locations', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/locations'] });
      setIsLocationDialogOpen(false);
      setLocationForm({ state: '', district: '', circleRate: '' });
      toast({ title: "Success", description: "Location added successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const handleCreateTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...templateForm,
      requiredDocuments: templateForm.requiredDocuments.split(',').map(s => s.trim()).filter(Boolean),
      placeholders: templateForm.placeholders.split(',').map(s => s.trim()).filter(Boolean)
    };
    createTemplateMutation.mutate(data);
  };

  const handleCreateLocation = (e: React.FormEvent) => {
    e.preventDefault();
    createLocationMutation.mutate({
      ...locationForm,
      circleRate: parseFloat(locationForm.circleRate)
    });
  };

  if (analyticsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <div className="bg-gradient-to-r from-slate-900 to-slate-700 rounded-2xl p-6 text-white mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">Admin Control Center ⚙️</h2>
              <p className="opacity-90">Manage the entire Advocate AI Pro platform</p>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold">System Status</div>
              <div className="flex items-center space-x-2 mt-1">
                <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                <span className="text-sm opacity-75">All Systems Operational</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {analytics?.totalUsers || 0}
            </div>
            <p className="text-xs text-muted-foreground">Active platform users</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Templates</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">
              {analytics?.totalTemplates || 0}
            </div>
            <p className="text-xs text-muted-foreground">Legal templates active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documents</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {analytics?.totalDocuments || 0}
            </div>
            <p className="text-xs text-muted-foreground">Generated this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">₹2.4L</div>
            <p className="text-xs text-muted-foreground">This month's earnings</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Management Tabs */}
      <Tabs defaultValue="templates" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="templates" data-testid="tab-templates">Templates</TabsTrigger>
          <TabsTrigger value="locations" data-testid="tab-locations">Locations</TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Templates Management */}
        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Legal Templates</CardTitle>
                  <CardDescription>Manage document templates for lawyers</CardDescription>
                </div>
                <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-blue-500 hover:bg-blue-600" data-testid="button-add-template">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Template
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Create Legal Template</DialogTitle>
                      <DialogDescription>
                        Add a new document template for lawyers to use
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateTemplate} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="template-name">Template Name</Label>
                          <Input
                            id="template-name"
                            value={templateForm.name}
                            onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
                            placeholder="e.g., Sale Deed"
                            required
                            data-testid="input-template-name"
                          />
                        </div>
                        <div>
                          <Label htmlFor="template-category">Category</Label>
                          <Select value={templateForm.category} onValueChange={(value) => setTemplateForm({ ...templateForm, category: value })}>
                            <SelectTrigger data-testid="select-template-category">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="property">Property Documents</SelectItem>
                              <SelectItem value="contract">Contracts</SelectItem>
                              <SelectItem value="agreement">Agreements</SelectItem>
                              <SelectItem value="petition">Petitions</SelectItem>
                              <SelectItem value="notice">Legal Notices</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="template-description">Description</Label>
                        <Input
                          id="template-description"
                          value={templateForm.description}
                          onChange={(e) => setTemplateForm({ ...templateForm, description: e.target.value })}
                          placeholder="Brief description of the template"
                        />
                      </div>

                      <div>
                        <Label htmlFor="template-content">Template Content</Label>
                        <Textarea
                          id="template-content"
                          value={templateForm.content}
                          onChange={(e) => setTemplateForm({ ...templateForm, content: e.target.value })}
                          placeholder="Template content with placeholders like {{buyer_name}}, {{property_address}}"
                          className="min-h-32"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="required-docs">Required Documents (comma-separated)</Label>
                          <Input
                            id="required-docs"
                            value={templateForm.requiredDocuments}
                            onChange={(e) => setTemplateForm({ ...templateForm, requiredDocuments: e.target.value })}
                            placeholder="Aadhaar, PAN, Property Papers"
                          />
                        </div>
                        <div>
                          <Label htmlFor="placeholders">Placeholders (comma-separated)</Label>
                          <Input
                            id="placeholders"
                            value={templateForm.placeholders}
                            onChange={(e) => setTemplateForm({ ...templateForm, placeholders: e.target.value })}
                            placeholder="buyer_name, seller_name, property_address"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end space-x-2">
                        <Button type="button" variant="outline" onClick={() => setIsTemplateDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={createTemplateMutation.isPending}>
                          {createTemplateMutation.isPending ? "Creating..." : "Create Template"}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {!templates || templates.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No templates created yet</p>
                    <p className="text-sm">Start by adding your first template</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Language</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {templates.map((template: any) => (
                        <TableRow key={template.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{template.name}</div>
                              <div className="text-sm text-gray-500">{template.description}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{template.category}</Badge>
                          </TableCell>
                          <TableCell className="capitalize">{template.language}</TableCell>
                          <TableCell>
                            <Badge variant={template.isActive ? "default" : "secondary"}>
                              {template.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button size="sm" variant="outline">
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => deleteTemplateMutation.mutate(template.id)}
                                disabled={deleteTemplateMutation.isPending}
                              >
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Locations Management */}
        <TabsContent value="locations">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>States & Circle Rates</CardTitle>
                  <CardDescription>Manage location-based circle rates for property documents</CardDescription>
                </div>
                <Dialog open={isLocationDialogOpen} onOpenChange={setIsLocationDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-emerald-500 hover:bg-emerald-600" data-testid="button-add-location">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Location
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Location & Circle Rate</DialogTitle>
                      <DialogDescription>
                        Add a new state/district with its circle rate
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateLocation} className="space-y-4">
                      <div>
                        <Label htmlFor="location-state">State</Label>
                        <Input
                          id="location-state"
                          value={locationForm.state}
                          onChange={(e) => setLocationForm({ ...locationForm, state: e.target.value })}
                          placeholder="e.g., Maharashtra"
                          required
                          data-testid="input-location-state"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="location-district">District</Label>
                        <Input
                          id="location-district"
                          value={locationForm.district}
                          onChange={(e) => setLocationForm({ ...locationForm, district: e.target.value })}
                          placeholder="e.g., Mumbai"
                          required
                          data-testid="input-location-district"
                        />
                      </div>

                      <div>
                        <Label htmlFor="location-rate">Circle Rate (₹ per sq ft)</Label>
                        <Input
                          id="location-rate"
                          type="number"
                          step="0.01"
                          value={locationForm.circleRate}
                          onChange={(e) => setLocationForm({ ...locationForm, circleRate: e.target.value })}
                          placeholder="e.g., 15000"
                          required
                          data-testid="input-location-rate"
                        />
                      </div>

                      <div className="flex justify-end space-x-2">
                        <Button type="button" variant="outline" onClick={() => setIsLocationDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={createLocationMutation.isPending}>
                          {createLocationMutation.isPending ? "Adding..." : "Add Location"}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {!locations || locations.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <MapPin className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No locations added yet</p>
                    <p className="text-sm">Start by adding states and districts</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>State</TableHead>
                        <TableHead>District</TableHead>
                        <TableHead>Circle Rate</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {locations.map((location: any) => (
                        <TableRow key={location.id}>
                          <TableCell className="font-medium">{location.state}</TableCell>
                          <TableCell>{location.district}</TableCell>
                          <TableCell>₹{Number(location.circleRate).toLocaleString()} /sq ft</TableCell>
                          <TableCell>
                            <Badge variant={location.isActive ? "default" : "secondary"}>
                              {location.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button size="sm" variant="outline">
                                <Edit className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Management */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>Monitor and manage platform users</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* User Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {analytics?.usersByRole?.map((roleData: any, index: number) => (
                    <div key={index} className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-blue-600">{roleData.count}</div>
                      <div className="text-sm text-gray-600 capitalize">{roleData.role}s</div>
                    </div>
                  ))}
                </div>

                <div className="text-center py-8 text-gray-500">
                  <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>User management interface</p>
                  <p className="text-sm">Detailed user list and controls coming soon</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Platform Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">System Uptime</span>
                    <span className="text-2xl font-bold text-green-600">99.9%</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">API Response Time</span>
                    <span className="text-2xl font-bold text-blue-600">120ms</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Document Success Rate</span>
                    <span className="text-2xl font-bold text-emerald-600">96.2%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">New lawyer registered</div>
                      <div className="text-xs text-gray-500">2 minutes ago</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">Template updated</div>
                      <div className="text-xs text-gray-500">15 minutes ago</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">System maintenance scheduled</div>
                      <div className="text-xs text-gray-500">1 hour ago</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
