import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, 
  MessageCircle, 
  Calendar, 
  Bell,
  CheckCircle,
  Clock,
  User,
  Phone,
  Mail,
  Star,
  TrendingUp
} from "lucide-react";
import { useAuth } from "@/lib/auth";

export default function UserDashboard() {
  const { user } = useAuth();
  
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/analytics/user-stats'],
  });

  const { data: notifications } = useQuery({
    queryKey: ['/api/notifications'],
  });

  const serviceOptions = [
    {
      title: "Document Request",
      description: "Request legal document preparation",
      icon: FileText,
      action: "Request Document",
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      title: "Legal Consultation",
      description: "Get advice from qualified lawyers",
      icon: MessageCircle,
      action: "Book Consultation",
      gradient: "from-emerald-500 to-teal-500"
    },
    {
      title: "Case Status",
      description: "Track your ongoing legal matters",
      icon: TrendingUp,
      action: "Check Status",
      gradient: "from-purple-500 to-pink-500"
    }
  ];

  const recentActivities = [
    {
      type: "document",
      title: "Sale Deed Requested",
      description: "Document preparation in progress",
      time: "2 hours ago",
      status: "processing"
    },
    {
      type: "consultation",
      title: "Legal Consultation Completed",
      description: "Session with Adv. Sharma",
      time: "1 day ago",
      status: "completed"
    },
    {
      type: "update",
      title: "Document Ready",
      description: "Your rental agreement is ready for review",
      time: "3 days ago",
      status: "completed"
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
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-6 text-white mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">Welcome, {user?.fullName}! 👋</h2>
              <p className="opacity-90">Your trusted legal service platform</p>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold">Account Status</div>
              <div className="flex items-center space-x-2 mt-1">
                <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                <span className="text-sm opacity-75 capitalize">{user?.subscriptionPlan}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Service Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {serviceOptions.map((service, index) => (
            <Card key={index} className="cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-1 group">
              <CardContent className="p-6">
                <div className={`w-12 h-12 bg-gradient-to-r ${service.gradient} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <service.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{service.title}</h3>
                <p className="text-sm text-gray-600 mb-4">{service.description}</p>
                <Button className="w-full" variant="outline" data-testid={`button-${service.title.toLowerCase().replace(' ', '-')}`}>
                  {service.action}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Account Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Requests</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">2</div>
            <p className="text-xs text-muted-foreground">Documents in progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">7</div>
            <p className="text-xs text-muted-foreground">Successfully completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Consultations</CardTitle>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">3</div>
            <p className="text-xs text-muted-foreground">Legal sessions attended</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="activity" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="activity" data-testid="tab-activity">Recent Activity</TabsTrigger>
          <TabsTrigger value="documents" data-testid="tab-documents">My Documents</TabsTrigger>
          <TabsTrigger value="profile" data-testid="tab-profile">Profile</TabsTrigger>
        </TabsList>

        {/* Activity Tab */}
        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Recent Activity
              </CardTitle>
              <CardDescription>Your latest interactions and updates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-start space-x-4 p-4 border border-gray-100 rounded-lg">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    activity.status === 'completed' ? 'bg-green-100' :
                    activity.status === 'processing' ? 'bg-blue-100' : 'bg-gray-100'
                  }`}>
                    {activity.status === 'completed' ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : activity.status === 'processing' ? (
                      <Clock className="w-5 h-5 text-blue-600" />
                    ) : (
                      <FileText className="w-5 h-5 text-gray-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{activity.title}</h4>
                    <p className="text-sm text-gray-600">{activity.description}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                  </div>
                  <Badge variant={activity.status === 'completed' ? 'default' : 'secondary'}>
                    {activity.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>My Documents</CardTitle>
              <CardDescription>All your requested and completed documents</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-8 h-8 text-blue-500" />
                    <div>
                      <h4 className="font-medium">Sale Deed Agreement</h4>
                      <p className="text-sm text-gray-600">Property transaction document</p>
                      <p className="text-xs text-gray-500">Requested: 2 days ago</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="secondary">In Progress</Badge>
                    <div className="mt-2">
                      <Progress value={75} className="h-2 w-24" />
                      <p className="text-xs text-gray-500">75% complete</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-8 h-8 text-green-500" />
                    <div>
                      <h4 className="font-medium">Rental Agreement</h4>
                      <p className="text-sm text-gray-600">Residential lease contract</p>
                      <p className="text-xs text-gray-500">Completed: 1 week ago</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge>Completed</Badge>
                    <div className="mt-2">
                      <Button size="sm" variant="outline">Download</Button>
                    </div>
                  </div>
                </div>

                <div className="text-center py-8 text-gray-500">
                  <p className="text-sm">Need a new document?</p>
                  <Button className="mt-2" data-testid="button-request-document">
                    Request Document
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Profile Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xl font-bold">
                      {user?.fullName?.charAt(0) || user?.username?.charAt(0) || 'U'}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{user?.fullName}</h3>
                    <p className="text-sm text-gray-600">@{user?.username}</p>
                    <Badge variant="outline" className="mt-1 capitalize">
                      {user?.role}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Mail className="w-4 h-4 text-gray-500" />
                    <span className="text-sm">{user?.email}</span>
                  </div>
                  {user?.phone && (
                    <div className="flex items-center space-x-3">
                      <Phone className="w-4 h-4 text-gray-500" />
                      <span className="text-sm">{user?.phone}</span>
                    </div>
                  )}
                </div>

                <div className="pt-4">
                  <Button variant="outline" className="w-full">
                    Edit Profile
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Account Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Subscription Plan</span>
                    <Badge className="capitalize">{user?.subscriptionPlan}</Badge>
                  </div>
                  <p className="text-xs text-gray-500">
                    {user?.subscriptionExpiry 
                      ? `Expires: ${new Date(user.subscriptionExpiry).toLocaleDateString()}`
                      : 'No expiry date'
                    }
                  </p>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Account Status</span>
                    <Badge variant={user?.isActive ? 'default' : 'secondary'}>
                      {user?.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Member Since</span>
                    <span className="text-sm text-gray-600">
                      {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
                    </span>
                  </div>
                </div>

                <div className="pt-4">
                  <Button className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600">
                    Upgrade Plan
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
