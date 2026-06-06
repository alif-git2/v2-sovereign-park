"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import axios from "@/app/frontend/utils/axios";

const QUICK_QUESTIONS = [
  "How can I cancel my booking?",
  "How does Pay on Arrival work?",
  "How do I edit my license plate?",
  "Do you provide shuttle service?",
];

function getStoredCustomer() {
  if (typeof window === "undefined") return null;

  try {
    const rawUser = localStorage.getItem("user");

    if (!rawUser) return null;

    return JSON.parse(rawUser);
  } catch {
    return null;
  }
}

function getAuthHeaders() {
  if (typeof window === "undefined") return {};

  const token = localStorage.getItem("token");

  return token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : {};
}

function shouldHideChat(pathname = "") {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/set-password")
  );
}

function createMessage(sender, text, type = "text") {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    sender,
    text,
    type,
    createdAt: new Date(),
  };
}

function formatTime(date) {
  try {
    return new Date(date).toLocaleTimeString("en-AU", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function playSupportSound(type = "open") {
  if (typeof window === "undefined") return;

  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;

    if (!AudioContext) return;

    const audioContext = new AudioContext();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;

    const soundMap = {
      open: {
        frequency: 620,
        duration: 0.08,
        volume: 0.045,
      },
      send: {
        frequency: 520,
        duration: 0.06,
        volume: 0.035,
      },
      reply: {
        frequency: 760,
        duration: 0.09,
        volume: 0.04,
      },
      success: {
        frequency: 880,
        duration: 0.12,
        volume: 0.045,
      },
    };

    const sound = soundMap[type] || soundMap.open;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(sound.frequency, now);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(sound.volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + sound.duration);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + sound.duration + 0.02);

    setTimeout(() => {
      audioContext.close().catch(() => {});
    }, 300);
  } catch {
    // Sound is optional. Ignore browser/audio permission issues.
  }
}

export default function SupportChat() {
  const pathname = usePathname();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const hidden = useMemo(() => shouldHideChat(pathname), [pathname]);

  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [ticketSubmitting, setTicketSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [ticketMode, setTicketMode] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState("");
  const [canSubmitTicket, setCanSubmitTicket] = useState(false);

  const [messages, setMessages] = useState([
    createMessage(
      "bot",
      "Hello! Welcome to Sovereign Parking support. Ask me about bookings, cancellation, wallet, Pay on Arrival, shuttle options, or license plate changes."
    ),
  ]);

  const [ticketForm, setTicketForm] = useState({
    name: "",
    email: "",
    phone: "",
    booking_id: "",
    message: "",
  });

  useEffect(() => {
    if (!open) return;

    const timer = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }, 80);

    return () => clearTimeout(timer);
  }, [messages, asking, ticketMode, ticketSuccess, error, open]);

  useEffect(() => {
    if (!open) return;

    const customer = getStoredCustomer();

    if (customer) {
      setTicketForm((prev) => ({
        ...prev,
        name: prev.name || customer.name || "",
        email: prev.email || customer.email || "",
        phone: prev.phone || customer.phone || "",
      }));
    }

    setTimeout(() => {
      inputRef.current?.focus();
    }, 150);
  }, [open]);

  if (hidden) {
    return null;
  }

  function updateTicketField(name, value) {
    setTicketForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setTicketSuccess("");
  }

  function openTicketForm(defaultMessage = "") {
    const customer = getStoredCustomer();

    setTicketMode(true);
    setCanSubmitTicket(true);
    setTicketSuccess("");
    setError("");

    setTicketForm((prev) => ({
      ...prev,
      name: prev.name || customer?.name || "",
      email: prev.email || customer?.email || "",
      phone: prev.phone || customer?.phone || "",
      message: prev.message || defaultMessage || "",
    }));
  }

  async function askQuestion(text) {
    const cleanQuestion = String(text || "").trim();

    if (!cleanQuestion) {
      setError("Please write your question.");
      return;
    }

    try {
      setAsking(true);
      setError("");
      setTicketSuccess("");
      setQuestion("");

      setMessages((prev) => [...prev, createMessage("user", cleanQuestion)]);
      playSupportSound("send");

      const res = await axios.post(
        "/chat/ask",
        {
          question: cleanQuestion,
        },
        {
          headers: getAuthHeaders(),
        }
      );

      if (!res.data?.success) {
        throw new Error(
          res.data?.message || res.data?.error || "Failed to get answer."
        );
      }

      const answer =
        res.data.data?.answer ||
        "I could not find an exact answer. Please submit a support ticket and our admin team will review it.";

      setTimeout(() => {
        setMessages((prev) => [...prev, createMessage("bot", answer)]);
        playSupportSound("reply");

        if (!res.data.matched) {
          setCanSubmitTicket(true);

          const customer = getStoredCustomer();

          setTicketForm((prev) => ({
            ...prev,
            name: prev.name || customer?.name || "",
            email: prev.email || customer?.email || "",
            phone: prev.phone || customer?.phone || "",
            message: prev.message || cleanQuestion,
          }));
        }
      }, 250);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Failed to get answer."
      );
    } finally {
      setAsking(false);
    }
  }

  async function submitQuestion(event) {
    event.preventDefault();
    await askQuestion(question);
  }

  async function submitTicket(event) {
    event.preventDefault();

    try {
      const name = String(ticketForm.name || "").trim();
      const email = String(ticketForm.email || "").trim();
      const phone = String(ticketForm.phone || "").trim();
      const message = String(ticketForm.message || "").trim();

      if (!name) {
        throw new Error("Name is required.");
      }

      if (!email) {
        throw new Error("Email is required.");
      }

      if (!phone) {
        throw new Error("Phone is required.");
      }

      if (message.length < 5) {
        throw new Error("Message is required.");
      }

      setTicketSubmitting(true);
      setError("");
      setTicketSuccess("");

      const res = await axios.post(
        "/support/tickets",
        {
          name,
          email,
          phone,
          booking_id: ticketForm.booking_id,
          message,
        },
        {
          headers: getAuthHeaders(),
        }
      );

      if (!res.data?.success) {
        throw new Error(
          res.data?.message ||
            res.data?.error ||
            "Failed to submit support ticket."
        );
      }

      const ticketId = res.data.data?.ticket?.ticket_id || "";

      const successText = ticketId
        ? `Support ticket submitted successfully. Ticket ID: ${ticketId}`
        : "Support ticket submitted successfully.";

      setTicketSuccess(successText);
      playSupportSound("success");

      setMessages((prev) => [
        ...prev,
        createMessage(
          "bot",
          ticketId
            ? `Your support ticket has been submitted. Ticket ID: ${ticketId}. Admin will contact you soon.`
            : "Your support ticket has been submitted. Admin will contact you soon."
        ),
      ]);

      setTicketMode(false);
      setCanSubmitTicket(false);
      setTicketForm((prev) => ({
        ...prev,
        booking_id: "",
        message: "",
      }));
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Failed to submit support ticket."
      );
    } finally {
      setTicketSubmitting(false);
    }
  }

  return (
    <>
      <div className="fixed bottom-5 right-5 z-[9998] flex items-center gap-3">
        {!open && (
          <button
            type="button"
            onClick={() => {
              playSupportSound("open");
              setOpen(true);
            }}
            className="group rounded-full border border-blue-100 bg-white px-4 py-3 text-sm font-extrabold text-blue-700 shadow-[0_14px_35px_rgba(15,23,42,0.16)] transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50"
          >
            <span className="mr-1 inline-block h-2 w-2 rounded-full bg-green-500 shadow-[0_0_0_4px_rgba(34,197,94,0.18)]" />
            Need Help?
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            playSupportSound(open ? "send" : "open");
            setOpen((prev) => !prev);
          }}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-[0_20px_45px_rgba(37,99,235,0.35)] transition hover:-translate-y-1 hover:shadow-[0_25px_60px_rgba(37,99,235,0.45)]"
          aria-label="Open support chat"
        >
          {open ? (
            <span className="text-3xl leading-none">×</span>
          ) : (
            <span className="text-2xl">💬</span>
          )}
        </button>
      </div>

      {open && (
        <div className="fixed bottom-24 right-5 z-[9998] flex h-[76vh] w-[calc(100vw-2.5rem)] max-w-[420px] flex-col overflow-hidden rounded-[28px] border border-white/60 bg-white shadow-[0_25px_80px_rgba(15,23,42,0.22)] backdrop-blur">
          <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-5 text-white">
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />
            <div className="absolute bottom-0 right-16 h-20 w-20 rounded-full bg-white/10" />

            <div className="relative flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-2xl shadow-inner">
                  🤖
                </div>

                <div>
                  <h3 className="text-lg font-extrabold tracking-tight">
                    Sovereign Assistant
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-blue-100">
                    Replies instantly
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl bg-white/10 px-3 py-1.5 text-sm font-bold text-white hover:bg-white/20"
              >
                Close
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-slate-50 px-4 py-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`flex max-w-[86%] gap-2 ${
                      message.sender === "user"
                        ? "flex-row-reverse"
                        : "flex-row"
                    }`}
                  >
                    <div
                      className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${
                        message.sender === "user"
                          ? "bg-blue-600 text-white"
                          : "bg-white text-blue-700 shadow-sm"
                      }`}
                    >
                      {message.sender === "user" ? "Y" : "🤖"}
                    </div>

                    <div>
                      <div
                        className={`rounded-3xl px-4 py-3 text-sm leading-6 shadow-sm ${
                          message.sender === "user"
                            ? "rounded-tr-md bg-blue-600 text-white"
                            : "rounded-tl-md bg-white text-gray-800"
                        }`}
                      >
                        {message.text}
                      </div>

                      <p
                        className={`mt-1 text-[10px] text-gray-400 ${
                          message.sender === "user"
                            ? "text-right"
                            : "text-left"
                        }`}
                      >
                        {formatTime(message.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {asking && (
                <div className="flex justify-start">
                  <div className="flex max-w-[80%] gap-2">
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-sm text-blue-700 shadow-sm">
                      🤖
                    </div>

                    <div className="rounded-3xl rounded-tl-md bg-white px-4 py-3 shadow-sm">
                      <div className="flex gap-1">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:120ms]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:240ms]" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!ticketMode && messages.length === 1 && (
                <div className="grid gap-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                    Quick questions
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {QUICK_QUESTIONS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => askQuestion(item)}
                        disabled={asking}
                        className="rounded-full border border-blue-100 bg-white px-3 py-2 text-left text-xs font-semibold text-blue-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 disabled:opacity-60"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {ticketSuccess && (
                <div className="rounded-2xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                  {ticketSuccess}
                </div>
              )}

              {error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {ticketMode ? (
            <form
              onSubmit={submitTicket}
              className="space-y-3 border-t bg-white p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-extrabold text-gray-950">
                    Submit Support Ticket
                  </h4>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Admin will reply by email.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setTicketMode(false);
                    setError("");
                  }}
                  disabled={ticketSubmitting}
                  className="rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                >
                  Back
                </button>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  value={ticketForm.name}
                  onChange={(event) =>
                    updateTicketField("name", event.target.value)
                  }
                  placeholder="Name"
                  className="rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-600"
                  required
                />

                <input
                  type="email"
                  value={ticketForm.email}
                  onChange={(event) =>
                    updateTicketField("email", event.target.value)
                  }
                  placeholder="Email"
                  className="rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-600"
                  required
                />

                <input
                  value={ticketForm.phone}
                  onChange={(event) =>
                    updateTicketField("phone", event.target.value)
                  }
                  placeholder="Phone"
                  className="rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-600"
                  required
                />

                <input
                  value={ticketForm.booking_id}
                  onChange={(event) =>
                    updateTicketField("booking_id", event.target.value)
                  }
                  placeholder="Booking ID optional"
                  className="rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <textarea
                value={ticketForm.message}
                onChange={(event) =>
                  updateTicketField("message", event.target.value)
                }
                placeholder="Write your message"
                rows={3}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-600"
                required
              />

              <button
                type="submit"
                disabled={ticketSubmitting}
                className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-extrabold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {ticketSubmitting ? "Submitting..." : "Submit Ticket"}
              </button>
            </form>
          ) : (
            <form onSubmit={submitQuestion} className="border-t bg-white p-4">
              {canSubmitTicket && (
                <button
                  type="button"
                  onClick={() => openTicketForm()}
                  className="mb-3 w-full rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-extrabold text-blue-700 hover:bg-blue-100"
                >
                  Submit Support Ticket
                </button>
              )}

              <div className="flex items-end gap-2 rounded-2xl border border-gray-200 bg-gray-50 p-2 focus-within:border-blue-500">
                <textarea
                  ref={inputRef}
                  value={question}
                  onChange={(event) => {
                    setQuestion(event.target.value);
                    setError("");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      submitQuestion(event);
                    }
                  }}
                  placeholder="Message Sovereign Assistant..."
                  rows={1}
                  className="max-h-24 min-h-[42px] flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none"
                />

                <button
                  type="submit"
                  disabled={asking || !question.trim()}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Send message"
                >
                  ↑
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </>
  );
}