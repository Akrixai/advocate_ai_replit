import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  Download, 
  Eye, 
  Edit, 
  Share2,
  Printer,
  ZoomIn,
  ZoomOut
} from 'lucide-react';

interface DocumentViewerProps {
  document?: {
    id: string;
    name: string;
    type: string;
    content: string;
    status: string;
    createdAt: string;
    metadata?: any;
  };
  onEdit?: (documentId: string) => void;
  onDownload?: (documentId: string) => void;
  onShare?: (documentId: string) => void;
}

export function DocumentViewer({ document, onEdit, onDownload, onShare }: DocumentViewerProps) {
  const [zoom, setZoom] = useState(100);

  if (!document) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-96 text-gray-500">
          <div className="text-center">
            <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p>No document selected</p>
            <p className="text-sm">Select a document to preview</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 10, 200));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 10, 50));

  return (
    <div className="space-y-4">
      {/* Document Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                {document.name}
              </CardTitle>
              <CardDescription>
                Created on {new Date(document.createdAt).toLocaleDateString()}
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant={document.status === 'completed' ? 'default' : 'secondary'}>
                {document.status}
              </Badge>
              <Badge variant="outline">{document.type}</Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Document Tabs */}
      <Tabs defaultValue="preview" className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="preview" data-testid="tab-preview">Preview</TabsTrigger>
            <TabsTrigger value="metadata" data-testid="tab-metadata">Details</TabsTrigger>
            <TabsTrigger value="history" data-testid="tab-history">History</TabsTrigger>
          </TabsList>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleZoomOut}
              disabled={zoom <= 50}
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <span className="text-sm text-gray-600">{zoom}%</span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleZoomIn}
              disabled={zoom >= 200}
            >
              <ZoomIn className="w-4 h-4" />
            </Button>

            {onEdit && (
              <Button variant="outline" size="sm" onClick={() => onEdit(document.id)}>
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            )}

            <Button variant="outline" size="sm">
              <Printer className="w-4 h-4 mr-2" />
              Printer
            </Button>

            {onShare && (
              <Button variant="outline" size="sm" onClick={() => onShare(document.id)}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            )}

            {onDownload && (
              <Button onClick={() => onDownload(document.id)} data-testid="button-download">
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
            )}
          </div>
        </div>

        {/* Preview Tab */}
        <TabsContent value="preview">
          <Card>
            <CardContent className="p-0">
              <div 
                className="bg-white border rounded-lg p-8 min-h-96 max-h-screen overflow-auto"
                style={{ fontSize: `${zoom}%` }}
              >
                <div className="max-w-4xl mx-auto">
                  {/* Document Content */}
                  <div 
                    className="prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: document.content }}
                    data-testid="document-content"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Metadata Tab */}
        <TabsContent value="metadata">
          <Card>
            <CardHeader>
              <CardTitle>Document Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Document ID</label>
                  <p className="text-sm text-gray-900">{document.id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Type</label>
                  <p className="text-sm text-gray-900">{document.type}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <p className="text-sm text-gray-900 capitalize">{document.status}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Created</label>
                  <p className="text-sm text-gray-900">
                    {new Date(document.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {document.metadata && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Additional Information</label>
                  <div className="mt-2 space-y-2">
                    {Object.entries(document.metadata).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-sm text-gray-600 capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}:
                        </span>
                        <span className="text-sm text-gray-900">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Document History</CardTitle>
              <CardDescription>Changes and updates to this document</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">Document created</div>
                    <div className="text-xs text-gray-500">
                      {new Date(document.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>

                {document.status === 'completed' && (
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Document finalized</div>
                      <div className="text-xs text-gray-500">Processing completed</div>
                    </div>
                  </div>
                )}

                <div className="text-center py-4 text-gray-500 text-sm">
                  No additional history available
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
