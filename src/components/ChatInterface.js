import React, { useState, useRef, useEffect } from "react";
import { questionsAPI } from "../services/api";

const ChatInterface = ({ userPlan = "free", onUpgradeClick }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: "user",
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await questionsAPI.askQuestion({
        message: inputMessage,
        platform: "mozaik",
        version: null,
      });

      const { data } = response.data;
      if (data && data.answer) {
        const botMessage = {
          id: Date.now() + 1,
          text: data.answer,
          sender: "bot",
          timestamp: new Date().toLocaleTimeString(),
          modelUsed: data.modelUsed,
          tokensUsed: data.tokens || 0,
          answerId: data.answerId,
          isCacheHit: data.isCacheHit,
          sources: data.sources || [],
        };
        setMessages((prev) => [...prev, botMessage]);
      }
    } catch (error) {
      if (error.response?.data?.upgradeRequired) {
        const botMessage = {
          id: Date.now() + 1,
          text: `I'd love to help with "${inputMessage}", but you've reached your daily limit. Upgrade to continue getting expert millwork guidance.`,
          sender: "bot",
          timestamp: new Date().toLocaleTimeString(),
          modelUsed: "gpt-4o-mini",
          upgradeRequired: true,
        };
        setMessages((prev) => [...prev, botMessage]);
      } else {
        const botMessage = {
          id: Date.now() + 1,
          text: error.message || "Something went wrong. Please try again.",
          sender: "bot",
          timestamp: new Date().toLocaleTimeString(),
          modelUsed: "gpt-4o-mini",
          error: true,
        };
        setMessages((prev) => [...prev, botMessage]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVote = async (answerId, vote) => {
    try {
      await questionsAPI.voteAnswer(answerId, { vote });
      setMessages((prev) =>
        prev.map((msg) =>
          msg.answerId === answerId ? { ...msg, userVote: vote } : msg
        )
      );
    } catch (error) {
      console.error("Error voting:", error);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-blue-600 mb-1">MOE Chat</h1>
            <p className="text-sm text-gray-500">
              Real-time millwork Q&A with file-aware context (demo)
            </p>
          </div>
          {userPlan === "free" && (
            <button
              onClick={onUpgradeClick}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors duration-200"
            >
              Upgrade to Pro
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {messages.length === 0 ? (
          <div className="text-center mt-16">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-blue-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Hi! I'm MOE — your millwork estimating assistant.
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Ask me anything about takeoffs, hardware, finishes, or upload shop
              files for analysis.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-2xl px-4 py-3 rounded-lg ${
                    message.sender === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-900"
                  } ${message.error ? "border border-red-300 bg-red-50" : ""}`}
                >
                  <p className="text-sm">{message.text}</p>
                  {message.upgradeRequired && (
                    <button
                      onClick={onUpgradeClick}
                      className="mt-2 bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                    >
                      Upgrade to Continue
                    </button>
                  )}
                  {message.answerId && (
                    <div className="flex space-x-2 mt-2">
                      <button
                        onClick={() => handleVote(message.answerId, "up")}
                        className={`text-xs px-2 py-1 rounded ${
                          message.userVote === "up"
                            ? "bg-green-600 text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                      >
                        👍 Helpful
                      </button>
                      <button
                        onClick={() => handleVote(message.answerId, "down")}
                        className={`text-xs px-2 py-1 rounded ${
                          message.userVote === "down"
                            ? "bg-red-600 text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                      >
                        👎 Not Helpful
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 px-4 py-3 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                      <div
                        className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-500">
                      Moe is thinking...
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <form onSubmit={handleSubmit} className="flex space-x-4">
          <div className="flex-1">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask MOE about takeoffs, hardware, finishes..."
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isLoading}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !inputMessage.trim()}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            Send
          </button>
        </form>
      </div>

      <footer className="border-t border-gray-200 px-6 py-4">
        <div className="flex justify-between items-center text-sm text-gray-500">
          <span>© 2025 MOE</span>
          <a href="/terms" className="hover:text-blue-600">
            Terms
          </a>
        </div>
      </footer>
    </div>
  );
};

export default ChatInterface;
