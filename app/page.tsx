"use client";

import React, { useState, useRef, useEffect } from 'react';
import ChatBubble from '../lib/components/ChatBubble';
import TypingIndicator from '../lib/components/TypingIndicator';
import { systemPrompt, starterMessages, suggestedPrompts } from '../lib/data';

export default function ChatPage() {
  const [messages, setMessages] = useState(starterMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMessage = { role: 'user' as const, content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const conversation = [
        { role: 'system', content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        userMessage,
      ];

      const res = await fetch('https://api.llm7.io/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: conversation,
        }),
      });

      if (!res.ok) {
        throw new Error(`API responded with ${res.status}`);
      }

      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content;

      if (reply) {
        setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
      } else {
        throw new Error('No reply from AI');
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, something went wrong. Try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const clearChat = () => {
    setMessages(starterMessages);
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto px-5">
      {/* Header */}
      <header className="flex items-center gap-3 py-4 border-b border-gray-200">
        <span className="text-3xl">📚</span>
        <div>
          <h1 className="text-xl font-bold text-gray-800">Study Buddy</h1>
          <p className="text-sm text-gray-500">Your patient TA for quizzes and explanations</p>
        </div>
        <button
          onClick={clearChat}
          className="ml-auto text-sm text-gray-400 hover:text-red-500 transition"
          title="Clear chat"
        >
          ✕ Clear
        </button>
      </header>

      {/* Message list */}
      <div className="flex-1 overflow-y-auto py-4 space-y-2">
        {messages.map((msg, idx) => (
          <ChatBubble key={idx} role={msg.role as 'user' | 'assistant'} content={msg.content} />
        ))}
        {loading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested prompts */}
      {messages.length <= 1 && !loading && (
        <div className="flex flex-wrap gap-2 mb-2">
          {suggestedPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => sendMessage(prompt)}
              className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-full text-sm text-gray-700 transition"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input bar */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2 py-3 border-t border-gray-200">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question or say 'quiz me'..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-5 py-2 bg-indigo-500 text-white rounded-full hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          Send
        </button>
      </form>
    </div>
  );
}
// trying
// recheck this
