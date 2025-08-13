import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, 
  Scale, 
  Brain, 
  TrendingUp, 
  Calendar, 
  AlertCircle,
  Clock,
  CheckCircle,
  Users,
  Award,
  Zap
} from "lucide-react";
import { Link } from "wouter";

export default function LawyerDashboard() {
  const { data: stats = {}, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/analytics/user-stats'],
  });

  const { data: cases = [], isLoading: casesLoading } = useQuery({
    queryKey: ['/api/cases'],
  });

  const { data: documents = [], isLoading: documentsLoading } = useQuery({
    queryKey: ['/api/document-automations'],
  });

  const { data: notifications = [] } = useQuery({
    queryKey: ['/api/notifications'],
  });

  const quickActions = [
    {
      title: "Document Automation",
      description: "Create legal documents with AI",
      icon: FileText,
      href: "/document-automation",
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      title: "eCourt Integration",
      description: "Sync with court systems",
      icon: Scale,
      href: "/ecourt-integration",
      gradient: "from-emerald-500 to-teal-500"
    },
    {
      title: "Argument Genius",
      description: "AI-powered case arguments",
      icon: Brain,
      href: "/argument-genius",
      gradient: "from-purple-500 to-pink-500"
    },
    {
      title: "Win Predictor",
      description: "Predict case outcomes",
      icon: TrendingUp,
      href: "/win-predictor",
      gradient: "from-orange-500 to-red-500"
    }
  ];

  const recentActivities = [
    {
      type: "document",
      title: "Sale Deed Generated",
      description: "Auto-generated for Sharma vs Patel case",
      time: "2 hours ago",
      status: "completed"
    },
    {
      type: "case",
      title: "Case Analysis Complete",
      description: "AI insights for Case #2024/123",
      time: "4 hours ago",
      status: "completed"
    },
    {
      type: "hearing",
      title: "Upcoming Hearing",
      description: "Tomorrow 10:00 AM - District Court",
      time: "1 day",
      status: "pending"
    },
    {
      type: "prediction",
      title: "Win Probability Updated",
      description: "73% success rate for ongoing case",
      time: "2 days ago",
      status: "info"
    }
  ];

  if (statsLoading) {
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
        <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl p-6 text-white mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">Welcome back, Counselor! ⚖️</h2>
              <p className="opacity-90">Your AI-powered legal assistant is ready to help</p>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold">Today</div>
              <div className="text-sm opacity-75">{new Date().toLocaleDateString()}</div>
            </div>
          </div>
        </div>

        {/* AI Insights Card */}
        <Card className="border border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center flex-shrink-0">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-2">AI Legal Insight</h3>
                <p className="text-gray-700 text-sm mb-4">
                  Based on your recent cases, I recommend focusing on property documentation this week. 
                  Your success rate is highest in this area, and there are 3 pending matters that need attention.
                </p>
                <div className="flex space-x-3">
                  <Button size="sm" className="bg-blue-500 hover:bg-blue-600">
                    View Details
                  </Button>
                  <Button size="sm" variant="outline">
                    Set Reminder
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {quickActions.map((action, index) => (
          <Link key={index} href={action.href}>
            <Card className="cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-1 group">
              <CardContent className="p-6">
                <div className={`w-12 h-12 bg-gradient-to-r ${action.gradient} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <action.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{action.title}</h3>
                <p className="text-sm text-gray-600">{action.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {stats?.usage?.documentsGenerated || 0}
            </div>
            <p className="text-xs text-muted-foreground">Documents Generated</p>
            <div className="mt-2">
              <Progress value={((stats?.usage?.documentsGenerated || 0) / 50) * 100} className="h-2" />
              <p className="text-xs text-gray-500 mt-1">of 50 monthly limit</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Cases</CardTitle>
            <Scale className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">
              {stats?.totalCases || 0}
            </div>
            <p className="text-xs text-muted-foreground">Total cases managed</p>
            <div className="flex items-center mt-2">
              <Badge variant="outline" className="text-xs">
                +12% this month
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Queries</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {stats?.usage?.aiQueriesUsed || 0}
            </div>
            <p className="text-xs text-muted-foreground">AI consultations</p>
            <div className="mt-2">
              <Progress value={((stats?.usage?.aiQueriesUsed || 0) / 100) * 100} className="h-2" />
              <p className="text-xs text-gray-500 mt-1">of 100 monthly limit</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="recent" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="recent" data-testid="tab-recent">Recent Activity</TabsTrigger>
          <TabsTrigger value="cases" data-testid="tab-cases">Active Cases</TabsTrigger>
          <TabsTrigger value="documents" data-testid="tab-documents">Documents</TabsTrigger>
          <TabsTrigger value="insights" data-testid="tab-insights">AI Insights</TabsTrigger>
        </TabsList>

        {/* Recent Activity Tab */}
        <TabsContent value="recent">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Recent Activity
              </CardTitle>
              <CardDescription>Your latest legal work and AI interactions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-start space-x-4 p-4 border border-gray-100 rounded-lg">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    activity.status === 'completed' ? 'bg-green-100' :
                    activity.status === 'pending' ? 'bg-orange-100' : 'bg-blue-100'
                  }`}>
                    {activity.status === 'completed' ? (
                      <CheckCircle className={`w-5 h-5 text-green-600`} />
                    ) : activity.status === 'pending' ? (
                      <AlertCircle className={`w-5 h-5 text-orange-600`} />
                    ) : (
                      <Zap className={`w-5 h-5 text-blue-600`} />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{activity.title}</h4>
                    <p className="text-sm text-gray-600">{activity.description}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Cases Tab */}
        <TabsContent value="cases">
          <Card>
            <CardHeader>
              <CardTitle>Active Cases</CardTitle>
              <CardDescription>Your current legal matters</CardDescription>
            </CardHeader>
            <CardContent>
              {casesLoading ? (
                <div className="text-center py-8">Loading cases...</div>
              ) : !cases || cases.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Scale className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No active cases found</p>
                  <p className="text-sm">Start by adding your first case</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cases.slice(0, 5).map((case_: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div>
                        <h4 className="font-medium">{case_.title}</h4>
                        <p className="text-sm text-gray-600">Case #{case_.caseNumber}</p>
                        <p className="text-xs text-gray-500">{case_.stage || 'Active'}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline">{case_.caseStatus || 'Active'}</Badge>
                        {case_.nextHearing && (
                          <p className="text-xs text-gray-500 mt-1">
                            Next: {new Date(case_.nextHearing).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Recent Documents</CardTitle>
              <CardDescription>Your generated legal documents</CardDescription>
            </CardHeader>
            <CardContent>
              {documentsLoading ? (
                <div className="text-center py-8">Loading documents...</div>
              ) : !documents || documents.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No documents generated yet</p>
                  <p className="text-sm">Start with document automation</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {documents.slice(0, 5).map((doc: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FileText className="w-8 h-8 text-blue-500" />
                        <div>
                          <h4 className="font-medium">Document #{doc.id.slice(0, 8)}</h4>
                          <p className="text-sm text-gray-600">Status: {doc.status}</p>
                          <p className="text-xs text-gray-500">
                            Created: {new Date(doc.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Badge variant={doc.status === 'completed' ? 'default' : 'secondary'}>
                        {doc.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Insights Tab */}
        <TabsContent value="insights">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  Performance Analytics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Case Success Rate</span>
                  <span className="text-2xl font-bold text-green-600">87%</span>
                </div>
                <Progress value={87} className="h-2" />
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Document Accuracy</span>
                  <span className="text-2xl font-bold text-blue-600">94%</span>
                </div>
                <Progress value={94} className="h-2" />
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Client Satisfaction</span>
                  <span className="text-2xl font-bold text-purple-600">92%</span>
                </div>
                <Progress value={92} className="h-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-orange-600" />
                  Achievements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg">
                  <div className="text-2xl">🏆</div>
                  <div>
                    <div className="font-medium text-gray-900">Legal Eagle</div>
                    <div className="text-sm text-gray-600">Generated 100+ documents</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg">
                  <div className="text-2xl">⚖️</div>
                  <div>
                    <div className="font-medium text-gray-900">AI Master</div>
                    <div className="text-sm text-gray-600">500+ AI consultations</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg opacity-60">
                  <div className="text-2xl">🎯</div>
                  <div>
                    <div className="font-medium text-gray-900">Case Champion</div>
                    <div className="text-sm text-gray-600">Win 50 cases (47/50)</div>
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
