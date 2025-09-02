"use client"

import type React from "react"

import { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Send, User, Copy, Trash2, AlertCircle } from "lucide-react"
import type { Message, Persona } from "@/app/page"
import Image from "next/image"

interface ChatInterfaceProps {
  messages: Message[]
  currentPersona: Persona
  onSendMessage: (content: string, sender: "user" | "bot", persona?: Persona) => void
  onClearChat: () => void
}

export function ChatInterface({ messages, currentPersona, onSendMessage, onClearChat }: ChatInterfaceProps) {
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const userMessageCount = messages.filter((msg) => msg.sender === "user").length
  const MESSAGE_LIMIT = 5
  const isLimitReached = userMessageCount >= MESSAGE_LIMIT

  useEffect(() => {
    const scrollContainer = scrollAreaRef.current?.querySelector("[data-radix-scroll-area-viewport]")
    if (scrollContainer) {
      scrollContainer.scrollTo({
        top: scrollContainer.scrollHeight,
        behavior: "smooth",
      })
    }
  }, [messages, isTyping])

  useEffect(() => {
    if (inputRef.current && !isTyping) {
      inputRef.current.focus()
    }
  }, [currentPersona, isTyping])

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast({
        title: "Copied!",
        description: "Message copied to clipboard",
        duration: 2000,
      })
    } catch {
      toast({
        title: "Copy failed",
        description: "Unable to copy message",
        variant: "destructive",
        duration: 2000,
      })
    }
  }

  const handleSend = async () => {
    if (!input.trim() || isTyping || isLimitReached) return

    const userMessage = input.trim()
    setInput("")
    setError(null)
    onSendMessage(userMessage, "user")

    setIsTyping(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          persona: currentPersona,
          conversationHistory: messages.slice(-6),
          messageCount: userMessageCount + 1,
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      if (data.error) {
        throw new Error(data.error)
      }

      onSendMessage(data.response, "bot", currentPersona)
    } catch (error) {
      console.error("Error getting AI response:", error)
      const errorMessage =
        "I'm having trouble connecting right now. Please check your internet connection and try again!"
      setError(errorMessage)
      onSendMessage(errorMessage, "bot", currentPersona)
    } finally {
      setIsTyping(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
    if (error) {
      setError(null)
    }
  }

  const getPersonaStyle = (persona?: Persona) => {
    switch (persona) {
      case "corporate":
        return "bg-blue-100 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800"
      case "tech":
        return "bg-purple-100 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800"
      default:
        return "bg-muted"
    }
  }

  const getPersonaName = (persona?: Persona) => {
    switch (persona) {
      case "corporate":
        return "Avinash Malviya"
      case "tech":
        return "Akash Kumar Yadav"
      default:
        return "AI Assistant"
    }
  }

  return (
    <TooltipProvider>
      <>
        <div className="flex items-center justify-between p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className={getPersonaStyle(currentPersona)}>
                <Image width={32} height={32} src={currentPersona == 'tech' ? 'https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1756795582/Akash_qrhz9q.jpg': 'https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1756795572/Avinash_peqxa0.jpg'} alt="AI Assistant" />
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-medium">{getPersonaName(currentPersona)}</h3>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <p className="text-xs text-muted-foreground">{isTyping ? "Typing..." : "Online"}</p>
              </div>
            </div>
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearChat}
                disabled={messages.length <= 1}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Clear conversation</TooltipContent>
          </Tooltip>
        </div>

        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full px-4" ref={scrollAreaRef}>
            <div className="space-y-4 py-4 min-h-0">
              {messages.map((message, index) => (
                <div
                  key={message.id}
                  className={`group flex gap-3 animate-in slide-in-from-bottom-2 duration-300 ${
                    message.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {message.sender === "bot" && (
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className={getPersonaStyle(message.persona)}>
                        <Image width={32} height={32} src={currentPersona == 'tech' ? 'https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1756795582/Akash_qrhz9q.jpg': 'https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1756795572/Avinash_peqxa0.jpg'} alt="AI Assistant" />
                      </AvatarFallback>
                    </Avatar>
                  )}

                  <div
                    className={`relative max-w-[70%] rounded-lg p-3 transition-all duration-200 hover:shadow-md ${
                      message.sender === "user"
                        ? "bg-primary text-primary-foreground"
                        : getPersonaStyle(message.persona)
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>

                    <div className="flex items-center justify-between mt-2">
                      <p className="text-xs opacity-70">
                        {message.timestamp.toLocaleDateString('en-IN')}
                      </p>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                            onClick={() => copyToClipboard(message.content)}
                          >
                            <Copy size={12} />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Copy message</TooltipContent>
                      </Tooltip>
                    </div>
                  </div>

                  {message.sender === "user" && (
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        <User size={16} />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-3 justify-start animate-in slide-in-from-bottom-2 duration-300">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className={getPersonaStyle(currentPersona)}>
                      <Image width={32} height={32} src={currentPersona == 'tech' ? 'https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1756795582/Akash_qrhz9q.jpg': 'https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1756795572/Avinash_peqxa0.jpg'} alt="AI Assistant" />
                    </AvatarFallback>
                  </Avatar>
                  <div className={`rounded-lg p-3 ${getPersonaStyle(currentPersona)}`}>
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
                      <div
                        className="w-2 h-2 bg-current rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-current rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        <div className="border-t p-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          {error && (
            <div className="flex items-center gap-2 mb-3 p-2 bg-destructive/10 text-destructive rounded-md text-sm">
              <AlertCircle size={16} />
              <span>Connection error - please try again</span>
            </div>
          )}

          {isLimitReached && (
            <div className="flex items-center gap-2 mb-3 p-3 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 rounded-md text-sm border border-amber-200 dark:border-amber-800">
              <AlertCircle size={16} />
              <div>
                <p className="font-medium">Message limit reached</p>
                <p className="text-xs opacity-80">
                  You&apos;ve used all {MESSAGE_LIMIT} messages. Clear the chat to continue.
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={
                isLimitReached
                  ? "Message limit reached - clear chat to continue"
                  : `Message ${getPersonaName(currentPersona)}...`
              }
              className="flex-1 transition-all duration-200 focus:ring-2"
              disabled={isTyping || isLimitReached}
              maxLength={500}
              aria-label="Type your message"
            />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping || isLimitReached}
                  className="transition-all duration-200 hover:scale-105"
                  aria-label="Send message"
                >
                  <Send size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{isLimitReached ? "Message limit reached" : "Send message (Enter)"}</TooltipContent>
            </Tooltip>
          </div>

          <p className="text-xs text-muted-foreground mt-2 text-center">
            {isLimitReached ? (
              "Clear chat to send more messages"
            ) : (
              <>
                Press Enter to send • {input.length}/500 characters • {userMessageCount}/{MESSAGE_LIMIT} messages used
              </>
            )}
          </p>
        </div>
      </>
    </TooltipProvider>
  )
}


type ToastOptions = {
  title: string
  description?: string
  variant?: "default" | "destructive"
  duration?: number
}

export function useToast() {
  const toast = useCallback((options: ToastOptions) => {
    // Replace this with your toast implementation, e.g. using a context or a library
    alert(`${options.title}${options.description ? ": " + options.description : ""}`)
  }, [])

  return { toast }
}
