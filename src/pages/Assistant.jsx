
import { useState } from "react";
import {
  Bot,
  Send,
  User,
  Sparkles,
  Trash2,
} from "lucide-react";

import { supabase } from "../lib/supabase";

function Assistant() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "ai",
      text: "Hi! 👋 I'm CampusAI, your personal student assistant. Ask me about your studies, assignments, exams, career or opportunities!",
    },
  ]);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const suggestions = [
    "What should I study today?",
    "Help me plan for my exams",
    "How can I improve my attendance?",
    "What career skills should I learn?",
  ];

  async function sendMessage(messageText = input) {
    const question = messageText.trim();

    if (!question || isLoading) {
      return;
    }

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text: question,
    };

    setMessages((previousMessages) => [
      ...previousMessages,
      userMessage,
    ]);

    setInput("");
    setIsLoading(true);

    try {
      // Call Supabase Edge Function
      const { data, error } = await supabase.functions.invoke(
        "campus-ai-chat",
        {
          body: {
            message: question,
          },
        }
      );

      if (error) {
        console.error("Supabase Function Error:", error);
        throw error;
      }

      if (!data || !data.answer) {
        throw new Error("No answer received from CampusAI.");
      }

      // Display Gemini's actual response
      const aiMessage = {
        id: Date.now() + 1,
        sender: "ai",
        text: data.answer,
      };

      setMessages((previousMessages) => [
        ...previousMessages,
        aiMessage,
      ]);

    } catch (error) {
      console.error("CampusAI Error:", error);

      const errorMessage = {
        id: Date.now() + 1,
        sender: "ai",
        text: "Sorry! I couldn't connect to the AI service right now. Please try again. If the problem continues, check your Supabase Edge Function configuration.",
      };

      setMessages((previousMessages) => [
        ...previousMessages,
        errorMessage,
      ]);

    } finally {
      setIsLoading(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  function clearChat() {
    setMessages([
      {
        id: Date.now(),
        sender: "ai",
        text: "Chat cleared! 👋 What would you like help with?",
      },
    ]);
  }

  return (
    <div className="assistant-page">

      {/* Header */}

      <div className="assistant-header">

        <div className="assistant-title">

          <div className="assistant-icon">
            <Bot size={28} />
          </div>

          <div>
            <h1>AI Assistant</h1>
            <p>
              Your personal CampusAI student assistant
            </p>
          </div>

        </div>

        <button
          className="clear-chat-button"
          onClick={clearChat}
        >
          <Trash2 size={17} />
          Clear Chat
        </button>

      </div>

      {/* Chat Container */}

      <div className="chat-card">

        {/* Messages */}

        <div className="messages">

          {messages.map((message) => (

            <div
              key={message.id}
              className={`message-row ${
                message.sender === "user"
                  ? "user-row"
                  : "ai-row"
              }`}
            >

              <div
                className={`message-avatar ${
                  message.sender === "user"
                    ? "user-avatar"
                    : "ai-avatar"
                }`}
              >
                {message.sender === "user" ? (
                  <User size={18} />
                ) : (
                  <Bot size={18} />
                )}
              </div>

              <div
                className={`message-bubble ${
                  message.sender === "user"
                    ? "user-message"
                    : "ai-message"
                }`}
              >
                {message.text}
              </div>

            </div>

          ))}

          {/* Loading Indicator */}

          {isLoading && (
            <div className="message-row ai-row">
              <div className="message-avatar ai-avatar">
                <Bot size={18} />
              </div>

              <div className="message-bubble ai-message">
                <Sparkles size={16} />
                CampusAI is thinking...
              </div>
            </div>
          )}

        </div>

        {/* Suggestions */}

        <div className="suggestions">

          <div className="suggestion-title">
            <Sparkles size={16} />
            Try asking
          </div>

          <div className="suggestion-list">

            {suggestions.map((suggestion) => (

              <button
                key={suggestion}
                disabled={isLoading}
                onClick={() => sendMessage(suggestion)}
              >
                {suggestion}
              </button>

            ))}

          </div>

        </div>

        {/* Input */}

        <div className="chat-input-area">

          <textarea
            value={input}
            onChange={(event) =>
              setInput(event.target.value)
            }
            onKeyDown={handleKeyDown}
            placeholder="Ask CampusAI anything..."
            rows="1"
            disabled={isLoading}
          />

          <button
            className="send-button"
            onClick={() => sendMessage()}
            disabled={isLoading || !input.trim()}
          >
            <Send size={19} />
          </button>

        </div>

        <p className="assistant-disclaimer">
          CampusAI can make mistakes. Always verify important
          academic or career information.
        </p>

      </div>

    </div>
  );
}

export default Assistant;
