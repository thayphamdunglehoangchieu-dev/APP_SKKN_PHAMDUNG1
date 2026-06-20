import { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Sparkles, Loader2, ArrowRight, BookOpen } from "lucide-react";
import { Project } from "../types";
import { fetchWithFallback } from "../utils/aiClient";

interface Message {
  sender: "user" | "ai";
  text: string;
}

interface AIAssistantProps {
  project: Project | null;
  apiKey: string;
  selectedModel: string;
}

export default function AIAssistant({ project, apiKey, selectedModel }: AIAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "ai",
      text: "Xin chào đồng chí! Tôi là trợ lý chuyên sâu **SKKN 2026 PRO**.\nTôi có thể hỗ trợ đồng chí thiết kế kịch bản sư phạm, gợi ý trò chơi lý thuyết trực quan, hướng dẫn can lề hay phân bổ luận điểm nghiên cứu. Hãy đặt câu hỏi hoặc chọn tóm tắt nhanh bên dưới!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [attemptingModel, setAttemptingModel] = useState<string>("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const presets = [
    "Gợi ý 3 trò chơi khởi động môn học",
    "Cách viết Đặt Vấn Đề chuẩn GDPT 2018",
    "Gợi ý lập bảng khảo nghiệm lớp đối chứng",
    "Phương pháp hạn chế lặp từ học thuật",
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;
    const userMsg = textToSend.trim();
    setMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setInput("");
    setLoading(true);

    try {
      const data = await fetchWithFallback(
        "/api/gemini/chat",
        {
          message: userMsg,
          projectContext: project
            ? {
                title: project.title,
                subject: project.subject,
                grade: project.grade,
                educationStandard: project.educationStandard,
                referenceDocs: project.referenceDocs || [],
              }
            : null,
        },
        apiKey,
        selectedModel,
        (model) => setAttemptingModel(model)
      );

      setMessages((prev) => [...prev, { sender: "ai", text: data.reply }]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: `**Đã dừng do lỗi.**\nKhông thể kết nối với máy chủ AI sau khi thử nghiệm toàn bộ chuỗi Model. Chi tiết lỗi:\n\`${err.message || err.toString()}\``,
        },
      ]);
    } finally {
      setLoading(false);
      setAttemptingModel("");
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 h-full flex flex-col min-h-[550px]">
      <div className="flex items-center gap-1.5 border-b border-slate-100 pb-3 mb-3">
        <Sparkles className="w-4 h-4 text-violet-600 animate-pulse" />
        <h3 className="font-bold text-slate-800 text-sm">Trợ lý sư phạm chuyên sâu</h3>
      </div>

      {project && (
        <div className="bg-violet-50/50 border border-violet-100 p-2.5 rounded-lg text-[10px] text-violet-955 mb-3 flex flex-col gap-1 shadow-sm-flat">
          <div>
            <BookOpen className="w-3.5 h-3.5 inline mr-1 text-violet-750 font-bold" />
            Mục tiêu đáp ứng: <strong className="font-extrabold">{project.subject} - {project.grade}</strong>
          </div>
          {project.referenceDocs && project.referenceDocs.length > 0 && (
            <div className="flex items-center gap-1.5 text-[9px] text-indigo-755 bg-indigo-50 border border-indigo-100/50 px-2 py-0.5 rounded mt-1 font-semibold w-fit animate-fade-in">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Đã nạp {project.referenceDocs.length} tài liệu hướng dẫn ({project.referenceDocs.reduce((acc, doc) => acc + doc.wordCount, 0)} từ)
            </div>
          )}
        </div>
      )}

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1 scrollbar-thin text-xs">
        {messages.map((m, idx) => {
          const isAi = m.sender === "ai";
          return (
            <div
              key={idx}
              className={`flex flex-col max-w-[85%] ${isAi ? "self-start" : "self-end ml-auto"}`}
            >
              <span className={`text-[8.5px] font-bold text-slate-400 mb-0.5 block ${isAi ? "" : "text-right"}`}>
                {isAi ? "ĐỒNG SỰ AI" : "TÁC GIẢ G/V"}
              </span>
              <div
                className={`p-3 rounded-xl leading-relaxed whitespace-pre-wrap shadow-sm-flat ${
                  isAi
                    ? "bg-slate-50 border border-slate-100 text-slate-755 font-serif"
                    : "bg-indigo-650 text-white font-sans"
                }`}
              >
                {m.text}
              </div>
            </div>
          );
        })}
        {loading && (
          <div className="flex flex-col gap-1 text-slate-400 text-[10px] pl-2 font-semibold">
            <div className="flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>AI đang tìm phương án tối ưu...</span>
            </div>
            {attemptingModel && (
              <span className="text-[8px] bg-slate-50 border border-slate-100 text-slate-500 px-1.5 py-0.5 rounded w-fit font-mono animate-pulse">
                Model: {attemptingModel}
              </span>
            )}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Preset prompt pills */}
      <div className="space-y-1.5 mb-3 shrink-0">
        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Gợi ý tóm tắt nhanh</span>
        <div className="flex flex-wrap gap-1">
          {presets.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(p)}
              disabled={loading}
              className="text-[9.5px] px-2 py-1 rounded bg-slate-50 border border-slate-100 hover:bg-slate-100 text-slate-650 transition text-left cursor-pointer truncate max-w-[240px] block"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Input box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="flex gap-1 border-t border-slate-100 pt-3 shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Hỏi về đổi mới sư phạm..."
          className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        <button
          type="submit"
          className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition shrink-0 cursor-pointer shadow-sm"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
