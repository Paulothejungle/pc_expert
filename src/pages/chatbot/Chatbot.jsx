
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bot,
  Send,
  Plus,
  MessageSquare,
  Monitor,
  Cpu,
  HardDrive,
  MemoryStick,
  ChevronLeft,
  Sparkles,
  User,
  Trash2,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  MoreHorizontal,
  Pencil,
} from "lucide-react";
import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import "../../styles/user.css";

const STORAGE_KEY = "pc_expert_chat_history";

const suggestions = [
  {
    icon: <Monitor size={18} />,
    title: "Komputer tidak menyala",
    description: "Cari tahu penyebab PC tidak bisa menyala.",
  },
  {
    icon: <Cpu size={18} />,
    title: "PC sering restart",
    description: "Cari penyebab komputer restart sendiri.",
  },
  {
    icon: <HardDrive size={18} />,
    title: "Hard disk bermasalah",
    description: "Periksa kemungkinan masalah penyimpanan.",
  },
  {
    icon: <MemoryStick size={18} />,
    title: "RAM tidak terbaca",
    description: "Cari tahu masalah pada RAM.",
  },
];

const welcomeMessages = [
  {
    id: 1,
    role: "assistant",
    content:
      "Halo! Saya PC Expert Assistant. Saya siap membantu kamu memahami masalah perangkat keras komputer.",
    time: "Sekarang",
  },
  {
    id: 2,
    role: "assistant",
    content:
      "Ceritakan gejala atau kendala yang sedang kamu alami. Saya akan membantu memberikan informasi awal dan menyarankan langkah pemeriksaan.",
    time: "Sekarang",
  },
];

function getDemoResponse(message) {
  const text = message.toLowerCase();

  if (
    text.includes("nyala") ||
    text.includes("hidup") ||
    text.includes("power")
  ) {
    return "Komputer yang tidak menyala dapat disebabkan oleh kabel daya yang longgar, stopkontak bermasalah, PSU, atau motherboard.\n\nCoba periksa kabel power dan pastikan sakelar PSU berada pada posisi ON. Apakah saat tombol power ditekan, kipas atau lampu indikator menyala?";
  }

  if (text.includes("restart") || text.includes("mati sendiri")) {
    return "Komputer yang sering restart sendiri bisa berkaitan dengan suhu berlebih, suplai daya yang tidak stabil, RAM, atau masalah sistem.\n\nApakah restart terjadi ketika komputer sedang menjalankan aplikasi berat? Apakah komputer terasa panas sebelumnya?";
  }

  if (text.includes("ram") || text.includes("memory")) {
    return "RAM yang tidak terbaca bisa disebabkan oleh pemasangan yang kurang tepat, slot RAM bermasalah, atau modul RAM yang mengalami kerusakan.\n\nPastikan komputer dalam keadaan mati dan kabel daya dilepas sebelum memeriksa pemasangan RAM. Apakah RAM tidak terdeteksi sama sekali atau kapasitasnya hanya terbaca sebagian?";
  }

  if (
    text.includes("hard disk") ||
    text.includes("hdd") ||
    text.includes("ssd") ||
    text.includes("storage")
  ) {
    return "Masalah pada media penyimpanan dapat ditandai dengan komputer lambat, drive tidak terdeteksi, atau muncul pesan error.\n\nApakah perangkat penyimpanan tidak muncul sama sekali atau masih terdeteksi tetapi komputer terasa lambat?";
  }

  return "Baik, saya memahami keluhan yang kamu sampaikan. Untuk mempersempit kemungkinan penyebabnya, saya perlu mengetahui beberapa detail.\n\nKapan masalah tersebut mulai terjadi? Apakah muncul terus-menerus atau hanya pada kondisi tertentu?\n\nCatatan: ini masih respons demo, bukan hasil analisis AI sungguhan.";
}

function createChat() {
  return {
    id: Date.now(),
    title: "Percakapan baru",
    messages: welcomeMessages,
    updatedAt: Date.now(),
  };
}

function getChatTitle(message) {
  return message.length > 32
    ? message.substring(0, 32) + "..."
    : message;
}

