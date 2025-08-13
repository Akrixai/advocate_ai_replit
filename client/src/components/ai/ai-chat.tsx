import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  Bot, 
  Send, 
  User, 
  FileText, 
  Lightbulb,
  MessageSquare,
  Sparkles
} from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  draftType?: string;
}

interface AiChatProps {
  onDraftGenerated?: (draft: { content: string; type: string; prompt: string }) => void;
  initialContext?: any;
}

export function AiChat({ onDraftGenerated, initialContext }: AiChatProps) {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Hello! I\'m your AI legal assistant. I can help you draft legal documents, analyze cases, and provide legal insights. How can I assist you today?',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedDraftType, setSelectedDraftType] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const draftTypes = [
    { value: 'petition', label: 'Petition' },
    { value: 'application', label: 'Application' },
    { value: 'affidavit', label: 'Affidavit' },
    { value: 'notice', label: 'Legal Notice' },
    { value: 'agreement', label: 'Agreement' },
    { value: 'contract', label: 'Contract' },
    { value: 'response', label: 'Response' },
    { value: 'appeal', label: 'Appeal' }
  ];

  useEffect(() => {
    // Auto-scroll to bottom when new messages are added
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const generateAIResponse = async (userMessage: string): Promise<string> => {
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Mock AI responses based on user input
    const lowerInput = userMessage.toLowerCase();
    
    if (lowerInput.includes('draft') || lowerInput.includes('document')) {
      return `I can help you draft a legal document. Based on your request, I recommend creating a ${selectedDraftType || 'petition'}. Here are the key elements we should include:

1. **Heading/Title**: Proper court designation and case details
2. **Parties**: Complete details of all parties involved
3. **Facts**: Chronological statement of facts
4. **Legal Grounds**: Relevant legal provisions and precedents
5. **Prayer**: Specific relief sought
6. **Verification**: Proper attestation and signature

Would you like me to generate a draft based on these elements? Please provide more specific details about your case.`;
    }

    if (lowerInput.includes('case') || lowerInput.includes('analyze')) {
      return `I can analyze your case from multiple angles:

**Legal Analysis:**
- Strength of evidence
- Applicable legal provisions
- Relevant precedents
- Procedural requirements

**Strategic Considerations:**
- Timeline and deadlines
- Court preferences
- Opposition arguments
- Settlement possibilities

Please share the case details, and I'll provide a comprehensive analysis with actionable insights.`;
    }

    if (lowerInput.includes('precedent') || lowerInput.includes('citation')) {
      return `For legal precedents and citations, I can help you:

1. **Find Relevant Cases**: Based on your legal issue
2. **Analyze Precedents**: Determine applicability to your case
3. **Verify Citations**: Ensure accuracy and current status
4. **Format References**: According to legal standards

What specific legal issue or area of law are you researching?`;
    }

    return `I understand you're looking for legal assistance. I can help with:

• **Document Drafting**: Petitions, applications, contracts, notices
• **Case Analysis**: Legal strategy and precedent research  
• **Compliance Review**: Ensuring documents meet legal standards
• **Legal Research**: Finding relevant laws and cases

Could you please be more specific about what type of legal help you need?`;
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const aiResponse = await generateAIResponse(userMessage.content);
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: aiResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);

      // Check if this looks like a draft generation request
      if (userMessage.content.toLowerCase().includes('generate') || 
          userMessage.content.toLowerCase().includes('draft')) {
        
        if (onDraftGenerated && selectedDraftType) {
          onDraftGenerated({
            content: aiResponse,
            type: selectedDraftType,
            prompt: userMessage.content
          });
        }
      }

    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get AI response. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickPrompts = [
    "Help me draft a petition",
    "Analyze case strengths",
    "Find relevant precedents",
    "Review document compliance"
  ];

  const handleQuickPrompt = (prompt: string) => {
    setInput(prompt);
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-blue-600" />
              AI Legal Assistant
            </CardTitle>
            <CardDescription>
              Get instant legal help, document drafting, and case analysis
            </CardDescription>
          </div>
          <Badge variant="outline" className="flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            GPT-4o
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col space-y-4">
        {/* Document Type Selection */}
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Document Type:</label>
          <Select value={selectedDraftType} onValueChange={setSelectedDraftType}>
            <SelectTrigger className="w-48" data-testid="select-draft-type">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {draftTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 h-96 pr-4" ref={scrollAreaRef}>
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`flex items-start space-x-2 max-w-[80%] ${
                    message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      message.type === 'user'
                        ? 'bg-blue-500'
                        : 'bg-gradient-to-r from-purple-500 to-blue-500'
                    }`}
                  >
                    {message.type === 'user' ? (
                      <User className="w-4 h-4 text-white" />
                    ) : (
                      <Bot className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <div
                    className={`p-3 rounded-lg ${
                      message.type === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                    <div className="text-xs opacity-75 mt-2">
                      {message.timestamp.toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-gray-100 p-3 rounded-lg">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Quick Prompts */}
        {messages.length === 1 && (
          <div className="space-y-2">
            <label className="text-xs font-medium text-gray-500">Quick Actions:</label>
            <div className="flex flex-wrap gap-2">
              {quickPrompts.map((prompt, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickPrompt(prompt)}
                  className="text-xs"
                  data-testid={`quick-prompt-${index}`}
                >
                  {prompt}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="flex items-center space-x-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything about legal matters..."
            className="flex-1"
            disabled={isTyping}
            data-testid="input-ai-chat"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!input.trim() || isTyping}
            size="icon"
            data-testid="button-send-message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>

        <div className="text-xs text-gray-500 text-center">
          AI responses are generated for assistance only. Always verify legal advice with qualified professionals.
        </div>
      </CardContent>
    </Card>
  );
}
