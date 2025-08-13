import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";
import { OCRScanner } from "@/components/document/ocr-scanner";
import { DocumentViewer } from "@/components/document/document-viewer";
import { 
  FileText, 
  Upload, 
  Scan,
  Download,
  CheckCircle,
  AlertCircle,
  Calculator,
  MapPin,
  Signature,
  Eye
} from "lucide-react";

export default function DocumentAutomation() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [selectedLocation, setSelectedLocation] = useState<string>("");
  const [currentStep, setCurrentStep] = useState(1);
  const [extractedData, setExtractedData] = useState<any>(null);
  const [malkiyatData, setMalkiyatData] = useState<any>(null);
  const [documents, setDocuments] = useState<File[]>([]);

  const { data: templates = [] } = useQuery({
    queryKey: ['/api/templates'],
  });

  const { data: locations = [] } = useQuery({
    queryKey: ['/api/locations'],
  });

  const { data: automations = [], isLoading: automationsLoading } = useQuery({
    queryKey: ['/api/document-automations'],
  });

  const createAutomationMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/document-automations', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/document-automations'] });
      toast({ title: "Success", description: "Document automation created successfully" });
      setCurrentStep(1);
      setExtractedData(null);
      setMalkiyatData(null);
      setDocuments([]);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const processOCRMutation = useMutation({
    mutationFn: (data: { imageData: string; documentType: string }) => 
      apiRequest('POST', '/api/ocr/process', data),
    onSuccess: (response: any) => {
      response.json().then((data: any) => {
        setExtractedData(data.extractedData);
        setCurrentStep(3);
        toast({ title: "Success", description: "Documents processed successfully" });
      });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
    setCurrentStep(2);
  };

  const handleFileUpload = (files: FileList | null) => {
    if (files) {
      const fileArray = Array.from(files);
      setDocuments(fileArray);
    }
  };

  const handleOCRProcess = async () => {
    if (documents.length === 0) {
      toast({ title: "Error", description: "Please upload documents first", variant: "destructive" });
      return;
    }

    // Convert first document to base64 for processing
    const file = documents[0];
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      processOCRMutation.mutate({
        imageData: base64,
        documentType: 'property_document'
      });
    };
    reader.readAsDataURL(file);
  };

  const calculateMalkiyat = () => {
    if (!extractedData?.landArea || !selectedLocation) {
      toast({ title: "Error", description: "Please provide land area and select location", variant: "destructive" });
      return;
    }

    const location = locations?.find((loc: any) => loc.id === selectedLocation);
    if (!location) return;

    const landArea = parseFloat(extractedData.landArea);
    const circleRate = parseFloat(location.circleRate);
    const malkiyatValue = landArea * circleRate;
    const stampDuty = malkiyatValue * 0.05; // 5% stamp duty
    const registrationFee = malkiyatValue * 0.01; // 1% registration fee

    setMalkiyatData({
      landArea,
      circleRate,
      malkiyatValue,
      stampDuty,
      registrationFee,
      totalAmount: malkiyatValue + stampDuty + registrationFee
    });

    setCurrentStep(4);
  };

  const handleDocumentGeneration = () => {
    const automationData = {
      templateId: selectedTemplate,
      locationId: selectedLocation,
      extractedData,
      landArea: malkiyatData?.landArea,
      malkiyatValue: malkiyatData?.malkiyatValue,
      stampDuty: malkiyatData?.stampDuty,
      registrationFee: malkiyatData?.registrationFee,
    };

    createAutomationMutation.mutate(automationData);
  };

  const selectedTemplateData = templates?.find((t: any) => t.id === selectedTemplate);
  const selectedLocationData = locations?.find((l: any) => l.id === selectedLocation);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl p-6 text-white">
          <h2 className="text-3xl font-bold mb-2">Smart Document Automation 📄</h2>
          <p className="opacity-90">AI-powered legal document creation with OCR scanning</p>
        </div>
      </div>

      <Tabs defaultValue="create" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="create" data-testid="tab-create">Create Document</TabsTrigger>
          <TabsTrigger value="history" data-testid="tab-history">Document History</TabsTrigger>
        </TabsList>

        {/* Create Document Tab */}
        <TabsContent value="create">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Process Steps */}
            <div className="lg:col-span-2 space-y-6">
              {/* Step Progress */}
              <Card>
                <CardHeader>
                  <CardTitle>Document Creation Process</CardTitle>
                  <CardDescription>Follow these steps to create your legal document</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    {[1, 2, 3, 4, 5].map((step) => (
                      <div
                        key={step}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                          step <= currentStep
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        {step}
                      </div>
                    ))}
                  </div>
                  <Progress value={(currentStep / 5) * 100} className="h-2" />
                  <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <span>Template</span>
                    <span>Upload</span>
                    <span>Process</span>
                    <span>Calculate</span>
                    <span>Generate</span>
                  </div>
                </CardContent>
              </Card>

              {/* Step 1: Template Selection */}
              {currentStep === 1 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Step 1: Select Template
                    </CardTitle>
                    <CardDescription>Choose the type of legal document you want to create</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {templates?.map((template: any) => (
                        <Card
                          key={template.id}
                          className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                            selectedTemplate === template.id ? 'ring-2 ring-blue-500' : ''
                          }`}
                          onClick={() => handleTemplateSelect(template.id)}
                        >
                          <CardContent className="p-4">
                            <h3 className="font-semibold mb-2">{template.name}</h3>
                            <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                            <div className="flex items-center justify-between">
                              <Badge variant="outline">{template.category}</Badge>
                              <Badge variant="secondary" className="capitalize">{template.language}</Badge>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 2: Document Upload */}
              {currentStep === 2 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Upload className="w-5 h-5" />
                      Step 2: Upload Documents
                    </CardTitle>
                    <CardDescription>
                      Upload the required documents for: {selectedTemplateData?.name}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium mb-2">Upload Required Documents</h3>
                        <p className="text-gray-600 mb-4">
                          Required: {selectedTemplateData?.requiredDocuments?.join(', ') || 'Property documents, ID proofs'}
                        </p>
                        <input
                          type="file"
                          multiple
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileUpload(e.target.files)}
                          className="hidden"
                          id="document-upload"
                          data-testid="input-document-upload"
                        />
                        <label htmlFor="document-upload">
                          <Button variant="outline" className="cursor-pointer">
                            Choose Files
                          </Button>
                        </label>
                      </div>

                      {documents.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="font-medium">Uploaded Files:</h4>
                          {documents.map((file, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span className="text-sm">{file.name}</span>
                              <Badge variant="secondary">{(file.size / 1024 / 1024).toFixed(2)} MB</Badge>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex space-x-3">
                        <Button
                          onClick={() => setCurrentStep(1)}
                          variant="outline"
                        >
                          Back
                        </Button>
                        <Button
                          onClick={handleOCRProcess}
                          disabled={documents.length === 0 || processOCRMutation.isPending}
                          data-testid="button-process-documents"
                        >
                          {processOCRMutation.isPending ? "Processing..." : "Process Documents"}
                          <Scan className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 3: Review Extracted Data */}
              {currentStep === 3 && extractedData && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      Step 3: Review Extracted Data
                    </CardTitle>
                    <CardDescription>Verify and edit the OCR extracted information</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {extractedData.names && (
                        <div>
                          <Label>Names Found</Label>
                          <div className="space-y-1">
                            {extractedData.names.map((name: string, index: number) => (
                              <Input key={index} defaultValue={name} />
                            ))}
                          </div>
                        </div>
                      )}

                      {extractedData.landArea && (
                        <div>
                          <Label>Land Area</Label>
                          <Input defaultValue={extractedData.landArea} />
                        </div>
                      )}

                      {extractedData.surveyNumber && (
                        <div>
                          <Label>Survey Number</Label>
                          <Input defaultValue={extractedData.surveyNumber} />
                        </div>
                      )}

                      {extractedData.khataNumber && (
                        <div>
                          <Label>Khata Number</Label>
                          <Input defaultValue={extractedData.khataNumber} />
                        </div>
                      )}
                    </div>

                    <div>
                      <Label>Select Location for Circle Rate</Label>
                      <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                        <SelectTrigger data-testid="select-location">
                          <SelectValue placeholder="Choose state and district" />
                        </SelectTrigger>
                        <SelectContent>
                          {locations?.map((location: any) => (
                            <SelectItem key={location.id} value={location.id}>
                              {location.state} - {location.district} (₹{Number(location.circleRate).toLocaleString()}/sq ft)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex space-x-3">
                      <Button onClick={() => setCurrentStep(2)} variant="outline">
                        Back
                      </Button>
                      <Button
                        onClick={calculateMalkiyat}
                        disabled={!selectedLocation}
                        data-testid="button-calculate-malkiyat"
                      >
                        Calculate Malkiyat
                        <Calculator className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 4: Malkiyat Calculation */}
              {currentStep === 4 && malkiyatData && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calculator className="w-5 h-5 text-blue-600" />
                      Step 4: Malkiyat Calculation
                    </CardTitle>
                    <CardDescription>Review the calculated property values and charges</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
                          <span className="font-medium">Land Area:</span>
                          <span>{malkiyatData.landArea} sq ft</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
                          <span className="font-medium">Circle Rate:</span>
                          <span>₹{malkiyatData.circleRate.toLocaleString()}/sq ft</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-green-50 rounded">
                          <span className="font-medium">Malkiyat Value:</span>
                          <span className="font-bold text-green-600">₹{malkiyatData.malkiyatValue.toLocaleString()}</span>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex justify-between items-center p-3 bg-orange-50 rounded">
                          <span className="font-medium">Stamp Duty (5%):</span>
                          <span>₹{malkiyatData.stampDuty.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-orange-50 rounded">
                          <span className="font-medium">Registration Fee (1%):</span>
                          <span>₹{malkiyatData.registrationFee.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-purple-50 rounded">
                          <span className="font-medium">Total Amount:</span>
                          <span className="font-bold text-purple-600">₹{malkiyatData.totalAmount.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-3 mt-6">
                      <Button onClick={() => setCurrentStep(3)} variant="outline">
                        Back
                      </Button>
                      <Button
                        onClick={handleDocumentGeneration}
                        disabled={createAutomationMutation.isPending}
                        data-testid="button-generate-document"
                      >
                        {createAutomationMutation.isPending ? "Generating..." : "Generate Document"}
                        <FileText className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Current Selection */}
              {selectedTemplateData && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Selected Template</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="font-medium">{selectedTemplateData.name}</div>
                      <Badge variant="outline">{selectedTemplateData.category}</Badge>
                      <p className="text-xs text-gray-600">{selectedTemplateData.description}</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {selectedLocationData && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Selected Location
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="font-medium">{selectedLocationData.state}</div>
                      <div className="text-sm text-gray-600">{selectedLocationData.district}</div>
                      <div className="text-sm">
                        Circle Rate: ₹{Number(selectedLocationData.circleRate).toLocaleString()}/sq ft
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Process Guide */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Process Guide</CardTitle>
                </CardHeader>
                <CardContent className="text-xs space-y-2">
                  <div className="flex items-start space-x-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5"></div>
                    <div>Select appropriate legal template</div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5"></div>
                    <div>Upload required documents (ID, property papers)</div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5"></div>
                    <div>AI extracts data using OCR technology</div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5"></div>
                    <div>Calculate malkiyat based on circle rates</div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5"></div>
                    <div>Generate final document with digital signature</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Document History</CardTitle>
              <CardDescription>Your previously created documents</CardDescription>
            </CardHeader>
            <CardContent>
              {automationsLoading ? (
                <div className="text-center py-8">Loading document history...</div>
              ) : !automations || automations.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No documents generated yet</p>
                  <p className="text-sm">Start by creating your first document</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {automations.map((automation: any) => (
                    <div key={automation.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          automation.status === 'completed' ? 'bg-green-100' :
                          automation.status === 'processing' ? 'bg-blue-100' : 'bg-orange-100'
                        }`}>
                          {automation.status === 'completed' ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : automation.status === 'processing' ? (
                            <FileText className="w-5 h-5 text-blue-600" />
                          ) : (
                            <AlertCircle className="w-5 h-5 text-orange-600" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-medium">Document #{automation.id.slice(0, 8)}</h4>
                          <p className="text-sm text-gray-600">
                            Created: {new Date(automation.createdAt).toLocaleDateString()}
                          </p>
                          {automation.malkiyatValue && (
                            <p className="text-sm text-gray-500">
                              Value: ₹{Number(automation.malkiyatValue).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={
                          automation.status === 'completed' ? 'default' :
                          automation.status === 'processing' ? 'secondary' : 'outline'
                        }>
                          {automation.status}
                        </Badge>
                        {automation.status === 'completed' && (
                          <div className="flex space-x-1">
                            <Button size="sm" variant="outline">
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline">
                              <Download className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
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
