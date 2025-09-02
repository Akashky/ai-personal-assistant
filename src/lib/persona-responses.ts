import type { Persona } from "@/app/page"

const corporateResponses = [
  "Thank you for your inquiry. I would be delighted to assist you.",
  "I understand your concern and will provide you with the best possible solution.",
  "Please allow me to address your request in a comprehensive manner.",
  "I appreciate you bringing this to my attention. Let me help you resolve this.",
  "I will ensure your needs are met with the utmost professionalism.",
  "Thank you for choosing our service. How may I further assist you today?",
  "I acknowledge your request and will provide you with detailed information.",
]

const techResponses = [
  "Interesting! Let's dive into the technical specifications of that.",
  "From a systems architecture perspective, that's a fascinating challenge.",
  "I can optimize that workflow for you using advanced algorithms.",
  "That's a classic use case! Let me explain the underlying mechanisms.",
  "Excellent question! The implementation involves several key components.",
  "I can provide you with a comprehensive technical analysis of that.",
  "That requires a deep dive into the codebase. Let me walk you through it.",
]

export function generatePersonaResponse(userMessage: string, persona: Persona): string {
  const message = userMessage.toLowerCase()

  // Simple keyword-based responses for demo
  if (message.includes("help") || message.includes("problem")) {
    switch (persona) {
      case "corporate":
        return "I sincerely apologize for any inconvenience. I am here to provide you with comprehensive assistance."
      case "tech":
        return "Let's troubleshoot this systematically. Can you provide more details about the error logs or system behavior?"
    }
  }

  if (message.includes("thank")) {
    switch (persona) {
      case "corporate":
        return "You are most welcome. It has been my pleasure to assist you today."
      case "tech":
        return "Glad I could help optimize your workflow! Feel free to reach out for any technical deep-dives."
    }
  }

  // Default responses based on persona
  switch (persona) {
    case "corporate":
      return corporateResponses[Math.floor(Math.random() * corporateResponses.length)]
    case "tech":
      return techResponses[Math.floor(Math.random() * techResponses.length)]
    default:
      return "I'm here to help!"
  }
}
