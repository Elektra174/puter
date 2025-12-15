import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Send, Bot, User, Loader2, Paperclip, X, FileText, Image } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import type { Message } from "@shared/schema";

declare global {
  interface Window {
    puter: {
      ai: {
        chat: (message: string | Array<{role: string, content: string}>, options?: { model?: string; stream?: boolean }) => Promise<any>;
      };
    };
  }
}

interface FileAttachment {
  id: string;
  name: string;
  type: string;
  extractedText?: string;
  isImage?: boolean;
  imageBase64?: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [attachment, setAttachment] = useState<FileAttachment | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "text/plain",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Unsupported file",
        description: "Please upload PDF, DOCX, TXT, or image files (JPEG, PNG, GIF, WebP)",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload file");
      }

      const data = await response.json();
      setAttachment({
        id: crypto.randomUUID(),
        name: data.name,
        type: data.type,
        extractedText: data.extractedText,
        isImage: data.isImage,
        imageBase64: data.imageBase64,
      });

      toast({
        title: "File attached",
        description: `${file.name} is ready to be sent with your message`,
      });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to process the file",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const sendMessage = async (userMessage: string) => {
    setIsLoading(true);
    setStreamingContent("");

    try {
      let messageContent = userMessage;
      
      if (attachment) {
        if (attachment.extractedText) {
          messageContent = `[Attached document content]:\n${attachment.extractedText}\n\n[User question]:\n${userMessage}`;
        } else if (attachment.isImage && attachment.imageBase64) {
          messageContent = `[Image attached: ${attachment.name}]\n\n${userMessage}`;
        }
      }

      const chatHistory = messages.map(m => ({
        role: m.role,
        content: m.content
      }));
      chatHistory.push({ role: "user", content: messageContent });

      const response = await window.puter.ai.chat(chatHistory, {
        model: 'claude-sonnet-4-20250514',
        stream: true
      });

      let fullContent = "";
      for await (const part of response) {
        if (part?.text) {
          fullContent += part.text;
          setStreamingContent(fullContent);
        }
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: fullContent,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, assistantMessage]);
      setStreamingContent("");
      setAttachment(null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to get response",
        variant: "destructive",
      });
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: input.trim(),
      timestamp: Date.now(),
      attachments: attachment ? [{
        id: attachment.id,
        name: attachment.name,
        type: attachment.type,
        preview: attachment.isImage ? `data:${attachment.type};base64,${attachment.imageBase64}` : undefined,
      }] : undefined,
    };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    sendMessage(userMessage.content);
    
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setAttachment(null);
    setStreamingContent("");
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const textarea = e.target;
    textarea.style.height = "auto";
    textarea.style.height = Math.min(textarea.scrollHeight, 200) + "px";
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) return <Image className="h-4 w-4" />;
    return <FileText className="h-4 w-4" />;
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full bg-background" data-testid="chat-page">
        <AppSidebar 
          onNewChat={handleNewChat}
          onOpenSettings={() => {}}
          hasMessages={messages.length > 0}
          firstMessagePreview={messages[0]?.content}
        />

        <main className="flex-1 flex flex-col">
          <header className="flex items-center justify-between gap-2 p-4 border-b">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <h1 className="font-semibold flex-1 text-center">AI Chat</h1>
            <div className="w-10" />
          </header>

          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            <div className="max-w-3xl mx-auto space-y-6">
              {messages.length === 0 && !streamingContent ? (
                <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Bot className="h-8 w-8 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold mb-2" data-testid="text-welcome-title">How can I help you today?</h2>
                  <p className="text-muted-foreground max-w-md" data-testid="text-welcome-subtitle">
                    Start a conversation with the AI assistant. You can also attach PDF, DOCX, or image files.
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Powered by Puter AI
                  </p>
                </div>
              ) : (
                <>
                  {messages.map((message) => (
                    <div 
                      key={message.id} 
                      className={`flex gap-4 ${message.role === "user" ? "justify-end" : "justify-start"}`}
                      data-testid={`message-${message.role}-${message.id}`}
                    >
                      {message.role === "assistant" && (
                        <Avatar className="h-8 w-8 shrink-0">
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            <Bot className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                      )}
                      <div className="flex flex-col gap-2 max-w-[80%]">
                        {message.attachments && message.attachments.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {message.attachments.map(att => (
                              <div key={att.id} className="flex items-center gap-2">
                                {att.preview ? (
                                  <img 
                                    src={att.preview} 
                                    alt={att.name} 
                                    className="h-20 w-20 object-cover rounded-lg border"
                                  />
                                ) : (
                                  <Badge variant="secondary" className="gap-1">
                                    {getFileIcon(att.type)}
                                    {att.name}
                                  </Badge>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                        <div 
                          className={`rounded-2xl px-4 py-3 ${
                            message.role === "user" 
                              ? "bg-primary text-primary-foreground" 
                              : "bg-muted"
                          }`}
                        >
                          <p className="whitespace-pre-wrap text-sm leading-relaxed" data-testid={`text-message-content-${message.id}`}>
                            {message.content}
                          </p>
                        </div>
                      </div>
                      {message.role === "user" && (
                        <Avatar className="h-8 w-8 shrink-0">
                          <AvatarFallback className="bg-secondary">
                            <User className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  ))}
                </>
              )}
              
              {streamingContent && (
                <div className="flex gap-4 justify-start">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      <Bot className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-2xl px-4 py-3 max-w-[80%]">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">
                      {streamingContent}
                    </p>
                  </div>
                </div>
              )}
              
              {isLoading && !streamingContent && (
                <div className="flex gap-4 justify-start" data-testid="loading-indicator">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      <Bot className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-2xl px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm text-muted-foreground">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-4 border-t bg-background/80 backdrop-blur-sm">
            <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
              {attachment && (
                <div className="mb-2 flex items-center gap-2">
                  <Badge variant="secondary" className="gap-2 pr-1">
                    {getFileIcon(attachment.type)}
                    <span className="max-w-[200px] truncate">{attachment.name}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 ml-1"
                      onClick={() => setAttachment(null)}
                      data-testid="button-remove-attachment"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                </div>
              )}
              <div className="relative flex items-end gap-2 rounded-2xl border bg-background p-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt,.jpeg,.jpg,.png,.gif,.webp"
                  onChange={handleFileUpload}
                  className="hidden"
                  data-testid="input-file"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading || isLoading}
                  className="shrink-0"
                  data-testid="button-attach-file"
                >
                  {isUploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Paperclip className="h-4 w-4" />
                  )}
                </Button>
                <Textarea
                  ref={textareaRef}
                  value={input}
                  onChange={handleTextareaChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Type your message..."
                  className="min-h-[44px] max-h-[200px] resize-none border-0 bg-transparent focus-visible:ring-0 text-base"
                  rows={1}
                  data-testid="input-message"
                />
                <Button 
                  type="submit" 
                  size="icon"
                  disabled={!input.trim() || isLoading}
                  className="shrink-0"
                  data-testid="button-send"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-center text-muted-foreground mt-2">
                Powered by Puter AI
              </p>
            </form>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
