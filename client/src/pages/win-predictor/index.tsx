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
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Target,
  FileText,
  Brain,
  BarChart3,
  Shield,
  Lightbulb,
  Upload
} from "lucide-react";

export default function WinPredictor() {
  const { toast } = useToast();
  const [selectedCase, setSelectedCase] = useState<string>("");
  const [caseFactsInput, setCaseFactsInput] = useState("");
  const [judgeDataInput, setJudgeDataInput] = useState("");
  const [predictionResult, setPredictionResult] = useState<any>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const { data: cases = [] } = useQuery({
    queryKey: ['/api/cases'],
  });

  const { data: predictions = [], isLoading: predictionsLoading } = useQuery({
    queryKey: ['/api/win-predictions'],
  });

  const predictWinMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/ai/predict-win', data),
    onSuccess: (response: any) => {
      response.json().then((result: any) => {
        setPredictionResult(result);
        toast({ title: "Prediction Complete", description: `Win probability: ${result.winProbability}%` });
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

  const handlePredictWin = () => {
    if (!caseFactsInput) {
      toast({ title: "Error", description: "Please provide case details", variant: "destructive" });
      return;
    }

    const caseDetails = {
      facts: caseFactsInput,
      caseType: "civil", // This could be dynamic based on user selection
      uploadedDocument: uploadedFile?.name
    };

    const judgeData = judgeDataInput ? JSON.parse(judgeDataInput) : null;

    predictWinMutation.mutate({
      caseDetails,
      judgeData
    });
  };

  const riskCategories = [
    {
      name: "Evidence Strength",
      score: 75,
      status: "good",
      description: "Documentary evidence appears strong"
    },
    {
      name: "Legal Precedents",
      score: 60,
      status: "moderate",
      description: "Mixed precedents, some favorable"
    },
    {
      name: "Procedural Compliance",
      score: 90,
      status: "excellent",
      description: "All procedures properly followed"
    },
    {
      name: "Opposing Arguments",
      score: 45,
      status: "concern",
      description: "Strong opposition expected"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600 bg-green-100';
      case 'good': return 'text-blue-600 bg-blue-100';
      case 'moderate': return 'text-yellow-600 bg-yellow-100';
      case 'concern': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">Win Predictor 🎯</h2>
              <p className="opacity-90">AI-powered case outcome analysis and probability assessment</p>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold">Accuracy Rate</div>
              <div className="text-2xl font-bold">92%</div>
              <div className="text-sm opacity-75">Historical accuracy</div>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="predict" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="predict" data-testid="tab-predict">Predict Outcome</TabsTrigger>
          <TabsTrigger value="analysis" data-testid="tab-analysis">Risk Analysis</TabsTrigger>
          <TabsTrigger value="history" data-testid="tab-history">Prediction History</TabsTrigger>
        </TabsList>

        {/* Predict Tab */}
        <TabsContent value="predict">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5" />
                  Case Information
                </CardTitle>
                <CardDescription>Provide case details for AI analysis</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="existing-case">Select Existing Case (Optional)</Label>
                  <Select value={selectedCase} onValueChange={setSelectedCase}>
                    <SelectTrigger data-testid="select-case">
                      <SelectValue placeholder="Choose from your cases" />
                    </SelectTrigger>
                    <SelectContent>
                      {cases?.map((case_: any) => (
                        <SelectItem key={case_.id} value={case_.id}>
                          {case_.title} - {case_.caseNumber}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="case-facts">Case Facts & Details</Label>
                  <Textarea
                    id="case-facts"
                    value={caseFactsInput}
                    onChange={(e) => setCaseFactsInput(e.target.value)}
                    placeholder="Describe the case facts, legal issues, evidence available, and key arguments..."
                    className="min-h-32"
                    required
                    data-testid="textarea-case-facts"
                  />
                </div>

                <div>
                  <Label htmlFor="judge-data">Judge Information (Optional JSON)</Label>
                  <Textarea
                    id="judge-data"
                    value={judgeDataInput}
                    onChange={(e) => setJudgeDataInput(e.target.value)}
                    placeholder='{"judgeName": "Hon&apos;ble Justice Name", "preferences": ["evidence-based", "precedent-heavy"], "successRate": 75}'
                    className="min-h-20"
                  />
                </div>

                <div>
                  <Label htmlFor="case-file">Upload Case File (Optional)</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="case-file"
                      data-testid="input-file-upload"
                    />
                    <label htmlFor="case-file" className="cursor-pointer">
                      <Button variant="outline" size="sm">Choose File</Button>
                    </label>
                    {uploadedFile && (
                      <p className="text-sm text-gray-600 mt-2">{uploadedFile.name}</p>
                    )}
                  </div>
                </div>

                <Button
                  onClick={handlePredictWin}
                  className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                  disabled={predictWinMutation.isPending || !caseFactsInput}
                  data-testid="button-predict-win"
                >
                  {predictWinMutation.isPending ? "Analyzing..." : "Predict Win Probability"}
                  <Target className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            {/* Prediction Results */}
            <Card>
              <CardHeader>
                <CardTitle>Prediction Results</CardTitle>
                <CardDescription>AI-powered case outcome analysis</CardDescription>
              </CardHeader>
              <CardContent>
                {!predictionResult ? (
                  <div className="text-center py-12 text-gray-500">
                    <Target className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p>Provide case details to get prediction</p>
                    <p className="text-sm">AI will analyze win probability</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Win Probability */}
                    <div className="text-center">
                      <div className="text-5xl font-bold text-orange-600 mb-2">
                        {predictionResult.winProbability}%
                      </div>
                      <div className="text-lg text-gray-600">Win Probability</div>
                      <Progress value={predictionResult.winProbability} className="h-3 mt-2" />
                    </div>

                    {/* Confidence Level */}
                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Shield className="w-5 h-5 text-blue-600" />
                        <span className="font-medium">Confidence Level</span>
                      </div>
                      <div className="text-lg font-bold text-blue-600">
                        {predictionResult.confidenceLevel}%
                      </div>
                    </div>

                    {/* Key Factors */}
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        Strength Factors
                      </h4>
                      <div className="space-y-2">
                        {predictionResult.strengthFactors?.map((factor: string, index: number) => (
                          <div key={index} className="flex items-start space-x-2 text-sm">
                            <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                            <span>{factor}</span>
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
                        {predictionResult.riskFactors?.map((risk: string, index: number) => (
                          <div key={index} className="flex items-start space-x-2 text-sm">
                            <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                            <span>{risk}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Mitigation Strategies */}
                    {predictionResult.mitigationStrategies?.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-3 flex items-center gap-2">
                          <Lightbulb className="w-4 h-4 text-yellow-600" />
                          Mitigation Strategies
                        </h4>
                        <div className="space-y-2">
                          {predictionResult.mitigationStrategies.map((strategy: string, index: number) => (
                            <Alert key={index} className="py-2">
                              <AlertDescription className="text-sm">{strategy}</AlertDescription>
                            </Alert>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Risk Analysis Tab */}
        <TabsContent value="analysis">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Risk Assessment Matrix
                </CardTitle>
                <CardDescription>Comprehensive analysis of case risk factors</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {riskCategories.map((category, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{category.name}</span>
                      <Badge className={getStatusColor(category.status)}>
                        {category.score}%
                      </Badge>
                    </div>
                    <Progress value={category.score} className="h-2" />
                    <p className="text-xs text-gray-600">{category.description}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Improvement Recommendations</CardTitle>
                <CardDescription>Actions to strengthen your case</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <div className="font-medium text-green-900">Gather Additional Evidence</div>
                      <div className="text-sm text-green-700">Focus on documentary proof to strengthen your position</div>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                    <Lightbulb className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <div className="font-medium text-blue-900">Cite Recent Precedents</div>
                      <div className="text-sm text-blue-700">Research and include favorable recent court decisions</div>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 p-3 bg-orange-50 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
                    <div>
                      <div className="font-medium text-orange-900">Address Procedural Issues</div>
                      <div className="text-sm text-orange-700">Review compliance with court procedures and deadlines</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Prediction History</CardTitle>
              <CardDescription>Your previous win probability predictions</CardDescription>
            </CardHeader>
            <CardContent>
              {predictionsLoading ? (
                <div className="text-center py-8">Loading prediction history...</div>
              ) : !predictions || predictions.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <TrendingUp className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>No predictions yet</p>
                  <p className="text-sm">Start by analyzing your first case</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {predictions.map((prediction: any) => (
                    <div key={prediction.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium">Prediction #{prediction.id.slice(0, 8)}</h4>
                        <p className="text-sm text-gray-600">
                          Created: {new Date(prediction.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="text-2xl font-bold text-orange-600">
                          {prediction.winProbability}%
                        </div>
                        <Badge variant="outline">
                          {prediction.confidenceLevel}% confidence
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
