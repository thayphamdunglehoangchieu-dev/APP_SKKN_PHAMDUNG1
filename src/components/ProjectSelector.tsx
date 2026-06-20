import React, { useState } from "react";
import { Plus, BookOpen, GraduationCap, Calendar, FileText, Trash2, FolderOpen } from "lucide-react";
import { Project } from "../types";

interface ProjectSelectorProps {
  projects: Project[];
  activeProject: Project | null;
  onSelect: (p: Project) => void;
  onCreate: (data: any) => void;
  onDelete: (id: string) => void;
}

export default function ProjectSelector({
  projects,
  activeProject,
  onSelect,
  onCreate,
  onDelete,
}: ProjectSelectorProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Toán");
  const [grade, setGrade] = useState("Lớp 3");
  const [customSubject, setCustomSubject] = useState("");
  const [customGrade, setCustomGrade] = useState("");
  const [schoolYear, setSchoolYear] = useState("2025-2026");
  const [educationStandard, setEducationStandard] = useState("Chương trình GDPT 2018 (Thông tư 32)");

  const subjects = [
    "Toán",
    "Ngữ văn / Tiếng Việt",
    "Tiếng Anh",
    "Khoa học tự nhiên",
    "Lịch sử & Địa lý",
    "Đạo đức / Giáo dục công dân",
    "Tin học & Công nghệ",
    "Giáo dục Thể chất",
    "Mỹ thuật / Âm nhạc",
    "Hoạt động trải nghiệm",
    "Khác..."
  ];

  const grades = [
    "Khối Mầm Non",
    "Lớp 1",
    "Lớp 2",
    "Lớp 3",
    "Lớp 4",
    "Lớp 5",
    "Lớp 6",
    "Lớp 7",
    "Lớp 8",
    "Lớp 9",
    "Lớp 10",
    "Lớp 11",
    "Lớp 12",
    "Khác..."
  ];

  const standards = [
    "Chương trình GDPT 2018 (Thông tư 32)",
    "Công văn 5512/BGDĐT (Thiết kế kế hoạch bài dạy)",
    "Thông tư 05/2021/BGDĐT về hoạt động khảo thí",
    "Quy chuẩn sáng kiến kinh nghiệm Sở GD&ĐT cấp Tỉnh",
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const finalSubject = subject === "Khác..." ? (customSubject.trim() || "Môn khác") : subject;
    const finalGrade = grade === "Khác..." ? (customGrade.trim() || "Khối khác") : grade;
    onCreate({ title, subject: finalSubject, grade: finalGrade, schoolYear, educationStandard });
    setTitle("");
    setCustomSubject("");
    setCustomGrade("");
    setSubject("Toán");
    setGrade("Lớp 3");
    setShowForm(false);
  };


  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          <h2 className="font-semibold text-slate-800 text-sm">Dự án sáng kiến ({projects.length})</h2>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition flex items-center gap-1 text-xs font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo mới</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-slate-50 border border-indigo-100/60 p-4 rounded-xl mb-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Tên Đề Tài Nguyên Bản *</label>
            <textarea
              required
              rows={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Sử dụng trò chơi số học để nâng cao hứng thú học môn Toán cho học sinh lớp 3..."
              className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Môn Học</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full text-xs px-2 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {subjects.map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
              {subject === "Khác..." && (
                <input
                  type="text"
                  required
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  placeholder="Nhập tên môn học khác..."
                  className="w-full text-xs px-3 py-1.5 mt-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Khối Lớp</label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full text-xs px-2 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {grades.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              {grade === "Khác..." && (
                <input
                  type="text"
                  required
                  value={customGrade}
                  onChange={(e) => setCustomGrade(e.target.value)}
                  placeholder="Nhập tên khối lớp khác..."
                  className="w-full text-xs px-3 py-1.5 mt-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              )}
            </div>
          </div>


          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Năm Học</label>
              <input
                type="text"
                value={schoolYear}
                onChange={(e) => setSchoolYear(e.target.value)}
                className="w-full text-xs px-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tiêu Chuẩn Định Hướng</label>
              <select
                value={educationStandard}
                onChange={(e) => setEducationStandard(e.target.value)}
                className="w-full text-xs px-2 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {standards.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-1">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-500 text-xs transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition cursor-pointer"
            >
              Lưu Đề Tài
            </button>
          </div>
        </form>
      )}

      <div className="flex-1 overflow-y-auto space-y-2 max-h-[350px] pr-1">
        {projects.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <FolderOpen className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="text-xs">Chưa có dự án SKKN nào.</p>
            <p className="text-[10px] mt-1 text-slate-400">Hãy nhấn "Tạo mới" ở trên để bắt đầu.</p>
          </div>
        ) : (
          projects.map((p) => {
            const isActive = activeProject?.id === p.id;
            return (
              <div
                key={p.id}
                onClick={() => onSelect(p)}
                className={`group relative p-3 rounded-xl border transition cursor-pointer flex flex-col ${
                  isActive
                    ? "border-indigo-200 bg-indigo-50/50 text-indigo-900"
                    : "border-slate-100 bg-slate-50/40 hover:bg-slate-50 text-slate-700"
                }`}
              >
                <div className="flex items-start justify-between gap-2 pr-6">
                  <h3 className="text-xs font-semibold leading-tight text-slate-800 line-clamp-2">
                    {p.title}
                  </h3>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(p.id);
                    }}
                    className="absolute right-2 top-2 p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition opacity-0 group-hover:opacity-100 cursor-pointer"
                    title="Xóa đề tài"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="inline-flex items-center gap-0.5 text-[10px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded-md font-medium border border-indigo-100">
                    <GraduationCap className="w-3 h-3" />
                    {p.subject} (Khối {p.grade})
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[10px] bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded-md font-medium border border-teal-100">
                    <Calendar className="w-3 h-3" />
                    {p.schoolYear}
                  </span>
                </div>

                <div className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-500">
                  <FileText className="w-3 h-3 text-slate-400" />
                  <span className="truncate">{p.educationStandard}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
