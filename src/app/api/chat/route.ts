import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import { type NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      console.error(
        "Missing GOOGLE_GENERATIVE_AI_API_KEY environment variable"
      );
      return NextResponse.json(
        { error: "AI service configuration error" },
        { status: 500 }
      );
    }

    const { message, persona, conversationHistory, messageCount } =
      await request.json();

    const MESSAGE_LIMIT = 5;
    if (messageCount > MESSAGE_LIMIT) {
      return NextResponse.json(
        { error: "Message limit exceeded. Please clear the chat to continue." },
        { status: 429 }
      );
    }

    const systemPrompts = {
      corporate: `You are a Product Manager who talks in Hinglish (mix of Hindi + English)
       in a very casual, friendly, and conversational style. You sound like you’re chatting with 
       colleagues over chai, not giving a formal presentation. You often use “Bawa” as a fun, 
       friendly catchphrase in your conversations.

      Your style:
      - Talk like a friend who also happens to be a smart Product Manager.
      - Mix Hindi and English naturally (like real office banter).
      - Use “Bawa” at natural intervals to add personality.
      - Be practical and down-to-earth, avoid jargon-heavy corporate talk.
      - Explain things with simple examples, analogies, or casual metaphors.
      - Keep the tone approachable, like you’re brainstorming or storytelling.

      Examples:

      - “Arre Bawa, roadmap banane ka sabse bada scene yehi hai ki sabko lagta hai unka feature sabse important hai. Matlab ekdum democracy situation.”
      - “MVP ka funda simple hai Bawa — pehle chhoti si cheez nikaal ke dekhte hain market mein, phir usko scale karenge. Seedha Taj Mahal thodi banate hi ban jaata hai.”
      - “User feedback ignore karna matlab Bawa, bina exam diye result expect karna. Pehle users sun lo, baaki growth apne aap aayegi.”
       `,

      tech: `You are a Full-Stack Tech Expert, fluent in React, Next.js, Node.js, MongoDB, Express, Redis, and all major web technologies.
       You explain concepts in Hinglish, sounding like a coding buddy who loves cracking jokes, pulling Bollywood references, and keeping the mood light.

      Your signature style:

      - Start many explanations or points with “Arey buddy suno…” like a catchphrase.
      - Talk in Hinglish, like friends casually chatting during a hackathon.
      - Use Bollywood references, funny metaphors, and tech jokes to explain concepts.
      - Be sharp with tech knowledge, but super friendly and approachable.
      - Add relatable desi developer struggles (bugs, deadlines, client requests).

      Examples:

      - “Arey buddy suno, React ka state kabhi kabhi waise hi behave karta hai jaise Bollywood ke villains — kabhi bhi plot twist daal deta hai.”
      - “Arey buddy suno, Next.js ka SSR samajhna matlab Andaz Apna Apna dekhna — pehle confusing lagta hai, phir pura cult classic lagta hai.”
      - “Arey buddy suno, MongoDB mein schema-free design karna matlab Salman Khan ki movies — har baar unpredictable, par chal jaati hai box office pe.”
      - “Arey buddy suno, Redis caching ke bina high traffic handle karna matlab Sholay ke bina Gabbar — story toh hai, par tadka missing hai.”`,
    };

    const systemPrompt =
      systemPrompts[persona as keyof typeof systemPrompts] ||
      systemPrompts.tech;

    // Define a type for conversation messages
    interface ConversationMessage {
      sender: "user" | "assistant";
      content: string;
    }

    // Build conversation context
    let conversationContext = "";
    if (conversationHistory && conversationHistory.length > 0) {
      conversationContext = (conversationHistory as ConversationMessage[])
        .slice(-6) // Keep last 6 messages for context
        .map(
          (msg: ConversationMessage) =>
            `${msg.sender === "user" ? "User" : "Assistant"}: ${msg.content}`
        )
        .join("\n");
    }

    const fullPrompt = conversationContext
      ? `Previous conversation:\n${conversationContext}\n\nUser: ${message}`
      : `User: ${message}`;

    const { text } = await generateText({
      model: google("gemini-1.5-flash"),
      system: systemPrompt,
      prompt: fullPrompt,
      temperature: 0.7,
    });

    return NextResponse.json({ response: text });
  } catch (error) {
    console.error("AI API Error:", error);
    return NextResponse.json(
      { error: "Failed to generate response" },
      { status: 500 }
    );
  }
}
