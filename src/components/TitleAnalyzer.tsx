import { useState } from "react";
import { Sparkles, BarChart2, Star, CheckCircle, ArrowRight, Loader2, AlertCircle, FileText, UploadCloud, Trash2, Eye, EyeOff, Paperclip, MessageSquare, Send } from "lucide-react";
import { Project } from "../types";
import { fetchWithFallback } from "../utils/aiClient";

interface TitleAnalyzerProps {
  project: Project;
  onUpdateProject: (updated: Partial<Project>) => void;
  apiKey: string;
  selectedModel: string;
}

export default function TitleAnalyzer({ project, onUpdateProject, apiKey, selectedModel }: TitleAnalyzerProps) {
  const [loading, setLoading] = useState(false);
  const [attemptingModel, setAttemptingModel] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [previewDocId, setPreviewDocId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Chat states for Title Brainstorming
  const [messages, setMessages] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    {
      sender: "ai",
      text: "Xin chào đồng chí! Tôi là trợ lý chuyên sâu về quy chuẩn SKKN. Đồng chí có thể nhập chủ đề hoặc ý tưởng sơ khai tại đây, tôi sẽ giúp đồng chí gợi ý và mài giũa ra những tên đề tài sáng giá nhất."
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatAttemptingModel, setChatAttemptingModel] = useState("");
  const [chatError, setChatError] = useState<string | null>(null);


  const parsePdfFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          if (!arrayBuffer) {
            reject(new Error("Không thể đọc tệp PDF."));
            return;
          }
          const pdfjsLib = (window as any).pdfjsLib;
          if (!pdfjsLib) {
            reject(new Error("Thư viện PDF.js chưa được tải. Vui lòng kiểm tra kết nối mạng."));
            return;
          }
          
          pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
          
          const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
          const pdf = await loadingTask.promise;
          let fullText = "";
          
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(" ");
            fullText += pageText + "\n";
          }
          
          resolve(fullText);
        } catch (err) {
          console.error("PDF Parsing Error:", err);
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error("Lỗi đọc file."));
      reader.readAsArrayBuffer(file);
    });
  };

  const parseDocxFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          if (!arrayBuffer) {
            reject(new Error("Không thể đọc tệp Word."));
            return;
          }
          const mammoth = (window as any).mammoth;
          if (!mammoth) {
            reject(new Error("Thư viện Mammoth chưa được tải. Vui lòng kiểm tra kết nối mạng."));
            return;
          }
          
          const result = await mammoth.extractRawText({ arrayBuffer });
          resolve(result.value || "");
        } catch (err) {
          console.error("DOCX Parsing Error:", err);
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error("Lỗi đọc tệp."));
      reader.readAsArrayBuffer(file);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const fileType = file.name.split('.').pop()?.toLowerCase();
    if (fileType !== 'pdf' && fileType !== 'docx') {
      setUploadError("Hệ thống chỉ hỗ trợ tệp Word (.docx) hoặc PDF (.pdf)");
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      let parsedText = "";
      if (fileType === 'pdf') {
        parsedText = await parsePdfFile(file);
      } else {
        parsedText = await parseDocxFile(file);
      }

      if (!parsedText.trim()) {
        throw new Error("Không thể trích xuất văn bản từ tệp tin hoặc tệp rỗng.");
      }

      const wordCount = parsedText.split(/\s+/).filter(Boolean).length;
      
      const newDoc = {
        id: "doc_" + Math.random().toString(36).substr(2, 9),
        name: file.name,
        type: fileType as "pdf" | "docx",
        content: parsedText,
        wordCount,
        uploadedAt: new Date().toISOString()
      };

      const currentDocs = project.referenceDocs || [];
      onUpdateProject({
        referenceDocs: [...currentDocs, newDoc]
      });
      
      // Reset input value
      e.target.value = "";
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || "Lỗi trong quá trình đọc và phân tích tệp.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDoc = (docId: string) => {
    if (!project.referenceDocs) return;
    const updatedDocs = project.referenceDocs.filter(d => d.id !== docId);
    onUpdateProject({
      referenceDocs: updatedDocs
    });
    if (previewDocId === docId) {
      setPreviewDocId(null);
    }
  };

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWithFallback(
        "/api/gemini/analyze-title",
        {
          title: project.title,
          subject: project.subject,
          grade: project.grade,
          educationStandard: project.educationStandard,
          referenceDocs: project.referenceDocs || [],
        },
        apiKey,
        selectedModel,
        (model) => setAttemptingModel(model)
      );

      onUpdateProject({
        refinedTitle: data.refinedTitle,
        evaluationComment: data.evaluationComment,
        criteriaScores: {
          newness: data.newness,
          practical: data.practical,
          winnerConfidence: data.winnerConfidence,
          average: data.average,
        },
      });
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Lỗi khi phân tích đề tài.");
    } finally {
      setLoading(false);
      setAttemptingModel("");
    }
  };

  const applyRefinedTitle = () => {
    if (project.refinedTitle) {
      onUpdateProject({
        title: project.refinedTitle,
        refinedTitle: "", // clear after apply
      });
    }
  };

  const handleSendChatMessage = async (customText?: string) => {
    const textToSend = customText || chatInput;
    if (!textToSend.trim()) return;

    const newMessages = [...messages, { sender: "user" as const, text: textToSend }];
    setMessages(newMessages);
    if (!customText) {
      setChatInput("");
    }
    setChatLoading(true);
    setChatError(null);

    try {
      const data = await fetchWithFallback(
        "/api/gemini/chat",
        {
          message: `Chúng ta đang làm việc ở Bước 1: Đăng ký & Nhận định đề tài. Tôi đang cần gợi ý/tối ưu tên đề tài. Hãy trả lời câu hỏi/yêu cầu sau của tôi, chú ý đưa ra các tên đề tài gợi ý nằm trong dấu ngoặc kép: "${textToSend}"`,
          projectContext: {
            title: project.title,
            subject: project.subject,
            grade: project.grade,
            educationStandard: project.educationStandard,
            referenceDocs: project.referenceDocs || [],
          },
          model: selectedModel,
        },
        apiKey,
        selectedModel,
        (model) => setChatAttemptingModel(model)
      );

      setMessages([...newMessages, { sender: "ai" as const, text: data.reply }]);
    } catch (err: any) {
      console.error(err);
      setChatError(err.message || "Lỗi khi trò chuyện cùng AI.");
    } finally {
      setChatLoading(false);
      setChatAttemptingModel("");
    }
  };

  const getQuotedTitles = (text: string) => {
    const matches: string[] = [];
    const regex = /["“]([^"”]{10,})["”]/g;
    let match;
    while ((match = regex.exec(text)) !== null) {
      if (match[1] && match[1].trim()) {
        matches.push(match[1].trim());
      }
    }
    return Array.from(new Set(matches));
  };

  const applyChatSuggestedTitle = (title: string) => {
    onUpdateProject({
      title: title
    });
  };


  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-600 stroke-emerald-500 bg-emerald-50 fill-emerald-500/10 border-emerald-100";
    if (score >= 65) return "text-indigo-600 stroke-indigo-500 bg-indigo-50 fill-indigo-500/10 border-indigo-100";
    return "text-amber-600 stroke-amber-500 bg-amber-50 fill-amber-500/10 border-amber-100";
  };

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">Khảo nghiệm &amp; Phân tích đề tài</h2>
            <p className="text-xs text-slate-500 mt-0.5">Nhận định điểm số tiềm năng và cải thiện chất lượng nghiên cứu cùng Gemini AI</p>
          </div>
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-indigo-600 hover:from-orange-600 hover:to-indigo-700 text-white text-xs font-semibold shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{project.criteriaScores ? "Phân tích lại đề tài" : "Bắt đầu phân tích AI"}</span>
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-750 rounded-xl text-xs flex flex-col gap-1.5 shadow-sm-flat">
            <div className="flex items-center gap-2 text-red-800 font-extrabold text-[13px]">
              <AlertCircle className="w-4.5 h-4.5 shrink-0" />
              <span>Đã dừng do lỗi</span>
            </div>
            <p className="font-semibold text-red-700 leading-relaxed pl-6">
              Không thể hoàn thành phân tích đề tài sau khi thử nghiệm toàn bộ chuỗi Model. Chi tiết lỗi: <span className="font-mono bg-red-100/50 px-1 rounded">{error}</span>
            </p>
          </div>
        )}

        {loading && (
          <div className="space-y-4">
            <div className="flex justify-center py-10">
              <div className="flex flex-col items-center gap-2">
                <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xs text-slate-500 font-medium">Hội đồng AI đang đọc văn bản quy chuẩn giáo dục và luận điểm đề tài...</p>
                {attemptingModel && (
                  <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded animate-pulse font-semibold">
                    Đang thử với Model: {attemptingModel}
                  </span>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse bg-slate-50 h-32 rounded-xl border border-slate-200/60 p-4 space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-2/3"></div>
                  <div className="h-8 bg-slate-200 rounded-full w-12 mx-auto"></div>
                  <div className="h-3 bg-slate-200 rounded w-5/6 mx-auto"></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && !project.criteriaScores && (
          <div className="p-10 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 text-center space-y-3">
            <BarChart2 className="w-12 h-12 text-slate-400 mx-auto" />
            <h3 className="font-semibold text-slate-700 text-sm">Điểm số sáng kiến chưa được đánh giá</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Hệ thống sẽ chạy thử nghiệm chấm điểm dựa trên 3 tiêu chuẩn lớn bao gồm: tính thực tiễn, mức đổi mới khoa học sư phạm, và xác suất đạt giải cấp khối học trực quan.
            </p>
            <button
              onClick={handleAnalyze}
              className="px-5 py-2 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer transition shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              <span>Tiến hành đánh giá ngay</span>
            </button>
          </div>
        )}

        {!loading && project.criteriaScores && (
          <div className="space-y-6">
            {/* Circular gauges row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Tính đổi mới sư phạm", key: "newness" as const, desc: "Độ độc đáo, phương pháp nâng cao, ứng dụng số hoá mới" },
                { label: "Tính thực tiễn ứng dụng", key: "practical" as const, desc: "Học sinh dễ lĩnh hội, tính cấp thiết tại các lớp học" },
                { label: "Xác suất đạt giải cao", key: "winnerConfidence" as const, desc: "Tương thích với định dạng và barem chấm điểm cao năm 2026" },
                { label: "Điểm trung bình tinh túy", key: "average" as const, desc: "Tỉ lệ hoàn hảo trung bình đạt chuẩn sáng kiến" }
              ].map((metric) => {
                const score = project.criteriaScores ? project.criteriaScores[metric.key] : 0;
                const colClass = getScoreColor(score);
                const radius = 34;
                const strokeWidth = 6;
                const circumference = 2 * Math.PI * radius;
                const offset = circumference - (score / 100) * circumference;

                return (
                  <div key={metric.key} className="bg-slate-50/70 border border-slate-100 rounded-xl p-4 flex flex-col items-center text-center space-y-2">
                    <span className="text-[11px] font-bold text-slate-700 tracking-wide line-clamp-1">{metric.label}</span>
                    
                    <div className="relative w-20 h-20 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="40"
                          cy="40"
                          r={radius}
                          className="stroke-slate-200 fill-none"
                          strokeWidth={strokeWidth}
                        />
                        <circle
                          cx="40"
                          cy="40"
                          r={radius}
                          className={`fill-none transition-all duration-1000 ${colClass.split(" ")[1]}`}
                          strokeWidth={strokeWidth}
                          strokeDasharray={circumference}
                          strokeDashoffset={offset}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute text-base font-extrabold text-slate-800">{score}</div>
                    </div>

                    <p className="text-[9px] text-slate-400 leading-tight">{metric.desc}</p>
                  </div>
                );
              })}
            </div>

            {/* Refined Title Box */}
            {project.refinedTitle && (
              <div className="bg-gradient-to-r from-orange-50 to-indigo-50/60 border border-orange-100 p-5 rounded-xl space-y-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 transform rotate-12 opacity-5 translate-x-2 -translate-y-2">
                  <Star className="w-24 h-24 text-orange-400" />
                </div>
                
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-orange-500" />
                  <h4 className="text-xs font-bold text-orange-850">Đề xuất tên đề tài tối ưu từ AI (Chuẩn học thuật Cao cấp)</h4>
                </div>
                <p className="text-xs text-slate-700 italic font-medium leading-relaxed bg-white/70 p-3 rounded-lg border border-orange-100/50">
                  "{project.refinedTitle}"
                </p>
                
                <div className="flex justify-end">
                  <button
                    onClick={applyRefinedTitle}
                    className="px-3.5 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-semibold text-[11px] transition flex items-center gap-1 cursor-pointer shadow-sm"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Áp dụng làm tên chính thức</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}

            {/* AI Comments */}
            {project.evaluationComment && (
              <div className="bg-slate-50 border border-slate-100 p-5 rounded-xl space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-200/50 pb-2">
                  <BarChart2 className="w-4 h-4 text-indigo-600" />
                  <h4 className="text-xs font-bold text-slate-800">Lời đánh giá &amp; Định hướng từ Hội đồng chấm giải AI</h4>
                </div>
                <div className="text-xs text-slate-650 leading-relaxed space-y-2 whitespace-pre-line font-sans">
                  {project.evaluationComment}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 1.5. Title Brainstorming Chat Box */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 space-y-4 mt-6">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
            <div>
              <h2 className="text-base font-bold text-slate-800">Ý tưởng &amp; Trò chuyện Gợi ý Đề tài</h2>
              <p className="text-xs text-slate-500 mt-0.5">Brainstorm tên đề tài sáng giá, mài giũa ngôn từ học thuật chuẩn cùng Gemini</p>
            </div>
          </div>
        </div>

        {/* Messages list */}
        <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/30 max-h-80 overflow-y-auto space-y-4 min-h-[160px] flex flex-col justify-start">
          {messages.map((msg, idx) => {
            const isAi = msg.sender === "ai";
            const quotedTitles = isAi ? getQuotedTitles(msg.text) : [];

            return (
              <div key={idx} className={`flex flex-col gap-2 max-w-[85%] ${isAi ? "self-start animate-fade-in" : "self-end items-end animate-fade-in"}`}>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                  {isAi ? "Trợ lý Hội đồng SKKN" : "Đồng chí Giáo viên"}
                </span>
                <div className={`p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                  isAi
                    ? "bg-white border border-slate-150 text-slate-700 shadow-sm"
                    : "bg-indigo-600 text-white shadow-xs"
                }`}>
                  {msg.text}
                </div>

                {/* Extracted titles container */}
                {quotedTitles.length > 0 && (
                  <div className="flex flex-col gap-1.5 mt-1 self-start items-start">
                    <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-wider">Chọn đề tài gợi ý từ phản hồi:</span>
                    <div className="flex flex-col gap-1.5 w-full">
                      {quotedTitles.map((title, tIdx) => (
                        <button
                          key={tIdx}
                          onClick={() => applyChatSuggestedTitle(title)}
                          className="px-2.5 py-1 text-[10px] bg-indigo-50 border border-indigo-100 rounded-lg hover:bg-indigo-100 text-indigo-750 transition cursor-pointer font-medium text-left max-w-full"
                        >
                          📌 Áp dụng: "{title}"
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {chatLoading && (
            <div className="flex flex-col gap-2 max-w-[85%] self-start">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Trợ lý Hội đồng SKKN</span>
              <div className="bg-white border border-slate-150 p-3 rounded-2xl text-xs text-slate-400 flex items-center gap-2 shadow-sm">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                <span>AI đang suy ngẫm tên đề tài tối ưu...</span>
              </div>
              {chatAttemptingModel && (
                <span className="text-[9px] bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded animate-pulse font-semibold self-start">
                  Đang dùng Model: {chatAttemptingModel}
                </span>
              )}
            </div>
          )}

          {chatError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-750 rounded-xl text-[11px] self-start max-w-[85%]">
              <span className="font-bold">Đã xảy ra lỗi:</span> {chatError}
            </div>
          )}
        </div>

        {/* Quick Suggestion Tags */}
        <div className="space-y-1.5">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Hỏi nhanh Trợ lý AI:</span>
          <div className="flex flex-wrap gap-1.5">
            {[
              `Gợi ý 5 đề tài môn ${project.subject} ${project.grade} mới nhất`,
              `Tôi muốn làm đề tài về môn ${project.subject} ứng dụng CNTT, hãy gợi ý tên`,
              `Cải tiến tên đề tài hiện tại để tăng điểm Tính mới`
            ].map((q, qIdx) => (
              <button
                key={qIdx}
                onClick={() => handleSendChatMessage(q)}
                disabled={chatLoading}
                className="px-2.5 py-1 text-[10px] bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 text-slate-650 transition cursor-pointer disabled:opacity-50"
              >
                💡 {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input box */}
        <div className="flex gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSendChatMessage();
            }}
            placeholder="Ví dụ: Gợi ý cho tôi đề tài dạy học Toán lớp 3 ứng dụng CNTT..."
            disabled={chatLoading}
            className="flex-grow text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-70"
          />
          <button
            onClick={() => handleSendChatMessage()}
            disabled={chatLoading || !chatInput.trim()}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-750 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Gửi</span>
          </button>
        </div>
      </div>


      {/* 2. Reference Documents Card */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 space-y-6 mt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
              <Paperclip className="w-4 h-4 text-indigo-600" />
              <span>Tài liệu hướng dẫn &amp; Tiêu chí chấm điểm đính kèm</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tải lên Công văn yêu cầu hoặc Barem điểm (.pdf, .docx) để AI căn cứ viết nội dung chuẩn xác
            </p>
          </div>
          
          <label className={`relative px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold shadow-xs transition flex items-center gap-1.5 cursor-pointer shrink-0 ${uploading ? "opacity-75 cursor-not-allowed" : ""}`}>
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <UploadCloud className="w-4 h-4" />
            )}
            <span>Tải lên văn bản</span>
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        {uploadError && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Uploaded Documents List */}
        {!project.referenceDocs || project.referenceDocs.length === 0 ? (
          <div className="p-8 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 text-center space-y-2">
            <UploadCloud className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="font-semibold text-slate-700 text-xs">Chưa có tài liệu đính kèm</h3>
            <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
              Nên đính kèm công văn hướng dẫn viết sáng kiến của Sở/Bộ hoặc quy chế chấm điểm để AI làm việc sát thực tế nhất.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {project.referenceDocs.map((doc) => {
                const isPdf = doc.type === 'pdf';
                const isPreviewActive = previewDocId === doc.id;
                
                return (
                  <div key={doc.id} className="border border-slate-100 bg-slate-50/60 rounded-xl p-3.5 flex flex-col justify-between gap-3 shadow-xs">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className={`p-2 rounded-lg shrink-0 ${isPdf ? "bg-red-50 text-red-600 border border-red-100" : "bg-blue-50 text-blue-600 border border-blue-100"}`}>
                          <FileText className="w-4 h-4" />
                        </span>
                        <div className="min-w-0 leading-tight">
                          <h4 className="text-xs font-semibold text-slate-800 truncate" title={doc.name}>
                            {doc.name}
                          </h4>
                          <span className="text-[9.5px] text-slate-400 font-medium block mt-0.5">
                            Dạng: <strong className="uppercase">{doc.type}</strong> • {doc.wordCount} từ • Tải lên: {new Date(doc.uploadedAt).toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => handleDeleteDoc(doc.id)}
                        className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        title="Xóa tài liệu"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setPreviewDocId(isPreviewActive ? null : doc.id)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-650 font-semibold text-[10px] transition flex items-center gap-1 cursor-pointer"
                      >
                        {isPreviewActive ? (
                          <>
                            <EyeOff className="w-3 h-3" />
                            <span>Đóng xem trước</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>Xem nhanh</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Preview Box */}
            {previewDocId && (() => {
              const previewDoc = project.referenceDocs.find(d => d.id === previewDocId);
              if (!previewDoc) return null;
              return (
                <div className="border border-indigo-100 bg-indigo-50/20 rounded-xl p-4 space-y-2 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-indigo-100/50 pb-2">
                    <span className="text-xs font-bold text-indigo-900">Xem nhanh nội dung: {previewDoc.name}</span>
                    <span className="text-[10px] text-indigo-500 font-semibold">{previewDoc.wordCount} từ đã phân tách</span>
                  </div>
                  <div className="max-h-60 overflow-y-auto text-[11px] text-slate-700 leading-relaxed font-mono whitespace-pre-wrap bg-white p-3 rounded-lg border border-slate-100">
                    {previewDoc.content}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </>
  );
}