export default function Chatbot() {
  const navigate = useNavigate();

  const [chats, setChats] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeChatId, setActiveChatId] = useState(null);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [menuChatId, setMenuChatId] = useState(null);

  const bottomRef = useRef(null);

  const activeChat = chats.find((chat) => chat.id === activeChatId);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages, isTyping]);

  const createNewChat = () => {
    const newChat = createChat();

    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setInput("");
    setIsTyping(false);
  };

  const selectChat = (id) => {
    setActiveChatId(id);
    setMenuChatId(null);
    setIsTyping(false);
  };

  const deleteChat = (id) => {
    const updated = chats.filter((chat) => chat.id !== id);

    setChats(updated);

    if (activeChatId === id) {
      setActiveChatId(null);
    }

    setMenuChatId(null);
  };

  const renameChat = (id) => {
    const chat = chats.find((item) => item.id === id);
    if (!chat) return;

    const newTitle = window.prompt("Masukkan judul percakapan:", chat.title);

    if (!newTitle?.trim()) return;

    setChats((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, title: newTitle.trim() } : item
      )
    );

    setMenuChatId(null);
  };

  const sendMessage = (text = input) => {
    const message = text.trim();
    if (!message || isTyping) return;

    let chatId = activeChatId;

    if (!chatId) {
      chatId = Date.now();

      const newChat = {
        id: chatId,
        title: getChatTitle(message),
        messages: welcomeMessages,
        updatedAt: Date.now(),
      };

      setChats((prev) => [newChat, ...prev]);
      setActiveChatId(chatId);
    }

    const userMessage = {
      id: Date.now() + 1,
      role: "user",
      content: message,
      time: "Baru saja",
    };

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              title:
                chat.title === "Percakapan baru"
                  ? getChatTitle(message)
                  : chat.title,
              messages: [...chat.messages, userMessage],
              updatedAt: Date.now(),
            }
          : chat
      )
    );

    setInput("");
    setIsTyping(true);

    // Respons demo, belum terhubung ke API AI.
    setTimeout(() => {
      const assistantMessage = {
        id: Date.now() + 2,
        role: "assistant",
        content: getDemoResponse(message),
        time: "Baru saja",
      };

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: [...chat.messages, assistantMessage],
                updatedAt: Date.now(),
              }
            : chat
        )
      );

      setIsTyping(false);
    }, 1000);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage();
  };

  const filteredChats = chats.filter((chat) =>
    chat.title.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();

    if (date.toDateString() === today.toDateString()) return "Hari ini";

    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === yesterday.toDateString()) {
      return "Kemarin";
    }

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
    });
  };

  return (
    <div className="chatbot-layout">
      <DashboardSidebar />

      <div className={`chatbot-app ${sidebarOpen ? "" : "history-hidden"}`}>
        <aside className="chatbot-history">
          <div className="chatbot-history-top">
            <div className="chatbot-history-brand">
              <div className="chatbot-brand-icon">
                <Bot size={21} />
              </div>
              <div>
                <strong>PC Expert</strong>
                <span>AI Assistant</span>
              </div>
            </div>

            <button
              className="chatbot-history-toggle"
              onClick={() => setSidebarOpen(false)}
              title="Tutup sidebar"
            >
              <PanelLeftClose size={19} />
            </button>
          </div>

          <button className="chatbot-new-chat" onClick={createNewChat}>
            <Plus size={18} />
            <span>Chat baru</span>
          </button>

          <div className="chatbot-history-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Cari percakapan..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="chatbot-history-list">
            <div className="chatbot-history-label">Riwayat percakapan</div>

            {filteredChats.length === 0 ? (
              <div className="chatbot-history-empty">
                <MessageSquare size={23} />
                <span>
                  {search
                    ? "Percakapan tidak ditemukan."
                    : "Belum ada riwayat percakapan."}
                </span>
              </div>
            ) : (
              filteredChats.map((chat) => (
                <div
                  key={chat.id}
                  className={`chatbot-history-item ${
                    activeChatId === chat.id ? "active" : ""
                  }`}
                >
                  <button
                    className="chatbot-history-select"
                    onClick={() => selectChat(chat.id)}
                  >
                    <MessageSquare size={16} />
                    <span>{chat.title}</span>
                  </button>

                  <button
                    className="chatbot-history-menu-button"
                    onClick={() =>
                      setMenuChatId(
                        menuChatId === chat.id ? null : chat.id
                      )
                    }
                    title="Opsi percakapan"
                  >
                    <MoreHorizontal size={18} />
                  </button>

                  {menuChatId === chat.id && (
                    <div className="chatbot-history-menu">
                      <button onClick={() => renameChat(chat.id)}>
                        <Pencil size={14} />
                        Ganti nama
                      </button>
                      <button
                        className="danger"
                        onClick={() => deleteChat(chat.id)}
                      >
                        <Trash2 size={14} />
                        Hapus
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="chatbot-history-bottom">
            <div className="chatbot-history-profile">
              <div className="chatbot-profile-avatar">
                <User size={17} />
              </div>
              <div>
                <strong>
                  {localStorage.getItem("user_name") || "Pengguna"}
                </strong>
                <span>PC Expert User</span>
              </div>
            </div>
          </div>
        </aside>

        <main className="chatbot-main">
          <header className="chatbot-header">
            <div className="chatbot-header-left">
              {!sidebarOpen && (
                <button
                  className="chatbot-icon-button"
                  onClick={() => setSidebarOpen(true)}
                  title="Buka riwayat"
                >
                  <PanelLeftOpen size={19} />
                </button>
              )}

              <div className="chatbot-header-avatar">
                <Bot size={22} />
                <span />
              </div>

              <div>
                <h1>PC Expert Assistant</h1>
                <p>
                  <span className="chatbot-online-dot" />
                  Asisten komputer
                </p>
              </div>
            </div>

            <button
              className="chatbot-icon-button"
              onClick={createNewChat}
              title="Chat baru"
            >
              <Plus size={19} />
            </button>
          </header>

          <section className="chatbot-conversation">
            {!activeChat ? (
              <div className="chatbot-welcome">
                <div className="chatbot-welcome-icon">
                  <Bot size={35} />
                  <Sparkles size={17} />
                </div>

                <h2>Ada yang bisa saya bantu?</h2>
                <p>
                  Tanyakan masalah perangkat keras komputer kamu kepada PC
                  Expert Assistant.
                </p>

                <div className="chatbot-suggestions">
                  <div className="chatbot-suggestions-heading">
                    <Sparkles size={16} />
                    Mulai dengan topik berikut
                  </div>

                  <div className="chatbot-suggestions-grid">
                    {suggestions.map((item) => (
                      <button
                        key={item.title}
                        className="chatbot-suggestion-card"
                        onClick={() => sendMessage(item.title)}
                      >
                        <span className="chatbot-suggestion-icon">
                          {item.icon}
                        </span>
                        <span className="chatbot-suggestion-text">
                          <strong>{item.title}</strong>
                          <small>{item.description}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                {activeChat.messages.map((message) => (
                  <div
                    key={message.id}
                    className={`chatbot-message-row ${
                      message.role === "user"
                        ? "is-user"
                        : "is-assistant"
                    }`}
                  >
                    {message.role === "assistant" && (
                      <div className="chatbot-message-avatar">
                        <Bot size={19} />
                      </div>
                    )}

                    <div className="chatbot-message-content">
                      <div className="chatbot-message-name">
                        {message.role === "assistant"
                          ? "PC Expert"
                          : "Kamu"}
                      </div>

                      <div className="chatbot-bubble">
                        {message.content.split("\n").map((line, index) => (
                          <span key={index}>
                            {line}
                            <br />
                          </span>
                        ))}
                      </div>

                      <span className="chatbot-message-time">
                        {message.time}
                      </span>
                    </div>

                    {message.role === "user" && (
                      <div className="chatbot-user-avatar">
                        <User size={18} />
                      </div>
                    )}
                  </div>
                ))}

                {isTyping && (
                  <div className="chatbot-message-row is-assistant">
                    <div className="chatbot-message-avatar">
                      <Bot size={19} />
                    </div>
                    <div className="chatbot-message-content">
                      <div className="chatbot-message-name">PC Expert</div>
                      <div className="chatbot-bubble chatbot-typing">
                        <span />
                        <span />
                        <span />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            <div ref={bottomRef} />
          </section>

          <footer className="chatbot-composer-area">
            <form className="chatbot-composer" onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Tanyakan sesuatu tentang komputer..."
                value={input}
                onChange={(event) => setInput(event.target.value)}
                disabled={isTyping}
              />

              <button
                type="submit"
                className="chatbot-send-button"
                disabled={!input.trim() || isTyping}
                aria-label="Kirim pesan"
              >
                <Send size={18} />
              </button>
            </form>

            <p className="chatbot-disclaimer">
              <Sparkles size={12} />
              Respons saat ini merupakan simulasi dan belum menggunakan AI
              sungguhan.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
