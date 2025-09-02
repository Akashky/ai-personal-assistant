"use client"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Briefcase, Code } from "lucide-react"
import type { Persona } from "@/app/page"
import Image from "next/image"

interface PersonaSelectorProps {
  currentPersona: Persona
  onPersonaChange: (persona: Persona) => void
}

const personas = {
  corporate: {
    name: "Avinash Malviya",
    role: "Project Manager",
    icon: Briefcase,
    image: "https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1756795572/Avinash_peqxa0.jpg",
    description:
      "Your project manager who oversees project planning, execution, and delivery by coordinating teams, managing timelines, budgets, and resources to ensure successful completion of projects aligned with business goals.",
    gradient: "from-blue-500 to-indigo-600",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-200 dark:border-blue-800",
    textColor: "text-blue-700 dark:text-blue-300",
    example: "Good day! How may I assist you today?",
    traits: ["Professional", "Formal", "Structured"],
    mood: "💼 Business Ready",
  },
  tech: {
    name: "Akash Kumar Yadav",
    role: "Tech Expert",
    icon: Code,
    image: "https://res.cloudinary.com/akashyadavcodingmind/image/upload/v1756795582/Akash_qrhz9q.jpg",
    description:
      "Your technical expert who dives deep into details, explains complex concepts clearly, and loves sharing knowledge about technology and programming.",
    gradient: "from-purple-500 to-violet-600",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-200 dark:border-purple-800",
    textColor: "text-purple-700 dark:text-purple-300",
    example: "Greetings! Let's dive into the technical details.",
    traits: ["Technical", "Detailed", "Expert"],
    mood: "🤓 Deep Dive Mode",
  },
}

export function PersonaSelector({ currentPersona, onPersonaChange }: PersonaSelectorProps) {
  return (
    <TooltipProvider>
      <div className="space-y-3">
        <div className="text-center mb-4">
          <h2 className="text-lg font-bold font-[family-name:var(--font-montserrat)] mb-1">Meet Your Assistants</h2>
          <p className="text-sm text-muted-foreground">Choose who you&apos;d like to chat with today</p>
        </div>

        {Object.entries(personas).map(([key, persona]) => {
          const Icon = persona.icon
          const isActive = currentPersona === key

          return (
            <Tooltip key={key}>
              <TooltipTrigger asChild>
                <button
                  className={`w-full p-3 rounded-lg border transition-all duration-200 text-left hover:scale-[1.01] ${
                    isActive
                      ? `${persona.borderColor} ${persona.bgColor} border-2 shadow-md`
                      : "border-border hover:border-primary/30 hover:bg-muted/30"
                  }`}
                  onClick={() => onPersonaChange(key as Persona)}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative flex-shrink-0">
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-muted">
                        <Image width={32} height={32}
                          src={persona.image || "/placeholder.svg"}
                          alt={persona.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement
                            target.style.display = "none"
                            target.nextElementSibling?.classList.remove("hidden")
                          }}
                        />
                        <div
                          className={`hidden w-full h-full bg-gradient-to-br ${persona.gradient} flex items-center justify-center`}
                        >
                          <Icon size={16} className="text-white" />
                        </div>
                      </div>
                      {isActive && (
                        <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border border-background animate-pulse" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-sm font-[family-name:var(--font-montserrat)] truncate">
                          {persona.name}
                        </h3>
                        {isActive && <Badge className="bg-primary text-primary-foreground text-xs ml-2">Active</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">{persona.role}</p>
                      <div className="flex gap-1">
                        {persona.traits.slice(0, 2).map((trait) => (
                          <Badge key={trait} variant="secondary" className="text-xs px-1.5 py-0.5 bg-secondary/50">
                            {trait}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </button>
              </TooltipTrigger>

              <TooltipContent side="right" className="max-w-xs p-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-muted">
                      <Image width={32} height={32}
                        src={persona.image || "/placeholder.svg"}
                        alt={persona.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{persona.name}</p>
                      <p className="text-xs text-muted-foreground">{persona.role}</p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed">{persona.description}</p>
                  <div className="pt-1 border-t">
                    <p className="text-xs italic text-muted-foreground">&quot;{persona.example}&quot;</p>
                  </div>
                </div>
              </TooltipContent>
            </Tooltip>
          )
        })}
      </div>
    </TooltipProvider>
  )
}
