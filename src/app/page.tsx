"use client"

import { useState, useEffect } from "react"
import { ChatInterface } from "@/components/chat-interface"
import { PersonaSelector } from "@/components/persona-selector"
import { Card } from "@/components/ui/card"
import { Toaster } from "sonner"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Menu, X, History, MessageCircle, Trash2 } from "lucide-react"
import Image from "next/image"

export type Persona = "corporate" | "tech"

export interface Message {
  id: string
  content: string
  sender: "user" | "bot"
  timestamp: Date
  persona?: Persona
}

export interface Conversation {
  id: string
  title: string
  persona: Persona
  messages: Message[]
  createdAt: Date
  updatedAt: Date
}

export default function Home() {
  const [currentPersona, setCurrentPersona] = useState<Persona>("tech")
  const [messages, setMessages] = useState<Message[]>([])
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null)

  useEffect(() => {
    const savedConversations = localStorage.getItem("ai-chat-conversations")
    if (savedConversations) {
      const parsed = JSON.parse(savedConversations)
      setConversations(
        parsed.map((conv: Conversation) => ({
          ...conv,
          createdAt: new Date(conv.createdAt),
          updatedAt: new Date(conv.updatedAt),
          messages: conv.messages.map((msg: Message) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          })),
        })),
      )
    }
  }, [])

  useEffect(() => {
    if (conversations.length > 0) {
      localStorage.setItem("ai-chat-conversations", JSON.stringify(conversations))
    }
  }, [conversations])

  const addMessage = (content: string, sender: "user" | "bot", persona?: Persona) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      sender,
      timestamp: new Date(),
      persona: sender === "bot" ? persona || currentPersona : undefined,
    }
    setMessages((prev) => {
      const updatedMessages = [...prev, newMessage]

      if (currentConversationId) {
        setConversations((prevConvs) =>
          prevConvs.map((conv) =>
            conv.id === currentConversationId ? { ...conv, messages: updatedMessages, updatedAt: new Date() } : conv,
          ),
        )
      } else if (sender === "user") {
        // Create new conversation when user sends first message
        const newConversation: Conversation = {
          id: Date.now().toString(),
          title: content.slice(0, 50) + (content.length > 50 ? "..." : ""),
          persona: currentPersona,
          messages: updatedMessages,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        setConversations((prev) => [newConversation, ...prev])
        setCurrentConversationId(newConversation.id)
      }

      return updatedMessages
    })
  }

  const handlePersonaSelect = (persona: Persona) => {
    setCurrentPersona(persona)
    setIsMobileSidebarOpen(false)

    const personaNames = {
      corporate: "Avinash Malviya",
      tech: "Akash Kumar Yadav",
    }

    const welcomeMessage: Message = {
      id: `welcome-${persona}-${Date.now()}`,
      content: `Hey! I'm your ${personaNames[persona]} assistant. How can I help you today?`,
      sender: "bot",
      timestamp: new Date(),
      persona,
    }

    setMessages([welcomeMessage])
    setCurrentConversationId(null)
  }

  const handleClearChat = () => {
    const personaNames = {
      corporate: "Avinash Malviya",
      tech: "Akash Kumar Yadav",
    }

    const welcomeMessage: Message = {
      id: `welcome-${currentPersona}-${Date.now()}`,
      content: `Hey! I'm your ${personaNames[currentPersona]} assistant. How can I help you today?`,
      sender: "bot",
      timestamp: new Date(),
      persona: currentPersona,
    }

    setMessages([welcomeMessage])
    setCurrentConversationId(null)
  }

  const loadConversation = (conversation: Conversation) => {
    setMessages(conversation.messages)
    setCurrentPersona(conversation.persona)
    setCurrentConversationId(conversation.id)
    setIsHistoryDrawerOpen(false)
  }

  const deleteConversation = (conversationId: string) => {
    setConversations((prev) => prev.filter((conv) => conv.id !== conversationId))
    if (currentConversationId === conversationId) {
      handleClearChat()
    }
  }

  useState(() => {
    if (messages.length === 0) {
      const welcomeMessage: Message = {
        id: "initial-welcome",
        content: "Hey! I'm your Akash Kumar Yadav assistant. How can I help you today?",
        sender: "bot",
        timestamp: new Date(),
        persona: "tech",
      }
      setMessages([welcomeMessage])
    }
  })

  const personaDisplayNames = {
    corporate: "Avinash Malviya",
    tech: "Akash Kumar Yadav",
  }

  const personaDescriptions = {
    corporate: "Professional product management assistance",
    tech: "Technical expertise and detailed explanations",
  }

  const conversationsByPersona = conversations.reduce(
    (acc, conv) => {
      if (!acc[conv.persona]) acc[conv.persona] = []
      acc[conv.persona].push(conv)
      return acc
    },
    {} as Record<Persona, Conversation[]>,
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-gray-900 dark:via-gray-800 dark:to-emerald-900/20">
      <div className="flex h-screen">
        {/* Mobile Sidebar Overlay */}
        {isMobileSidebarOpen && (
          <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setIsMobileSidebarOpen(false)} />
        )}

        {isHistoryDrawerOpen && (
          <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setIsHistoryDrawerOpen(false)} />
        )}

        <div
          className={`
          fixed transition-transform duration-300 ease-in-out z-50
          w-80 h-full border-r border-border/50 bg-card/95 backdrop-blur-sm p-4 flex flex-col
          ${isHistoryDrawerOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold font-[family-name:var(--font-montserrat)]">Chat History</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setIsHistoryDrawerOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1">
            {conversations.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <MessageCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No conversations yet</p>
                <p className="text-xs">Start chatting to see your history</p>
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(conversationsByPersona).map(([persona, convs]) => (
                  <div key={persona}>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2 px-2">
                      {personaDisplayNames[persona as Persona]}
                    </h3>
                    <div className="space-y-1">
                      {convs.map((conversation) => (
                        <div
                          key={conversation.id}
                          className={`
                            group p-3 rounded-lg cursor-pointer transition-colors
                            hover:bg-accent/50 border border-transparent
                            ${currentConversationId === conversation.id ? "bg-accent border-accent-foreground/20" : ""}
                          `}
                          onClick={() => loadConversation(conversation)}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{conversation.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {conversation.updatedAt.toLocaleDateString()}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                              onClick={(e) => {
                                e.stopPropagation()
                                deleteConversation(conversation.id)
                              }}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Desktop Sidebar - Hidden on mobile and tablet */}
        <div className="hidden xl:flex w-80 h-full border-r border-border/50 bg-card/95 backdrop-blur-sm p-6 flex-col">
          <div className="flex items-center justify-center mb-6">
            <div className="flex items-center gap-2">
              <div className="p-3">
                <Image width={32} height={32} style={{ borderRadius: "50%" }} src="https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1755513764/jpeg_1_rx0x1w.png" alt="AI Assistant" className="w-18 h-18" />
              </div>
            </div>
          </div>
          <div className="flex-1">
            <PersonaSelector currentPersona={currentPersona} onPersonaChange={handlePersonaSelect} />
          </div>

          <Separator className="my-4" />

          <div className="text-center">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Online</span>
            </div>
          </div>
        </div>

        {/* Mobile Sidebar */}
        <div
          className={`
          fixed md:hidden transition-transform duration-300 ease-in-out z-40
          w-80 h-full border-r border-border/50 bg-card/95 backdrop-blur-sm p-6 flex flex-col
          ${isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="p-3 rounded-full bg-primary/10">
                <Image width={32} height={32} src="https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1755513764/jpeg_1_rx0x1w.png" alt="AI Assistant" className="w-8 h-8" />
              </div>
              <h1 className="text-xl font-black font-[family-name:var(--font-montserrat)] bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                AI Assistant
              </h1>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setIsMobileSidebarOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          <p className="text-sm text-muted-foreground font-medium text-center mb-8">
            Choose your preferred communication style
          </p>

          <div className="flex-1">
            <PersonaSelector currentPersona={currentPersona} onPersonaChange={handlePersonaSelect} />
          </div>

          <Separator className="my-4" />

          <div className="text-center">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Online</span>
            </div>
          </div>
        </div>

        {/* Main Chat Area - Full width on mobile/tablet, reduced on desktop */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="p-3 md:p-4 xl:p-6 border-b border-border/50 bg-card/30 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              {/* Mobile menu button - only show on mobile */}
              <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setIsMobileSidebarOpen(true)}>
                <Menu className="h-5 w-5" />
              </Button>

              <Button variant="ghost" size="sm" onClick={() => setIsHistoryDrawerOpen(true)}>
                <History className="h-5 w-5" />
              </Button>

              {/* Mobile/Tablet persona selector - hidden on desktop */}
              <div className="xl:hidden flex-1 min-w-0">
                <Select value={currentPersona} onValueChange={(value: Persona) => handlePersonaSelect(value)}>
                  <SelectTrigger className="w-full max-w-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="p-1 rounded-full bg-primary/10 flex-shrink-0">
                        <Image width={32} height={32} src={currentPersona == 'tech' ? 'https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1756795582/Akash_qrhz9q.jpg': 'https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1756795572/Avinash_peqxa0.jpg'} alt="AI Assistant" />
                      </div>
                      <SelectValue>
                        <span className="truncate">{personaDisplayNames[currentPersona]}</span>
                      </SelectValue>
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="corporate">
                      <div className="flex items-center gap-2">
                        <Image width={32} height={32} src="https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1756795572/Avinash_peqxa0.jpg" alt="Sarah" className="w-6 h-6 rounded-full" />
                        <div>
                          <div className="font-medium">Avinash Malviya</div>
                          <div className="text-xs text-muted-foreground">Professional & polite</div>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="tech">
                      <div className="flex items-center gap-2">
                        <Image width={32} height={32} src="https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1756795582/Akash_qrhz9q.jpg" alt="Marcus" className="w-6 h-6 rounded-full" />
                        <div>
                          <div className="font-medium">Akash Kumar Yadav</div>
                          <div className="text-xs text-muted-foreground">Technical & detailed</div>
                        </div>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Desktop persona info - only show on desktop */}
              <div className="hidden xl:flex items-center gap-3 flex-1 min-w-0">
                <div className="p-2">
                  <Image width={32} height={32} style={{ borderRadius: "50%" }}  src={currentPersona == 'tech' ? 'https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1756795582/Akash_qrhz9q.jpg': 'https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1756795572/Avinash_peqxa0.jpg'} alt="AI Assistant" className="w-8 h-8" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold font-[family-name:var(--font-montserrat)] truncate">
                    {personaDisplayNames[currentPersona]}
                  </h2>
                  <p className="text-sm text-muted-foreground truncate">{personaDescriptions[currentPersona]}</p>
                </div>
              </div>

              {/* Online status - always visible */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground flex-shrink-0">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="hidden sm:inline">Online</span>
              </div>
            </div>
          </div>

          <div className="flex-1 p-2 md:p-4 xl:p-6 overflow-hidden">
            <Card className="h-full shadow-xl border-0 bg-card/50 backdrop-blur-sm">
              <ChatInterface
                messages={messages}
                currentPersona={currentPersona}
                onSendMessage={addMessage}
                onClearChat={handleClearChat}
              />
            </Card>
          </div>
        </div>
      </div>

      <Toaster />
    </div>
  )
}
