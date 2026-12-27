"use client";

import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Bot, Sparkles, HelpCircle } from "lucide-react";
import type { ChatTranscript } from "@/lib/supabase/client";
import { CAMPAIGN_GOAL, CAMPAIGN_TIERS, FAN_ANSWER, INSTALL_WAYS, NEXT_APPS, money } from "@/lib/campaign";

export const VisitorAiChatbot: React.FC<{ developer?: boolean }> = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<
    { sender: "user" | "gideon"; text: string; time: string }[]
  >([
    {
      sender: "gideon",
      text: "Hi! I’m Gideon, the VOID OS guide. Ask me how to join the Kickstarter waitlist, or about the rewards, Brain Dump and optional AI.",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sessionIdRef = useRef<string>("");

  useEffect(() => {
    if (!sessionIdRef.current) {
      sessionIdRef.current = "sess_" + Math.random().toString(36).substr(2, 9);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // On a phone the round button would lie on the waitlist form, so it steps aside while the form is under it.
  // It starts out of the way: without scripts it couldn't do anything.
  const [aside, setAside] = useState(true);
  useEffect(() => {
    let watch: IntersectionObserver | undefined;
    const start = () => {
      watch?.disconnect();
      const under = new Set<Element>();
      watch = new IntersectionObserver((seen) => {
        seen.forEach((s) => (s.isIntersecting ? under.add(s.target) : under.delete(s.target)));
        setAside(under.size > 0);
      }, { rootMargin: `${112 - window.innerHeight}px 0px 0px ${96 - window.innerWidth}px` }); // Only the corner with the button.
      const fields = document.querySelectorAll("form[data-waitlist] input, form[data-waitlist] button");
      fields.forEach((field) => watch!.observe(field));
      if (!fields.length) setAside(false);
    };
    start();
    window.addEventListener("resize", start);
    return () => {
      watch?.disconnect();
      window.removeEventListener("resize", start);
    };
  }, []);

  // Log full conversation transcript for Admin Pinch-Point Analysis
  const logTranscript = (updatedMessages: typeof messages) => {
    if (typeof window === "undefined") return;
    const existing = localStorage.getItem("void_os_chat_transcripts");
    let transcripts: ChatTranscript[] = existing ? JSON.parse(existing) : [];

    const existingIndex = transcripts.findIndex((t) => t.session_id === sessionIdRef.current);
    const transcriptObj: ChatTranscript = {
      id: sessionIdRef.current,
      session_id: sessionIdRef.current,
      messages: updatedMessages,
      summary: "Visitor inquiring about VOID OS tiers & setup",
      pinch_points: ["Interested in self-hosting and optional AI", "Evaluating proposed rewards"],
      created_at: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      transcripts[existingIndex] = transcriptObj;
    } else {
      transcripts.push(transcriptObj);
    }

    localStorage.setItem("void_os_chat_transcripts", JSON.stringify(transcripts));
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input.trim();
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newMsgs = [...messages, { sender: "user" as const, text: userText, time: timeStr }];
    setMessages(newMsgs);
    setInput("");
    setIsTyping(true);

    // Knowledge Engine Response Logic for Gideon
    setTimeout(() => {
      let gideonReply = "";
      const lower = userText.toLowerCase();

      if (/pass ?word/.test(lower)) {
        gideonReply = "For the password of your account here, press Sign in at the top, then “Forgot your password?”. We'll send you a link to choose a new one.";
      } else if (/wait ?list|\bnotif|\bemail me\b|\b(join|sign.?up)\b(?!.*(account|portal|journey))/.test(lower)) {
        gideonReply = "Type your email address in the form at the top of this page and press Join the waitlist. We'll email you when the Kickstarter opens. It's free, and it isn't a pledge.";
      } else if (/(kickstarter|campaign).*\b(open|start|launch|live|begin)|\b(open|start|launch|live|begin).*(kickstarter|campaign)/.test(lower)) {
        gideonReply = "The Kickstarter isn't open yet, and there's no date for it yet. Join the waitlist at the top of this page, and we'll email you when it opens.";
      } else if (/\bfans?\b|watch.the.dev|portal|journey|dev pass|walkthrough/.test(lower)) {
        gideonReply = FAN_ANSWER + " Every higher tier gets the Fan benefits too.";
      } else if (/price|pricing|tier|cost|pledge|reward|campaign/.test(lower)) {
        gideonReply = "The proposed Kickstarter rewards, in Canadian dollars, are " + CAMPAIGN_TIERS.map((tier) => tier.name + " " + money(tier.price)).join(", ") + ". The campaign goal is " + money(CAMPAIGN_GOAL) + ". These are planning figures, not final prices or a checkout. The Kickstarter page has the details. Join the free waitlist to hear when it opens.";
      } else if (lower.includes("brain dump") || lower.includes("braindump")) {
        gideonReply = "Brain Dump accepts several thoughts or clear instructions in one place. For example, enter one personal task for Daily Ops and one work task for Field Base. Select Sort it out, review the suggested actions, then decide whether to save. See the animated example on the home page.";
      } else if (/\bai\b|token|byok|gideon|key/.test(lower)) {
        gideonReply = "Basic workflows do not need an AI key. Gideon has built-in help and supported commands; optional richer features can use your own supported AI-provider key. Any provider charges are separate.";
      } else if (/update|own|self.host|install|hosting|hosted|docker|month|subscription/.test(lower)) {
        gideonReply = "The planned self-hosted software reward is a one-time purchase. Every software tier has two ways to install it: " + INSTALL_WAYS + ". Hosting needs PHP 8.1+ and MySQL. There are no monthly or hosted plans. Keep the delivered version, with two years of updates proposed; optional paid upgrades may follow. Your own hosting and any optional AI-provider charges are separate.";
      } else if (/register|account|free|sign.?in|log.?in/.test(lower)) {
        gideonReply = "The waitlist and an account here are free. VOID OS itself is planned as a one-time purchase on Kickstarter. For an account, press Sign in at the top: it has Dev Journey, badges and your own invite link, and it's separate from the waitlist.";
      } else if (/\bwhen\b|\bdates?\b|finished|\bready\b|roadmap|launch|release/.test(lower)) {
        gideonReply = NEXT_APPS;
      } else {
        gideonReply = "VOID OS is a gamified, self-hosted Life OS in development, connecting daily tasks, goals, faith, focus and health. Explore the apps directory, the Brain Dump demo, or the Kickstarter page.";
      }

      const finalMsgs = [...newMsgs, { sender: "gideon" as const, text: gideonReply, time: timeStr }];
      setMessages(finalMsgs);
      setIsTyping(false);
      logTranscript(finalMsgs);
    }, 800);
  };

  return (
    <div className={`fixed bottom-6 right-6 z-50 font-sans transition-[opacity,visibility] duration-200 ${aside && !isOpen ? "invisible opacity-0" : ""}`}>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Open Gideon assistant"
          className="group relative flex flex-col items-center gap-1.5 focus:outline-none"
        >
          <span className="relative w-14 h-14 rounded-full bg-gradient-to-br from-void-purple via-indigo-600 to-void-cyan flex items-center justify-center shadow-2xl glow-purple group-hover:scale-105 group-active:scale-95 transition-all">
            <Bot className="w-7 h-7 text-snow" />
            {/* Online status indicator */}
            <span className="absolute top-0 right-0 w-3 h-3 rounded-full bg-[#34d399] border-2 border-void-panel animate-ping"></span>
            <span className="absolute top-0 right-0 w-3 h-3 rounded-full bg-[#34d399] border-2 border-void-panel"></span>
          </span>
          <span className="font-mono font-bold text-[11px] text-white tracking-wide drop-shadow">Gideon</span>
        </button>
      )}

      {/* Floating Chat Box Window */}
      {isOpen && (
        <div className="w-[90vw] sm:w-[380px] h-[520px] bg-void-panel border border-purple-500/40 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-950/80 via-black to-cyan-950/80 p-4 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center">
                <Bot className="w-5 h-5 text-void-cyan" />
              </div>
              <div>
                <h4 className="font-mono font-bold text-sm text-white flex items-center gap-1.5">
                  Gideon Guide <Sparkles className="w-3 h-3 text-purple-400" />
                </h4>
                <span className="text-[9px] font-mono text-zinc-400 block">VOID OS Product Guide</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="p-1.5 text-zinc-400 hover:text-white rounded-full bg-black/40 hover:bg-zinc-800 transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Messages list */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 font-mono text-xs" aria-live="polite" role="log">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-2xl leading-relaxed ${
                    m.sender === "user"
                      ? "bg-void-purple text-snow rounded-br-none glow-purple"
                      : "bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-bl-none"
                  }`}
                >
                  {m.text}
                </div>
                <span className="text-[8px] text-zinc-500 mt-1 px-1">{m.time}</span>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-1.5 text-void-cyan text-xs">
                <Bot className="w-3.5 h-3.5 animate-spin" />
                <span className="animate-pulse">Preparing an answer...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Prompt Suggestion Chips */}
          <div className="px-4 py-2 bg-black/40 border-t border-zinc-800/60 flex items-center gap-1.5 overflow-x-auto text-[10px] font-mono text-purple-300">
            <button
              onClick={() => setInput("How do I join the waitlist?")}
              className="px-2.5 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20 whitespace-nowrap"
            >
              Join the waitlist?
            </button>
            <button
              onClick={() => setInput("What are the pricing tiers?")}
              className="px-2.5 py-1 rounded-full border border-purple-500/20 bg-purple-500/10 hover:bg-purple-500/20 whitespace-nowrap"
            >
              Pricing Tiers?
            </button>
            <button
              onClick={() => setInput("How does optional AI work?")}
              className="px-2.5 py-1 rounded-full border border-cyan-500/20 bg-cyan-500/10 hover:bg-cyan-500/20 whitespace-nowrap"
            >
              Optional AI?
            </button>
            <button
              onClick={() => setInput("What does the Fan tier get?")}
              className="px-2.5 py-1 rounded-full border border-pink-500/20 bg-pink-500/10 hover:bg-pink-500/20 whitespace-nowrap"
            >
              Fan tier?
            </button>
          </div>

          {/* Input Bar */}
          <form onSubmit={handleSend} className="p-3 bg-black border-t border-zinc-800 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Gideon about VOID OS..."
              aria-label="Ask Gideon a question"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-zinc-800 bg-zinc-950 text-xs text-white focus:outline-none focus:border-void-purple min-h-[44px]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="p-3 rounded-xl bg-void-purple hover:bg-purple-600 text-snow glow-purple transition-all min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
