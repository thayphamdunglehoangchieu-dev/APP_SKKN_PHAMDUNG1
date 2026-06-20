import { useState } from "react";
import { List, Plus, Trash2, Library, Sparkles, Loader2, ArrowRight, Save, Eye, AlertCircle } from "lucide-react";
import { Project, ChapterOutline } from "../types";
import { fetchWithFallback } from "../utils/aiClient";

interface OutlinePlannerProps {
  project: Project;
  onUpdateProject: (updated: Partial<Project>) => void;
  onNextStep: () => void;
  apiKey: string;
  selectedModel: string;
}

export default function OutlinePlanner({ project, onUpdateProject, onNextStep, apiKey, selectedModel }: OutlinePlannerProps) {
  const [loading, setLoading] = useState(false);
  const [attemptingModel, setAttemptingModel] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [newSubSec, setNewSubSec] = useState("");

  const generateOutline = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWithFallback(
        "/api/gemini/generate-outline",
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
      onUpdateProject({ outline: data });
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Lỗi khi tạo dàn ý.");
    } finally {
      setLoading(false);
      setAttemptingModel("");
    }
  };

  const handleUpdateChapter = (chapterId: string, updatedFields: Partial<ChapterOutline>) => {
    if (!project.outline) return;
    const nextOutline = project.outline.map((ch) => {
      if (ch.id === chapterId) {
        return { ...ch, ...updatedFields } as ChapterOutline;
      }
      return ch;
    });
    onUpdateProject({ outline: nextOutline });
  };

  const addSubsection = (chapterId: string) => {
    if (!newSubSec.trim() || !project.outline) return;
    const chapter = project.outline.find((ch) => ch.id === chapterId);
    if (chapter) {
      handleUpdateChapter(chapterId, {
        subSections: [...chapter.subSections, newSubSec.trim()],
      });
      setNewSubSec("");
    }
  };

  const removeSubsection = (chapterId: string, idx: number) => {
    if (!project.outline) return;
    const chapter = project.outline.find((ch) => ch.id === chapterId);
    if (chapter) {
      const nextSub = [...chapter.subSections];
      nextSub.splice(idx, 1);
      handleUpdateChapter(chapterId, { subSections: nextSub });
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-800">Thiết kế &amp; Quy hoạch cấu trúc chương</h2>
          <p className="text-xs text-slate-500 mt-0.5">Xác lập các đề mục, chương trình và tiêu chí phân bổ từ ngữ trước khi AI biên soạn chi tiết</p>
        </div>
        <button
          onClick={generateOutline}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-xs font-semibold shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-75"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          <span>{project.outline ? "Tải lại mẫu chương" : "Tự động lập dàn ý AI"}</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-750 rounded-xl text-xs flex flex-col gap-1.5 shadow-sm-flat">
          <div className="flex items-center gap-2 text-red-800 font-extrabold text-[13px]">
            <AlertCircle className="w-4.5 h-4.5 shrink-0" />
            <span>Đã dừng do lỗi</span>
          </div>
          <p className="font-semibold text-red-700 leading-relaxed pl-6">
            Không thể lập dàn ý đề tài sau khi thử nghiệm toàn bộ chuỗi Model. Chi tiết lỗi: <span className="font-mono bg-red-100/50 px-1 rounded">{error}</span>
          </p>
        </div>
      )}

      {loading && (
        <div className="space-y-4 py-8">
          <div className="flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
            <p className="text-xs text-slate-500 font-semibold text-center max-w-sm">
              Gemini đang phân bổ cơ cấu chương, chuẩn bị dàn ý 6 chương chuẩn quy chế sáng kiến giáo dục...
            </p>
            {attemptingModel && (
              <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded animate-pulse font-semibold">
                Đang thử với Model: {attemptingModel}
              </span>
            )}
          </div>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-slate-50 rounded-xl border border-slate-100 animate-pulse"></div>
            ))}
          </div>
        </div>
      )}

      {!loading && !project.outline && (
        <div className="p-10 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 text-center space-y-3">
          <Library className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="font-semibold text-slate-700 text-sm">Chưa có cơ cấu chương sáng kiến</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Hệ thống sẽ tạo ra toàn diện 6 chương học thuật chính tông của ngành sư phạm kèm đầy đủ nội dung mục nhỏ phân bổ chuẩn khoa học sáng kiến.
          </p>
          <button
            onClick={generateOutline}
            className="px-5 py-2 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer transition shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>Phát thảo cơ cấu ngay</span>
          </button>
        </div>
      )}

      {!loading && project.outline && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {project.outline.map((ch, oIdx) => {
              const isEditing = editingChapterId === ch.id;

              return (
                <div
                  key={ch.id}
                  className={`border rounded-xl p-4 transition-all duration-300 relative ${
                    isEditing
                      ? "border-indigo-400 ring-1 ring-indigo-400 bg-indigo-50/10 shadow-sm"
                      : "border-slate-100 hover:border-slate-200 bg-slate-50/30"
                  }`}
                >
                  <div className="absolute top-4 right-4 flex items-center gap-1">
                    <button
                      onClick={() => setEditingChapterId(isEditing ? null : ch.id)}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                        isEditing
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                      }`}
                    >
                      {isEditing ? (
                        <span className="flex items-center gap-1">
                          <Save className="w-3 h-3" /> Lưu đề mục
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          Tùy chỉnh
                        </span>
                      )}
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-extrabold text-indigo-600 px-1.5 py-0.5 bg-indigo-50 border border-indigo-100 rounded-md">
                        {ch.chapterNumber}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold font-mono">
                        ~{ch.suggestedWordCount} từ
                      </span>
                    </div>

                    {isEditing ? (
                      <input
                        type="text"
                        value={ch.title}
                        onChange={(e) => handleUpdateChapter(ch.id, { title: e.target.value.toUpperCase() })}
                        className="w-full text-xs font-bold text-slate-800 bg-white border border-slate-200 rounded px-2 py-1 focus:ring-1 focus:ring-indigo-500 uppercase"
                      />
                    ) : (
                      <h3 className="text-xs font-bold text-slate-800 pr-16 line-clamp-2 uppercase">
                        {ch.title}
                      </h3>
                    )}

                    {/* Subsections List */}
                    <div className="space-y-1.5 pt-2">
                      <span className="text-[10px] font-bold text-slate-400 block tracking-wide uppercase">Cấu phần mục nhỏ</span>
                      <ul className="space-y-1">
                        {ch.subSections.map((sec, sIdx) => (
                          <li
                            key={sIdx}
                            className="text-[11px] text-slate-600 flex items-start gap-1 justify-between group-inside"
                          >
                            <span className="leading-relaxed">
                              {sec}
                            </span>
                            {isEditing && (
                              <button
                                type="button"
                                onClick={() => removeSubsection(ch.id, sIdx)}
                                className="text-red-500 hover:bg-red-50 p-0.5 rounded transition shrink-0 cursor-pointer"
                                title="Xóa đề mục nhỏ"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Add new Subsection control */}
                    {isEditing && (
                      <div className="flex gap-1 pt-2 border-t border-slate-100 mt-2">
                        <input
                          type="text"
                          value={newSubSec}
                          onChange={(e) => setNewSubSec(e.target.value)}
                          placeholder="Ý bài học mới..."
                          className="flex-1 text-[11px] px-2 py-1 bg-white border border-slate-200 rounded focus:ring-1 focus:ring-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => addSubsection(ch.id)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded p-1 cursor-pointer transition shrink-0"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100">
            <button
              onClick={onNextStep}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <span>Xác nhận cơ cấu &amp; Sang chương viết chi tiết</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
