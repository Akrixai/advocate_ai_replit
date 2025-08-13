import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";
import { 
  Brain, 
  Upload,
  Lightbulb,
  Target,
  AlertTriangle,
  CheckCircle,
  FileText,
  Gavel,
  TrendingUp,
  Clock
} from "lucide-react";

export default function ArgumentGenius() {
  const { toast } = useToast();
  const [selectedJudge, setSelectedJudge] = useState("");
  const [caseData, setCaseData] = useState("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [strategicArguments, setStrategicArguments] = useState<string[]>([]);

  const { data: cases } = useQuery({
    queryKey: ['/api/cases'],
  });

  const analyzeJudgeMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/judge-analysis', data),
    onSuccess: (response: any) => {
      response.json().then((result: any) => {
        setAnalysisResult(result);
        toast({ title: "Analysis Complete", description: "Judge analysis completed successfully" });
      });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const generateArgumentsMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/ai/generate-arguments', data),
    onSuccess: (response: any) => {
      response.json().then((result: any) => {
        setStrategicArguments(result.arguments || []);
        toast({ title: "Success", description: "Strategic arguments generated" });
      });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
    }
  };

  const handleJudgeAnalysis = () => {
    if (!selectedJudge) {
      toast({ title: "Error", description: "Please enter judge name", variant: "destructive" });
      return;
    }

    analyzeJudgeMutation.mutate({
      judgeName: selectedJudge,
      caseData: caseData ? JSON.parse(caseData) : {}
    });
  };

  const handleGenerateArguments = () => {
    if (!analysisResult) {
      toast({ title: "Error", description: "Please analyze judge first", variant: "destructive" });
      return;
    }

    generateArgumentsMutation.mutate({
      caseData: caseData ? JSON.parse(caseData) : {},
      judgeAnalysis: analysisResult
    });
  };

  const mockJudgeData = {
    "Hon'ble Justice Sharma": {
      successRate: 75,
      preferences: ["Documentary evidence", "Precedent-based arguments", "Constitutional points"],
      riskFactors: ["Weak evidence", "Procedural delays", "Inconsistent precedents"],
      recentOrders: ["Emphasized on documentary proof", "Strict on procedural compliance"]
    },
    "Hon'ble Justice Patel": {
      successRate: 68,
      preferences: ["Witness testimony", "Social justice aspects", "Public interest"],
      riskFactors: ["Technical arguments", "Complex legal theories", "Delayed filings"],
      recentOrders: ["Focused on equitable relief", "Concern for vulnerable parties"]
    }
  };

  const argumentStrategies = [
    {
      type: "Constitutional",
      description: "Arguments based on fundamental rights and constitutional provisions",
      effectiveness: 85,
      icon: Gavel
    },
    {
      type: "Precedent-based",
      description: "Using similar case law and judicial precedents",
      effectiveness: 78,
      icon: FileText
    },
    {
      type: "Statutory",
      description: "Arguments based on specific legal provisions and statutes",
      effectiveness: 72,
      icon: Brain
    },
    {
      type: "Equitable",
      description: "Appeals to fairness and natural justice",
      effectiveness: 65,
      icon: Target
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">Argument Genius 🧠</h2>
              <p className="opacity-90">AI-powered legal argument strategy and judge analysis</p>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold">Success Rate</div>
              <div className="text-2xl font-bold">87%</div>
              <div className="text-sm opacity-75">Average improvement</div>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="judge-analysis" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="judge-analysis" data-testid="tab-judge-analysis">Judge Analysis</TabsTrigger>
          <TabsTrigger value="arguments" data-testid="tab-arguments">Argument Generator</TabsTrigger>
          <TabsTrigger value="strategies" data-testid="tab-strategies">Strategies</TabsTrigger>
          <TabsTrigger value="simulator" data-testid="tab-simulator">Practice Simulator</TabsTrigger>
        </TabsList>

        {/* Judge Analysis Tab */}
        <TabsContent value="judge-analysis">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gavel className="w-5 h-5" />
                  Judge Analysis
                </CardTitle>
                <CardDescription>Analyze judge patterns and preferences for strategic insights</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="judge-name">Judge Name</Label>
                  <Select value={selectedJudge} onValueChange={setSelectedJudge}>
                    <SelectTrigger data-testid="select-judge">
                      <SelectValue placeholder="Select or enter judge name" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Hon'ble Justice Sharma">Hon'ble Justice Sharma</SelectItem>
                      <SelectItem value="Hon'ble Justice Patel">Hon'ble Justice Patel</SelectItem>
                      <SelectItem value="Hon'ble Justice Kumar">Hon'ble Justice Kumar</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="case-data">Case Data (JSON)</Label>
                  <Textarea
                    id="case-data"
                    value={caseData}
                    onChange={(e) => setCaseData(e.target.value)}
                    placeholder='{"type": "civil", "subject": "property dispute", "facts": "..."}'
                    className="min-h-24"
                  />
                </div>

                <div>
                  <Label htmlFor="file-upload">Upload Case File (Optional)</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                      data-testid="input-file-upload"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <Button variant="outline" size="sm">Choose File</Button>
                    </label>
                    {uploadedFile && (
                      <p className="text-sm text-gray-600 mt-2">{uploadedFile.name}</p>
                    )}
                  </div>
                </div>

                <Button
                  onClick={handleJudgeAnalysis}
                  className="w-full"
                  disabled={analyzeJudgeMutation.isPending}
                  data-testid="button-analyze-judge"
                >
                  {analyzeJudgeMutation.isPending ? "Analyzing..." : "Analyze Judge"}
                  <Brain className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            {/* Analysis Results */}
            <Card>
              <CardHeader>
                <CardTitle>Analysis Results</CardTitle>
                <CardDescription>AI-powered insights about the judge</CardDescription>
              </CardHeader>
              <CardContent>
                {!analysisResult && !selectedJudge ? (
                  <div className="text-center py-8 text-gray-500">
                    <Brain className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Select a judge and provide case data</p>
                    <p className="text-sm">Get AI-powered judicial insights</p>
                  </div>
                ) : selectedJudge && mockJudgeData[selectedJudge as keyof typeof mockJudgeData] ? (
                  <div className="space-y-6">
                    {/* Success Rate */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">Success Rate</span>
                        <span className="text-2xl font-bold text-green-600">
                          {mockJudgeData[selectedJudge as keyof typeof mockJudgeData].successRate}%
                        </span>
                      </div>
                      <Progress value={mockJudgeData[selectedJudge as keyof typeof mockJudgeData].successRate} className="h-2" />
                    </div>

                    {/* Preferences */}
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        Preferences
                      </h4>
                      <div className="space-y-2">
                        {mockJudgeData[selectedJudge as keyof typeof mockJudgeData].preferences.map((pref, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-sm">{pref}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Risk Factors */}
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-orange-600" />
                        Risk Factors
                      </h4>
                      <div className="space-y-2">
                        {mockJudgeData[selectedJudge as keyof typeof mockJudgeData].riskFactors.map((risk, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                            <span className="text-sm">{risk}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recent Orders */}
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-600" />
                        Recent Insights
                      </h4>
                      <div className="space-y-2">
                        {mockJudgeData[selectedJudge as keyof typeof mockJudgeData].recentOrders.map((order, index) => (
                          <Alert key={index} className="py-2">
                            <AlertDescription className="text-sm">{order}</AlertDescription>
                          </Alert>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>Start judge analysis to see results</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Arguments Tab */}
        <TabsContent value="arguments">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    Strategic Arguments
                  </CardTitle>
                  <CardDescription>AI-generated arguments tailored to judge preferences</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Button
                      onClick={handleGenerateArguments}
                      disabled={!analysisResult || generateArgumentsMutation.isPending}
                      data-testid="button-generate-arguments"
                    >
                      {generateArgumentsMutation.isPending ? "Generating..." : "Generate Strategic Arguments"}
                      <Target className="w-4 h-4 ml-2" />
                    </Button>

                    {strategicArguments.length > 0 ? (
                      <div className="space-y-4">
                        <h3 className="font-semibold">Generated Arguments:</h3>
                        {strategicArguments.map((argument, index) => (
                          <Card key={index} className="p-4 border-l-4 border-l-blue-500">
                            <div className="flex items-start space-x-3">
                              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                                <span className="text-xs font-semibold text-blue-600">{index + 1}</span>
                              </div>
                              <div className="flex-1">
                                <p className="text-sm">{argument}</p>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <Target className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>Complete judge analysis first</p>
                        <p className="text-sm">Then generate strategic arguments</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Argument Strategy Guide */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Argument Effectiveness</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {argumentStrategies.map((strategy, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <strategy.icon className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium">{strategy.type}</span>
                        </div>
                        <Badge variant="outline">{strategy.effectiveness}%</Badge>
                      </div>
                      <p className="text-xs text-gray-600">{strategy.description}</p>
                      <Progress value={strategy.effectiveness} className="h-1" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Strategies Tab */}
        <TabsContent value="strategies">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {argumentStrategies.map((strategy, index) => (
              <Card key={index} className="cursor-pointer transition-all hover:shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <strategy.icon className="w-5 h-5 text-purple-600" />
                    {strategy.type}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">{strategy.description}</p>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Effectiveness</span>
                      <span className="text-lg font-bold text-purple-600">{strategy.effectiveness}%</span>
                    </div>
                    <Progress value={strategy.effectiveness} className="h-2" />
                  </div>
                  <Button variant="outline" size="sm" className="w-full mt-4">
                    View Examples
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Practice Simulator Tab */}
        <TabsContent value="simulator">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Court Argument Simulator
              </CardTitle>
              <CardDescription>Practice your arguments with AI-powered simulation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-500">
                <TrendingUp className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium mb-2">Practice Simulator</h3>
                <p className="mb-4">Interactive AI simulation to practice your legal arguments</p>
                <p className="text-sm text-gray-400">Feature coming soon - AI will simulate judge responses and provide feedback</p>
                <Button variant="outline" className="mt-4" disabled>
                  Start Practice Session
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
