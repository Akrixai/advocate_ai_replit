import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Upload, 
  Scan, 
  CheckCircle, 
  AlertTriangle, 
  FileText,
  Camera,
  X
} from 'lucide-react';

interface OCRScannerProps {
  onScanComplete?: (extractedData: any) => void;
  onError?: (error: string) => void;
  acceptedTypes?: string[];
  maxFiles?: number;
}

interface ScanResult {
  fileName: string;
  extractedData: any;
  confidence: number;
  status: 'success' | 'error' | 'processing';
  error?: string;
}

export function OCRScanner({ 
  onScanComplete, 
  onError,
  acceptedTypes = ['image/*', '.pdf'],
  maxFiles = 5
}: OCRScannerProps) {
  const { toast } = useToast();
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [scanResults, setScanResults] = useState<ScanResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    if (files.length === 0) return;
    
    if (uploadedFiles.length + files.length > maxFiles) {
      toast({
        title: "Too many files",
        description: `Maximum ${maxFiles} files allowed`,
        variant: "destructive"
      });
      return;
    }

    // Validate file types
    const invalidFiles = files.filter(file => {
      if (acceptedTypes.includes('image/*') && file.type.startsWith('image/')) return false;
      if (acceptedTypes.includes('.pdf') && file.type === 'application/pdf') return false;
      return !acceptedTypes.some(type => file.type === type);
    });

    if (invalidFiles.length > 0) {
      toast({
        title: "Invalid file type",
        description: "Please upload only supported file types",
        variant: "destructive"
      });
      return;
    }

    setUploadedFiles(prev => [...prev, ...files]);
  }, [uploadedFiles, maxFiles, acceptedTypes, toast]);

  const removeFile = useCallback((index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    setScanResults(prev => prev.filter((_, i) => i !== index));
  }, []);

  const processOCR = async (file: File): Promise<ScanResult> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      
      reader.onload = () => {
        // Simulate OCR processing with mock data
        setTimeout(() => {
          const mockData = {
            names: ['John Doe', 'Jane Smith'],
            aadhaarNumbers: ['1234 5678 9012'],
            panNumbers: ['ABCDE1234F'],
            landArea: '2.5',
            surveyNumber: '123/A',
            khataNumber: '456',
            amounts: ['500000', '25000'],
            addresses: ['123 Main Street, City'],
            dates: ['2024-01-15']
          };

          resolve({
            fileName: file.name,
            extractedData: mockData,
            confidence: Math.floor(Math.random() * 20) + 80, // 80-100%
            status: 'success'
          });
        }, 2000);
      };

      reader.onerror = () => {
        resolve({
          fileName: file.name,
          extractedData: null,
          confidence: 0,
          status: 'error',
          error: 'Failed to read file'
        });
      };

      reader.readAsDataURL(file);
    });
  };

  const startScanning = async () => {
    if (uploadedFiles.length === 0) {
      toast({
        title: "No files selected",
        description: "Please upload files to scan",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setScanResults([]);

    const results: ScanResult[] = [];

    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i];
      setProgress(((i + 1) / uploadedFiles.length) * 100);
      
      try {
        const result = await processOCR(file);
        results.push(result);
        setScanResults([...results]);

        if (result.status === 'success' && onScanComplete) {
          onScanComplete(result.extractedData);
        }
      } catch (error) {
        const errorResult: ScanResult = {
          fileName: file.name,
          extractedData: null,
          confidence: 0,
          status: 'error',
          error: 'Processing failed'
        };
        results.push(errorResult);
        setScanResults([...results]);

        if (onError) {
          onError(`Failed to process ${file.name}`);
        }
      }
    }

    setIsProcessing(false);

    const successCount = results.filter(r => r.status === 'success').length;
    toast({
      title: "Scanning Complete",
      description: `Successfully processed ${successCount} of ${results.length} documents`
    });
  };

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scan className="w-5 h-5" />
            OCR Document Scanner
          </CardTitle>
          <CardDescription>
            Upload documents for AI-powered text extraction and data parsing
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* File Upload Area */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
              <div className="flex flex-col items-center space-y-4">
                <div className="p-3 bg-blue-100 rounded-full">
                  <Upload className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">Upload Documents</h3>
                  <p className="text-sm text-gray-600">
                    Drag and drop files or click to browse
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Supports: Images (JPG, PNG), PDF files (Max {maxFiles} files)
                  </p>
                </div>
                <input
                  type="file"
                  multiple
                  accept={acceptedTypes.join(',')}
                  onChange={handleFileUpload}
                  className="hidden"
                  id="ocr-file-upload"
                  data-testid="input-ocr-upload"
                />
                <label htmlFor="ocr-file-upload">
                  <Button variant="outline" className="cursor-pointer">
                    <Camera className="w-4 h-4 mr-2" />
                    Choose Files
                  </Button>
                </label>
              </div>
            </div>

            {/* Uploaded Files List */}
            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Uploaded Files ({uploadedFiles.length})</h4>
                <div className="space-y-2">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FileText className="w-4 h-4 text-gray-500" />
                        <div>
                          <div className="text-sm font-medium">{file.name}</div>
                          <div className="text-xs text-gray-500">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Scan Button */}
            <Button
              onClick={startScanning}
              disabled={uploadedFiles.length === 0 || isProcessing}
              className="w-full"
              data-testid="button-start-scanning"
            >
              {isProcessing ? (
                <>
                  <Scan className="w-4 h-4 mr-2 animate-spin" />
                  Processing... ({Math.round(progress)}%)
                </>
              ) : (
                <>
                  <Scan className="w-4 h-4 mr-2" />
                  Start OCR Scanning
                </>
              )}
            </Button>

            {/* Progress Bar */}
            {isProcessing && (
              <div className="space-y-2">
                <Progress value={progress} className="h-2" />
                <p className="text-sm text-gray-600 text-center">
                  Processing documents with AI-powered OCR...
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Scan Results */}
      {scanResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Extraction Results</CardTitle>
            <CardDescription>OCR extracted data from your documents</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {scanResults.map((result, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    {result.status === 'success' ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                    )}
                    <span className="font-medium">{result.fileName}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {result.status === 'success' && (
                      <Badge variant="outline">
                        {result.confidence}% confidence
                      </Badge>
                    )}
                    <Badge variant={result.status === 'success' ? 'default' : 'destructive'}>
                      {result.status}
                    </Badge>
                  </div>
                </div>

                {result.status === 'success' && result.extractedData && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    {Object.entries(result.extractedData).map(([key, value]) => (
                      <div key={key} className="space-y-1">
                        <div className="font-medium text-gray-700 capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </div>
                        <div className="text-gray-600">
                          {Array.isArray(value) ? value.join(', ') : String(value)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {result.status === 'error' && (
                  <Alert variant="destructive">
                    <AlertTriangle className="w-4 h-4" />
                    <AlertDescription>
                      {result.error || 'Failed to process document'}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
