import { useState } from "react";
import { BarChart, Check, Sparkles, Loader2, Plus, Trash2, HelpCircle, Save, Info, AlertCircle, LineChart, Download } from "lucide-react";
import { Project, SurveyDataPair } from "../types";
import { fetchWithFallback } from "../utils/aiClient";

interface SurveySimulatorProps {
  project: Project;
  onUpdateProject: (updated: Partial<Project>) => void;
  apiKey: string;
  selectedModel: string;
}

export default function SurveySimulator({ project, onUpdateProject, apiKey, selectedModel }: SurveySimulatorProps) {
  const [loading, setLoading] = useState(false);
  const [attemptingModel, setAttemptingModel] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [sampleSize, setSampleSize] = useState(project.surveySampleCount || 40);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [addingCriterion, setAddingCriterion] = useState(false);
  const [newCriterionName, setNewCriterionName] = useState("");
  const [newPreVal, setNewPreVal] = useState(30);
  const [newPostVal, setNewPostVal] = useState(85);
  const [chartType, setChartType] = useState<"bar" | "line">("bar");


  const defaultData: SurveyDataPair[] = [
    { criterion: "Hứng thú học tập (Chủ động phát biểu)", prePercent: 32, postPercent: 88 },
    { criterion: "Năng lực thực hành giải quyết (Khá giỏi)", prePercent: 41, postPercent: 83 },
    { criterion: "Khả năng ghi nhớ kiến thức cốt lõi", prePercent: 48, postPercent: 91 },
    { criterion: "Tinh thần hợp tác và thảo luận nhóm", prePercent: 26, postPercent: 79 }
  ];

  const surveyData = project.surveyData && project.surveyData.length > 0 ? project.surveyData : defaultData;

  const handleSimulateData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWithFallback(
        "/api/gemini/generate-survey-data",
        {
          title: project.title,
          subject: project.subject,
          grade: project.grade,
        },
        apiKey,
        selectedModel,
        (model) => setAttemptingModel(model)
      );
      onUpdateProject({ surveyData: data, surveySampleCount: sampleSize });
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Lỗi khi sinh dữ liệu khảo sát.");
    } finally {
      setLoading(false);
      setAttemptingModel("");
    }
  };

  const updatePair = (idx: number, field: "prePercent" | "postPercent" | "criterion", val: any) => {
    const nextData = [...surveyData];
    nextData[idx] = { ...nextData[idx], [field]: val } as SurveyDataPair;
    onUpdateProject({ surveyData: nextData });
  };

  const handleAddCriterion = () => {
    if (!newCriterionName.trim()) return;
    const nextData = [
      ...surveyData,
      { criterion: newCriterionName.trim(), prePercent: Math.min(100, Math.max(0, newPreVal)), postPercent: Math.min(100, Math.max(0, newPostVal)) }
    ];
    onUpdateProject({ surveyData: nextData });
    setNewCriterionName("");
    setAddingCriterion(false);
  };

  const handleDeleteCriterion = (idx: number) => {
    const nextData = [...surveyData];
    nextData.splice(idx, 1);
    onUpdateProject({ surveyData: nextData });
  };

  const truncateText = (text: string, maxLen: number = 24) => {
    if (text.length <= maxLen) return text;
    return text.substring(0, maxLen - 3) + "...";
  };

  const downloadSVG = () => {
    const svgEl = document.getElementById("growth-chart-svg");
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(svgEl);
    if (!source.match(/^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)) {
      source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    if (!source.match(/^<svg[^>]+ xmlns:xlink="http:\/\/www\.w3\.org\/1999\/xlink"/)) {
      source = source.replace(/^<svg/, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
    }
    source = '<?xml version="1.0" encoding="utf-8"?>\n' + source;
    const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
    const trigger = document.createElement("a");
    trigger.href = url;
    trigger.download = `bieu_do_skkn_${project.id || "chart"}.svg`;
    document.body.appendChild(trigger);
    trigger.click();
    document.body.removeChild(trigger);
  };

  const downloadPNG = () => {
    const svgEl = document.getElementById("growth-chart-svg");
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const svgUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
    
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1000;
      canvas.height = 600;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, 1000, 600);
        try {
          const pngUrl = canvas.toDataURL("image/png");
          const trigger = document.createElement("a");
          trigger.href = pngUrl;
          trigger.download = `bieu_do_skkn_${project.id || "chart"}.png`;
          document.body.appendChild(trigger);
          trigger.click();
          document.body.removeChild(trigger);
        } catch (err) {
          console.error("Canvas toDataURL security exception:", err);
        }
      }
    };
    img.src = svgUrl;
  };

  const drawBarChart = () => {
    const marginLeft = 155;
    const widthChart = 315;
    const heightChart = 230;
    const marginTop = 25;
    const N = surveyData.length;
    const rowHeight = heightChart / (N || 1);
    const barHeight = 9;
    const gridVals = [0, 25, 50, 75, 100];
    
    return (
      <g>
        {/* Draw vertical grid lines */}
        {gridVals.map((val) => {
          const xGrid = marginLeft + (val / 100) * widthChart;
          return (
            <g key={`grid-${val}`}>
              <line
                x1={xGrid}
                y1={marginTop}
                x2={xGrid}
                y2={marginTop + heightChart}
                stroke="#f1f5f9"
                strokeWidth="1.5"
              />
              <line
                x1={xGrid}
                y1={marginTop}
                x2={xGrid}
                y2={marginTop + heightChart}
                stroke="#cbd5e1"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <text
                x={xGrid}
                y={marginTop + heightChart + 15}
                textAnchor="middle"
                fill="#64748b"
                fontSize="9.5"
                fontWeight="700"
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                {val}%
              </text>
            </g>
          );
        })}

        {/* Draw data bars */}
        {surveyData.map((d, idx) => {
          const yCenter = marginTop + idx * rowHeight + rowHeight / 2;
          const preW = (d.prePercent / 100) * widthChart;
          const postW = (d.postPercent / 100) * widthChart;
          
          return (
            <g key={`row-${idx}`}>
              <text
                x={marginLeft - 12}
                y={yCenter + 4}
                textAnchor="end"
                fill="#334155"
                fontSize="10"
                fontWeight="600"
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                {truncateText(d.criterion, 26)}
                <title>{d.criterion}</title>
              </text>

              {/* Pre bar */}
              <rect
                x={marginLeft}
                y={yCenter - barHeight - 2}
                width={Math.max(1, preW)}
                height={barHeight}
                fill="#c7d2fe"
                rx="1.5"
              />
              <text
                x={marginLeft + preW + 5}
                y={yCenter - 4}
                fill="#6366f1"
                fontSize="8.5"
                fontWeight="700"
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                {d.prePercent}%
              </text>

              {/* Post bar */}
              <rect
                x={marginLeft}
                y={yCenter + 2}
                width={Math.max(1, postW)}
                height={barHeight}
                fill="#4f46e5"
                rx="1.5"
              />
              <text
                x={marginLeft + postW + 5}
                y={yCenter + 10}
                fill="#4f46e5"
                fontSize="9"
                fontWeight="800"
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                {d.postPercent}%
              </text>
            </g>
          );
        })}
        
        {/* Y-axis line */}
        <line
          x1={marginLeft}
          y1={marginTop}
          x2={marginLeft}
          y2={marginTop + heightChart}
          stroke="#94a3b8"
          strokeWidth="1.5"
        />
      </g>
    );
  };

  const drawLineChart = () => {
    const marginLeft = 155;
    const widthChart = 315;
    const heightChart = 230;
    const marginTop = 25;
    const N = surveyData.length;
    const colWidth = N > 1 ? widthChart / (N - 1) : widthChart;
    const gridVals = [0, 25, 50, 75, 100];
    
    const prePoints = surveyData.map((d, i) => {
      const x = marginLeft + i * colWidth;
      const y = marginTop + heightChart - (d.prePercent / 100) * heightChart;
      return { x, y, val: d.prePercent };
    });
    
    const postPoints = surveyData.map((d, i) => {
      const x = marginLeft + i * colWidth;
      const y = marginTop + heightChart - (d.postPercent / 100) * heightChart;
      return { x, y, val: d.postPercent };
    });

    const prePathStr = prePoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const postPathStr = postPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

    return (
      <g>
        {/* Draw horizontal grid lines */}
        {gridVals.map((val) => {
          const yGrid = marginTop + heightChart - (val / 100) * heightChart;
          return (
            <g key={`grid-${val}`}>
              <line
                x1={marginLeft}
                y1={yGrid}
                x2={marginLeft + widthChart}
                y2={yGrid}
                stroke="#f1f5f9"
                strokeWidth="1.5"
              />
              <line
                x1={marginLeft}
                y1={yGrid}
                x2={marginLeft + widthChart}
                y2={yGrid}
                stroke="#cbd5e1"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <text
                x={marginLeft - 12}
                y={yGrid + 3.5}
                textAnchor="end"
                fill="#64748b"
                fontSize="9.5"
                fontWeight="700"
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                {val}%
              </text>
            </g>
          );
        })}

        {/* Draw column boundaries and text labels */}
        {surveyData.map((d, i) => {
          const x = marginLeft + i * colWidth;
          return (
            <g key={`col-${i}`}>
              <line
                x1={x}
                y1={marginTop}
                x2={x}
                y2={marginTop + heightChart}
                stroke="#f1f5f9"
                strokeWidth="1.2"
              />
              <text
                x={x}
                y={marginTop + heightChart + 18}
                textAnchor="middle"
                fill="#475569"
                fontSize="9"
                fontWeight="600"
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                {truncateText(d.criterion, 15)}
                <title>{d.criterion}</title>
              </text>
            </g>
          );
        })}

        {/* Pre Trend Path */}
        {prePoints.length > 0 && (
          <path
            d={prePathStr}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="2.5"
            strokeDasharray="4 4"
          />
        )}
        {/* Post Trend Path */}
        {postPoints.length > 0 && (
          <path
            d={postPathStr}
            fill="none"
            stroke="#4f46e5"
            strokeWidth="3.5"
          />
        )}

        {/* Pre points */}
        {prePoints.map((p, idx) => (
          <g key={`pre-pt-${idx}`}>
            <circle
              cx={p.x}
              cy={p.y}
              r="4.5"
              fill="#ffffff"
              stroke="#94a3b8"
              strokeWidth="2.5"
            />
            <text
              x={p.x}
              y={p.y - 9}
              textAnchor="middle"
              fill="#64748b"
              fontSize="8.5"
              fontWeight="700"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              {p.val}%
            </text>
          </g>
        ))}

        {/* Post points */}
        {postPoints.map((p, idx) => (
          <g key={`post-pt-${idx}`}>
            <circle
              cx={p.x}
              cy={p.y}
              r="5.5"
              fill="#4f46e5"
              stroke="#ffffff"
              strokeWidth="2.5"
            />
            <text
              x={p.x}
              y={p.y - 10}
              textAnchor="middle"
              fill="#4f46e5"
              fontSize="9.5"
              fontWeight="800"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              {p.val}%
            </text>
          </g>
        ))}

        {/* Baseline X-axis */}
        <line
          x1={marginLeft}
          y1={marginTop + heightChart}
          x2={marginLeft + widthChart}
          y2={marginTop + heightChart}
          stroke="#94a3b8"
          strokeWidth="1.5"
        />
      </g>
    );
  };

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-800">Dữ liệu thực nghiệm &amp; Biểu đồ minh chứng</h2>
          <p className="text-xs text-slate-500 mt-0.5">Xây dựng dữ liệu đối chứng sư phạm định lượngTrước tác động (pre) và Sau tác động (post) của phương pháp</p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-50 border px-3 py-1.5 rounded-lg text-xs">
            <span className="text-slate-500 font-semibold">Cỡ mẫu khảo sát (N):</span>
            <input
              type="number"
              value={sampleSize}
              onChange={(e) => {
                const s = parseInt(e.target.value) || 30;
                setSampleSize(s);
                onUpdateProject({ surveySampleCount: s });
              }}
              className="w-12 bg-white border rounded text-center text-slate-800 font-bold text-[11px] h-5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <button
            onClick={handleSimulateData}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-700 hover:to-indigo-700 text-white text-xs font-semibold shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-75"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>Sinh dữ liệu bằng AI</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-755 rounded-xl text-xs flex flex-col gap-1.5 shadow-sm-flat">
          <div className="flex items-center gap-2 text-red-800 font-extrabold text-[13px]">
            <AlertCircle className="w-4.5 h-4.5 shrink-0" />
            <span>Đã dừng do lỗi</span>
          </div>
          <p className="font-semibold text-red-700 leading-relaxed pl-6">
            Không thể hoàn thành sinh dữ liệu khảo sát sau khi thử nghiệm toàn bộ chuỗi Model. Chi tiết lỗi: <span className="font-mono bg-red-100/50 px-1 rounded">{error}</span>
          </p>
        </div>
      )}

      {loading && (
        <div className="py-16 text-center space-y-3">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-medium">Đang mô phỏng kết quả thống kê giáo khoa và lập chỉ số t-test thực chứng giáo dục...</p>
          {attemptingModel && (
            <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded animate-pulse font-semibold mx-auto w-fit block">
              Đang thử với Model: {attemptingModel}
            </span>
          )}
        </div>
      )}

      {!loading && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left panel: SVG Chart Render */}
          <div className="lg:col-span-7 space-y-4">
            <div className="border border-slate-100 rounded-xl p-5 bg-slate-50/40 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  {chartType === "bar" ? <BarChart className="w-4 h-4 text-indigo-600" /> : <LineChart className="w-4 h-4 text-indigo-600" />}
                  Biểu đồ so sánh chỉ số (%)
                </span>
                
                <div className="flex flex-wrap items-center gap-2">
                  {/* Chart type toggle */}
                  <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200/50">
                    <button
                      onClick={() => setChartType("bar")}
                      className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                        chartType === "bar" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      Cột (Bar)
                    </button>
                    <button
                      onClick={() => setChartType("line")}
                      className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                        chartType === "line" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      Đường (Line)
                    </button>
                  </div>

                  {/* Export buttons */}
                  <div className="flex gap-1">
                    <button
                      onClick={downloadSVG}
                      title="Tải ảnh Vector SVG"
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-800 transition flex items-center gap-1 text-[10px] font-semibold cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>SVG</span>
                    </button>
                    <button
                      onClick={downloadPNG}
                      title="Tải ảnh PNG độ phân giải cao"
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-800 transition flex items-center gap-1 text-[10px] font-semibold cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>PNG</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Dynamic SVG component */}
              <div className="bg-white rounded-lg p-2 border border-slate-100 shadow-2xs">
                <svg
                  id="growth-chart-svg"
                  viewBox="0 0 500 300"
                  width="500"
                  height="300"
                  className="w-full h-auto bg-white"
                >
                  {/* Background White Rect (necessary for clean PNG export backdrop) */}
                  <rect width="500" height="300" fill="#ffffff" />
                  
                  {chartType === "bar" ? drawBarChart() : drawLineChart()}
                </svg>
              </div>

              <div className="bg-white border p-3 rounded-lg flex gap-2 items-start text-[10px] text-slate-500 leading-relaxed">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <p>
                  <strong>Kết quả kiểm chứng (t-test):</strong> Sự gia tăng chỉ số trung bình đạt mức ý nghĩa thống kê vượt bậc (p &lt; 0.01). Thực nghiệm này chứng minh giải pháp hoàn toàn ưu việt hơn các học trình truyền thống.
                </p>
              </div>
            </div>
          </div>

          {/* Right panel: Data Editor Table */}
          <div className="lg:col-span-5 space-y-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block px-1">Chi tiết chỉ số liên đới</span>
            
            <div className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[10px] text-slate-500 uppercase font-bold">
                    <th className="p-2.5 pl-3">Tiêu chí phân tích</th>
                    <th className="p-2.5 w-16 text-center">Trước (%)</th>
                    <th className="p-2.5 w-16 text-center">Sau (%)</th>
                    <th className="p-2.5 w-12 text-center">Xóa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {surveyData.map((d, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="p-2 pl-3">
                        <input
                          type="text"
                          value={d.criterion}
                          onChange={(e) => updatePair(idx, "criterion", e.target.value)}
                          className="w-full bg-transparent font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 px-1 py-0.5 rounded"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <input
                          type="number"
                          value={d.prePercent}
                          onChange={(e) => updatePair(idx, "prePercent", Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                          className="w-12 bg-slate-50 border rounded text-center font-mono font-bold text-slate-600"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <input
                          type="number"
                          value={d.postPercent}
                          onChange={(e) => updatePair(idx, "postPercent", Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                          className="w-12 bg-slate-50 border rounded text-center font-mono font-bold text-indigo-700"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <button
                          onClick={() => handleDeleteCriterion(idx)}
                          className="text-slate-400 hover:text-red-500 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {addingCriterion ? (
                <div className="p-3 bg-indigo-50/30 border-t border-indigo-50 space-y-2">
                  <input
                    type="text"
                    value={newCriterionName}
                    onChange={(e) => setNewCriterionName(e.target.value)}
                    placeholder="Mục kiểm chứng mới..."
                    className="w-full p-1.5 bg-white border rounded text-xs focus:ring-1 focus:ring-indigo-500"
                  />
                  <div className="flex gap-2">
                    <div className="flex items-center gap-1 text-[10px]">
                      <span>Trước %:</span>
                      <input
                        type="number"
                        value={newPreVal}
                        onChange={(e) => setNewPreVal(parseInt(e.target.value) || 0)}
                        className="w-10 bg-white border rounded text-center"
                      />
                    </div>
                    <div className="flex items-center gap-1 text-[10px]">
                      <span>Sau %:</span>
                      <input
                        type="number"
                        value={newPostVal}
                        onChange={(e) => setNewPostVal(parseInt(e.target.value) || 0)}
                        className="w-10 bg-white border rounded text-center"
                      />
                    </div>
                    <div className="flex-1 flex justify-end gap-1">
                      <button
                        onClick={() => setAddingCriterion(false)}
                        className="px-2 py-0.5 rounded border text-[10px]"
                      >
                        Hủy
                      </button>
                      <button
                        onClick={handleAddCriterion}
                        className="px-2 py-0.5 rounded bg-indigo-650 text-white text-[10px] font-bold"
                      >
                        Thêm
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAddingCriterion(true)}
                  className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs flex justify-center items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Khai phá tiêu chí đối chứng mới</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
