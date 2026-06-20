import { useState, useEffect } from "react";
import {
  Sparkles,
  BookOpen,
  GraduationCap,
  Calendar,
  Layers,
  FileText,
  BarChart,
  ShieldCheck,
  Download,
  AlertCircle,
  HelpCircle,
  MessageSquare,
  ArrowRight,
  ChevronRight,
  BookMarked,
  Settings,
  Key
} from "lucide-react";
import { Project } from "./types";
import ProjectSelector from "./components/ProjectSelector";
import TitleAnalyzer from "./components/TitleAnalyzer";
import OutlinePlanner from "./components/OutlinePlanner";
import ContentEditor from "./components/ContentEditor";
import SurveySimulator from "./components/SurveySimulator";
import DefenseCopilot from "./components/DefenseCopilot";
import Exporter from "./components/Exporter";
import AIAssistant from "./components/AIAssistant";

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [syncedMsg, setSyncedMsg] = useState("");
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem("gemini_api_key") || "");
  const [selectedModel, setSelectedModel] = useState<string>(() => localStorage.getItem("gemini_selected_model") || "gemini-3-flash-preview");
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);

  // Show settings modal on mount if no API Key is set
  useEffect(() => {
    if (!apiKey) {
      setShowSettingsModal(true);
    }
  }, []);

  const steps = [
    { label: "1. Đăng ký & Nhận định", icon: Sparkles, desc: "Kiểm nghiệm ban đầu & tối ưu tên đề tài" },
    { label: "2. Quy hoạch chương", icon: Layers, desc: "Lập sơ đồ cấu trúc mục lục" },
    { label: "3. Soạn thảo chi tiết", icon: FileText, desc: "Viết nội dung từng mục với AI Co-Writer" },
    { label: "4. Số liệu & Biểu đồ", icon: BarChart, desc: "Mô phỏng khảo nghiệm thực nghiệm" },
    { label: "5. Phản biện & Độc bản", icon: ShieldCheck, desc: "Bảo vệ hội đồng & quét trùng lắp" },
    { label: "6. Xuất bản chuẩn Bộ", icon: Download, desc: "In ấn Word hoặc Slides báo cáo" },
  ];

  // Fetch all projects on mount
  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/projects");
      if (res.ok) {
        const data = await res.ok ? await res.json() : [];
        setProjects(data);
        if (data.length > 0) {
          setActiveProject(data[0]);
        } else {
          // Create dummy template on first load for excellent out-of-the-box evaluation
          handleCreateProject({
            title: "Trò chơi số học giúp phát triển tư duy tính toán nhanh lớp 3",
            subject: "Toán",
            grade: "Lớp 3",
            schoolYear: "2025-2026",
            educationStandard: "Chương trình GDPT 2018 (Thông tư 32)",
          });
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (formData: any) => {
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        const newProj = await res.json();
        setProjects((prev) => [newProj, ...prev]);
        setActiveProject(newProj);
        setCurrentStep(0);
        showSyncNotice("Đã tạo đề tài mới");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateProject = async (fields: Partial<Project>) => {
    if (!activeProject) return;
    const previous = { ...activeProject };
    const updated = { ...activeProject, ...fields, updatedAt: new Date().toISOString() };
    
    // Optimistic update in UI
    setActiveProject(updated);
    setProjects((prev) => prev.map((p) => (p.id === activeProject.id ? updated : p)));

    try {
      const res = await fetch(`/api/projects/${activeProject.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      if (res.ok) {
        const serverData = await res.json();
        setActiveProject(serverData);
        showSyncNotice("Bộ nhớ máy chủ đã lưu");
      } else {
        // Rollback
        setActiveProject(previous);
      }
    } catch (e) {
      console.error(e);
      setActiveProject(previous);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm("Đồng chí có chắc chắn muốn xóa vĩnh viễn dự án sáng kiến này?")) return;
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (res.ok) {
        const nextList = projects.filter((p) => p.id !== id);
        setProjects(nextList);
        if (activeProject?.id === id) {
          setActiveProject(nextList.length > 0 ? nextList[0] : null);
        }
        showSyncNotice("Đã xóa đề tài thành công");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const showSyncNotice = (msg: string) => {
    setSyncedMsg(msg);
    setTimeout(() => setSyncedMsg(""), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      {/* Platform Header */}
      <header className="bg-white border-b border-slate-100 px-6 py-4 sticky top-0 z-40 shrink-0 shadow-sm">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-orange-500 to-indigo-600 text-white shadow-md">
              <BookMarked className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">SKKN 2026 PRO</h1>
                <span className="text-[9px] font-extrabold bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded-full uppercase tracking-wider">Phiên bản chuyên gia v2.5</span>
              </div>
              <p className="text-[10.5px] text-slate-500 font-semibold uppercase tracking-wide mt-0.5">Trợ lý lập sáng kiến kinh nghiệm sư phạm mẫu chuẩn Bộ Giáo dục</p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {syncedMsg ? (
              <span className="text-[11px] font-bold text-indigo-750 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-lg animate-fade-in">
                {syncedMsg}
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                Hệ thống sẵn sàng
              </span>
            )}
            
            {!apiKey ? (
              <button
                onClick={() => setShowSettingsModal(true)}
                className="text-[11px] font-extrabold text-red-600 bg-red-50 border border-red-205 border-red-200 px-3 py-1 rounded-lg hover:bg-red-100 transition duration-150 cursor-pointer animate-pulse flex items-center gap-1 animate-infinite"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Lấy API key để sử dụng app</span>
              </button>
            ) : (
              <button
                onClick={() => setShowSettingsModal(true)}
                className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-lg hover:bg-indigo-100 transition duration-155 cursor-pointer flex items-center gap-1"
              >
                <Settings className="w-3.5 h-3.5" />
                <span className="max-w-[120px] truncate">{selectedModel}</span>
              </button>
            )}

            <div className="text-[11px] font-semibold text-slate-550 border-l border-slate-200 pl-3">
              Chương trình: <strong>GDPT 2018 &amp; CV 5512</strong>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-grow max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch flex-grow">
          
          {/* Left Column: Projects & Progressive steps */}
          <div className="lg:col-span-3 space-y-6 flex flex-col justify-start">
            {/* Project List */}
            <ProjectSelector
              projects={projects}
              activeProject={activeProject}
              onSelect={(p) => setActiveProject(p)}
              onCreate={handleCreateProject}
              onDelete={handleDeleteProject}
            />

            {/* Stepper controls */}
            {activeProject ? (
              <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block px-1 mb-2">Quy trình nghiên cứu khoa học ({steps.length} bước)</span>
                <div className="space-y-1">
                  {steps.map((st, sIdx) => {
                    const StepIcon = st.icon;
                    const isActive = currentStep === sIdx;
                    return (
                      <button
                        key={sIdx}
                        onClick={() => setCurrentStep(sIdx)}
                        className={`w-full text-left p-2.5 rounded-xl border transition flex items-center gap-3 cursor-pointer ${
                          isActive
                            ? "border-indigo-200 bg-indigo-50/60 text-indigo-900 font-semibold"
                            : "border-transparent hover:bg-slate-50 text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <span className={`p-1.5 rounded-lg shrink-0 ${
                          isActive ? "bg-indigo-650 text-white" : "bg-slate-100 text-slate-500"
                        }`}>
                          <StepIcon className="w-4 h-4" />
                        </span>
                        <div className="leading-tight">
                          <span className="text-xs block">{st.label}</span>
                          <span className="text-[9px] text-slate-400 font-normal block">{st.desc}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          {/* Middle Column: Current step panel */}
          <div className="lg:col-span-6 flex flex-col justify-start">
            {activeProject ? (
              <div className="space-y-4">
                {/* Active Info Banner */}
                <div className="bg-white border border-slate-100 shadow-xs rounded-xl p-4 flex justify-between items-center gap-3">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Đề tài đang thao tác</span>
                    <h2 className="text-xs font-bold text-slate-800 line-clamp-1 uppercase">
                      {activeProject.title}
                    </h2>
                  </div>
                  <span className="shrink-0 text-[10px] px-2 py-0.5 bg-indigo-50 border border-indigo-100 rounded-lg font-bold text-indigo-700">
                    {activeProject.subject} - {activeProject.grade}
                  </span>
                </div>

                {/* Progressive Panels router */}
                {currentStep === 0 && (
                  <TitleAnalyzer project={activeProject} onUpdateProject={handleUpdateProject} apiKey={apiKey} selectedModel={selectedModel} />
                )}
                {currentStep === 1 && (
                  <OutlinePlanner
                    project={activeProject}
                    onUpdateProject={handleUpdateProject}
                    onNextStep={() => setCurrentStep(2)}
                    apiKey={apiKey}
                    selectedModel={selectedModel}
                  />
                )}
                {currentStep === 2 && (
                  <ContentEditor project={activeProject} onUpdateProject={handleUpdateProject} apiKey={apiKey} selectedModel={selectedModel} />
                )}
                {currentStep === 3 && (
                  <SurveySimulator project={activeProject} onUpdateProject={handleUpdateProject} apiKey={apiKey} selectedModel={selectedModel} />
                )}
                {currentStep === 4 && (
                  <DefenseCopilot project={activeProject} onUpdateProject={handleUpdateProject} apiKey={apiKey} selectedModel={selectedModel} />
                )}
                {currentStep === 5 && (
                  <Exporter project={activeProject} />
                )}
              </div>
            ) : (
              <div className="bg-white border border-slate-100 rounded-xl p-10 text-center space-y-4">
                <AlertCircle className="w-12 h-12 text-slate-300 mx-auto" />
                <h3 className="font-semibold text-slate-800 text-sm">Chưa chọn đề tài nghiên cứu</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">Vui lòng đăng ký hoặc nhấp chọn một đề tài có sẵn ở cột biên trái để tiếp tục tiến hành cải cách sư phạm cùng Gemini AI.</p>
              </div>
            )}
          </div>

          {/* Right Column: AI Assistant Chat */}
          <div className="lg:col-span-3">
            <AIAssistant project={activeProject} apiKey={apiKey} selectedModel={selectedModel} />
          </div>

        </div>
      </main>

      {/* Footer credit bar */}
      <footer className="bg-white border-t border-slate-150 py-4 px-6 text-center text-[11px] text-slate-400 shrink-0 font-sans mt-auto">
        <p>Bản quyền © 2026 <strong>SKKN 2026 PRO</strong>. Hỗ trợ khoa học công nghệ Giáo dục &amp; Sư phạm Việt Nam.</p>
        <p className="mt-0.5 text-slate-350 font-mono">Xây dựng kiến trúc bởi Expert AI Product Architect &amp; Core Platform Engine.</p>
      </footer>

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-md w-full p-6 space-y-5 animate-scale-up relative">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-650" />
                <h3 className="font-bold text-slate-800 text-sm">Thiết lập Model &amp; API Key</h3>
              </div>
              {apiKey && (
                <button
                  onClick={() => setShowSettingsModal(false)}
                  className="text-slate-400 hover:text-slate-600 text-xs font-semibold cursor-pointer"
                >
                  Đóng
                </button>
              )}
            </div>

            <div className="space-y-4">
              <p className="text-[11.5px] text-slate-500 leading-relaxed font-medium">
                Vui lòng nhập API Key từ Google AI Studio để kích hoạt đầy đủ các chức năng AI (Phân tích, Soạn thảo, Thẩm định phản biện).
                Nếu chưa có Key, đồng chí vui lòng truy cập{" "}
                <a
                  href="https://aistudio.google.com/api-keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-655 hover:underline font-bold text-indigo-600"
                >
                  Google AI Studio (aistudio.google.com)
                </a>{" "}
                để tạo Key miễn phí.
              </p>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-600">Gemini API Key *</label>
                <div className="relative">
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-600">Lựa chọn Model AI chính</label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { id: "gemini-3-flash-preview", label: "gemini-3-flash-preview (Mặc định)", desc: "Tốc độ phản xạ cực nhanh, tối ưu chi phí và tài nguyên." },
                    { id: "gemini-3-pro-preview", label: "gemini-3-pro-preview (Khuyên dùng)", desc: "Mức độ hiểu biết sư phạm sâu sắc nhất, lý luận học thuật cao." },
                    { id: "gemini-2.5-flash", label: "gemini-2.5-flash", desc: "Phiên bản ổn định, phân tích từ ngữ và cấu trúc chuẩn." }
                  ].map((m) => {
                    const isSelected = selectedModel === m.id;
                    return (
                      <div
                        key={m.id}
                        onClick={() => setSelectedModel(m.id)}
                        className={`p-3 rounded-xl border cursor-pointer transition flex flex-col justify-between gap-1 ${
                          isSelected
                            ? "border-indigo-550 border-indigo-600 bg-indigo-50/40 text-indigo-900 shadow-sm-flat"
                            : "border-slate-150 bg-slate-50 hover:bg-slate-100/70 text-slate-600"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold">{m.label}</span>
                          <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${isSelected ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300"}`}>
                            {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white"></span>}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-normal">{m.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex gap-2 justify-end border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => {
                  if (!apiKey.trim()) {
                    alert("Vui lòng điền API Key để bắt đầu!");
                    return;
                  }
                  localStorage.setItem("gemini_api_key", apiKey.trim());
                  localStorage.setItem("gemini_selected_model", selectedModel);
                  setShowSettingsModal(false);
                  showSyncNotice("Đã lưu cấu hình khóa API");
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer transition shadow-sm"
              >
                Lưu cấu hình
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
