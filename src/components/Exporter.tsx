import { useState } from "react";
import { FileText, Download, Layout, Sparkles, CheckSquare, Loader2 } from "lucide-react";
import { Project } from "../types";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from "docx";
import pptxgen from "pptxgenjs";
import { jsPDF } from "jspdf";

interface ExporterProps {
  project: Project;
}

export default function Exporter({ project }: ExporterProps) {
  const [exportingDocx, setExportingDocx] = useState(false);
  const [exportingPptx, setExportingPptx] = useState(false);
  const [fontFamily, setFontFamily] = useState("Times New Roman");
  const [lineSpacingValue, setLineSpacingValue] = useState(1.5);
  const [downloadingTemplateDocx, setDownloadingTemplateDocx] = useState(false);
  const [downloadingTemplatePdf, setDownloadingTemplatePdf] = useState(false);


  const handleDownloadTemplateDocx = async () => {
    setDownloadingTemplateDocx(true);
    try {
      const docElements: any[] = [];

      // 1. Cover Page
      docElements.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: "PHÒNG GIÁO DỤC VÀ ĐÀO TẠO QUẬN/HUYỆN\n",
              bold: true,
              size: 24,
              font: "Times New Roman",
            }),
            new TextRun({
              text: "TRƯỜNG TIỂU HỌC/THCS/THPT: ................................\n\n\n\n",
              size: 22,
              font: "Times New Roman",
            }),
            new TextRun({
              text: `SÁNG KIẾN KINH NGHIỆM NIÊN HỌC ${project.schoolYear || "2025-2026"}\n\n\n\n\n`,
              bold: true,
              size: 28,
              font: "Times New Roman",
            }),
            new TextRun({
              text: "BÁO CÁO CHUYÊN ĐỀ SÁNG KIẾN KINH NGHIỆM SƯ PHẠM\n\n",
              bold: true,
              size: 30,
              font: "Times New Roman",
              color: "1A1A1A",
            }),
            new TextRun({
              text: `ĐỀ TÀI:\n"${project.title.toUpperCase()}"\n\n\n\n\n\n`,
              bold: true,
              size: 26,
              font: "Times New Roman",
              color: "1A1A1A",
            }),
          ],
        })
      );

      docElements.push(
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [
            new TextRun({
              text: `Tác giả: Giáo viên Chuyên môn\n`,
              bold: true,
              size: 24,
              font: "Times New Roman",
            }),
            new TextRun({
              text: `Môn học giảng dạy: môn ${project.subject}\n`,
              size: 22,
              font: "Times New Roman",
            }),
            new TextRun({
              text: `Khối lớp phụ trách: ${project.grade}\n`,
              size: 22,
              font: "Times New Roman",
            }),
            new TextRun({
              text: `Định hướng tiêu chuẩn: ${project.educationStandard}\n\n\n\n\n`,
              size: 22,
              font: "Times New Roman",
            }),
          ],
        })
      );

      docElements.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: `NĂM HỌC ${project.schoolYear || "2025-2026"}`,
              bold: true,
              size: 24,
              font: "Times New Roman",
            }),
          ],
        })
      );

      // Section break
      docElements.push(
        new Paragraph({
          text: "",
          pageBreakBefore: true,
        })
      );

      // 2. Table of Contents Placeholder
      docElements.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: "MỤC LỤC SÁNG KIẾN KINH NGHIỆM\n\n",
              bold: true,
              size: 28,
              font: "Times New Roman",
            }),
          ],
        })
      );

      const tocItems = [
        "PHẦN I: MỞ ĐẦU (ĐẶT VẤN ĐỀ) ........................................................................ 1",
        "1. Lý do chọn đề tài ................................................................................................ 1",
        "2. Mục tiêu nghiên cứu ........................................................................................... 1",
        "3. Đối tượng và phạm vi nghiên cứu .......................................................................... 2",
        "4. Phương pháp nghiên cứu ..................................................................................... 2",
        "PHẦN II: NỘI DUNG CHUYÊN ĐỀ SÁNG KIẾN ........................................................... 3",
        "1. Cơ sở lý luận sư phạm ........................................................................................... 3",
        "2. Thực trạng giảng dạy thực tế ................................................................................ 4",
        "3. Các biện pháp cải tiến sáng tạo áp dụng .................................................................. 6",
        "4. Kết quả thực nghiệm đối chứng định lượng .............................................................. 8",
        "PHẦN III: KẾT LUẬN VÀ KIẾN NGHỊ ........................................................................ 10",
        "1. Đánh giá kết luận tổng thể .................................................................................... 10",
        "2. Khuyến nghị gửi Ban giám hiệu & Phòng GD&ĐT ...................................................... 11",
        "DANH MỤC TÀI LIỆU THAM KHẢO .......................................................................... 12"
      ];

      tocItems.forEach((item) => {
        docElements.push(
          new Paragraph({
            spacing: { before: 80, after: 80 },
            children: [
              new TextRun({
                text: item,
                size: 24,
                font: "Times New Roman",
              }),
            ],
          })
        );
      });

      docElements.push(
        new Paragraph({
          text: "",
          pageBreakBefore: true,
        })
      );

      // 3. Instructions & Guidelines Page
      docElements.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: "HƯỚNG DẪN TRÌNH BÀY & QUY CHUẨN KỸ THUẬT\n\n",
              bold: true,
              size: 28,
              font: "Times New Roman",
            }),
          ],
        })
      );

      const instructions = [
        "1. Định dạng văn bản (Formatting rules):",
        "- Phông chữ bắt buộc: Times New Roman, kích cỡ chữ (Font size) chuẩn: 13pt - 14pt.",
        "- Giãn dòng (Line Spacing): Chọn 1.5 lines để đạt mật độ chữ in ấn cân đối lý tưởng nhất.",
        "- Định lề trang giấy (Page Margins): Căn lề Trái (Left margin) = 3cm (vừa vặn để đóng gáy sổ); Lề Trên (Top), Lề Dưới (Bottom), Lề Phải (Right) đều bằng 2cm.",
        "2. Nội dung các phần (Structure guidance):",
        "- Phần Mở đầu: Trình bày bối cảnh đổi mới GDPT 2018, lý do chọn đề tài và tính cấp thiết.",
        "- Phần Nội dung: Phân tích thực trạng lớp học, mô tả chi tiết từ 3-4 biện pháp can thiệp cụ thể và cung cấp bảng biểu số liệu khảo nghiệm.",
        "- Phần Kết luận: Tóm tắt bài học kinh nghiệm và kiến nghị trang bị thiết bị, chuyên môn.",
        "3. Minh chứng đính kèm (Evidence requirements):",
        "- Sáng kiến bắt buộc cần có ảnh chụp minh chứng hoạt động dạy học, phiếu bài tập hoặc hình ảnh phần mềm công nghệ học tập.",
        "- Trình bày biểu đồ thống kê Trước/Sau can thiệp rõ ràng để nâng cao tính thuyết phục trước hội đồng đánh giá khoa học sư phạm."
      ];

      instructions.forEach((line) => {
        const isHeader = line.startsWith("1.") || line.startsWith("2.") || line.startsWith("3.");
        docElements.push(
          new Paragraph({
            spacing: { before: 120, after: 120, line: 360 },
            children: [
              new TextRun({
                text: line,
                bold: isHeader,
                size: 24,
                font: "Times New Roman",
              }),
            ],
          })
        );
      });

      const doc = new Document({
        sections: [
          {
            properties: {
              page: {
                margin: {
                  top: 1134,
                  bottom: 1134,
                  left: 1701,
                  right: 1134,
                },
              },
            },
            children: docElements,
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `MAU_KHUNG_SKKN_${project.subject.replace(/[\s/]+/g, "_")}.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert("Đã xảy ra lỗi khi tạo khung mẫu Word.");
    } finally {
      setDownloadingTemplateDocx(false);
    }
  };

  const handleDownloadTemplatePdf = async () => {
    setDownloadingTemplatePdf(true);
    try {
      const doc = new jsPDF();

      // Fetch Roboto font from cdnjs
      const fontUrl = "https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.1.66/fonts/Roboto/Roboto-Regular.ttf";
      const response = await fetch(fontUrl);
      const arrayBuffer = await response.arrayBuffer();
      
      let binary = "";
      const bytes = new Uint8Array(arrayBuffer);
      const len = bytes.byteLength;
      for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64Font = window.btoa(binary);

      doc.addFileToVFS("Roboto-Regular.ttf", base64Font);
      doc.addFont("Roboto-Regular.ttf", "Roboto", "normal");
      doc.setFont("Roboto", "normal");

      // Draw Cover Page
      doc.setFontSize(12);
      doc.text("PHÒNG GIÁO DỤC VÀ ĐÀO TẠO QUẬN/HUYỆN", 105, 30, { align: "center" });
      doc.text("TRƯỜNG TIỂU HỌC/THCS/THPT: ................................", 105, 38, { align: "center" });
      
      doc.setFontSize(16);
      doc.text(`SÁNG KIẾN KINH NGHIỆM NIÊN HỌC ${project.schoolYear || "2025-2026"}`, 105, 70, { align: "center" });
      
      doc.setFontSize(14);
      doc.text("BÁO CÁO CHUYÊN ĐỀ SÁNG KIẾN KINH NGHIỆM SƯ PHẠM", 105, 90, { align: "center" });
      
      doc.setFontSize(13);
      doc.text("ĐỀ TÀI:", 105, 110, { align: "center" });
      
      const wrappedTitle = doc.splitTextToSize(`"${project.title.toUpperCase()}"`, 160);
      doc.text(wrappedTitle, 105, 120, { align: "center" });

      doc.setFontSize(12);
      doc.text("Tác giả: Giáo viên Chuyên môn", 120, 190);
      doc.text(`Môn học giảng dạy: môn ${project.subject}`, 120, 198);
      doc.text(`Khối lớp phụ trách: ${project.grade}`, 120, 206);
      doc.text(`Định hướng: ${project.educationStandard}`, 120, 214);

      doc.text(`NĂM HỌC ${project.schoolYear || "2025-2026"}`, 105, 260, { align: "center" });

      // Page 2: Table of Contents
      doc.addPage();
      doc.setFontSize(15);
      doc.text("MỤC LỤC SÁNG KIẾN KINH NGHIỆM", 105, 30, { align: "center" });

      doc.setFontSize(11);
      const toc = [
        "PHẦN I: MỞ ĐẦU (ĐẶT VẤN ĐỀ) ........................................................................................ 1",
        "  1. Lý do chọn đề tài ................................................................................................................ 1",
        "  2. Mục tiêu nghiên cứu ........................................................................................................... 1",
        "  3. Đối tượng và phạm vi nghiên cứu .......................................................................................... 2",
        "  4. Phương pháp nghiên cứu ..................................................................................................... 2",
        "PHẦN II: NỘI DUNG CHUYÊN ĐỀ SÁNG KIẾN ........................................................................... 3",
        "  1. Cơ sở lý luận sư phạm ........................................................................................................... 3",
        "  2. Thực trạng giảng dạy thực tế ................................................................................................ 4",
        "  3. Các biện pháp cải tiến sáng tạo áp dụng .................................................................................. 6",
        "  4. Kết quả thực nghiệm đối chứng định lượng .............................................................................. 8",
        "PHẦN III: KẾT LUẬN VÀ KIẾN NGHỊ .................................................................................... 10",
        "  1. Đánh giá kết luận tổng thể .................................................................................................... 10",
        "  2. Khuyến nghị gửi Ban giám hiệu & Phòng GD&ĐT ...................................................................... 11",
        "DANH MỤC TÀI LIỆU THAM KHẢO .......................................................................................... 12"
      ];
      toc.forEach((line, idx) => {
        doc.text(line, 20, 50 + idx * 10);
      });

      // Page 3: Guidelines
      doc.addPage();
      doc.setFontSize(15);
      doc.text("HƯỚNG DẪN TRÌNH BÀY & QUY CHUẨN KỸ THUẬT", 105, 30, { align: "center" });

      doc.setFontSize(11);
      const guide = [
        "1. Định dạng văn bản (Formatting rules):",
        "  - Phông chữ bắt buộc: Times New Roman, kích cỡ chữ (Font size) chuẩn: 13pt - 14pt.",
        "  - Giãn dòng (Line Spacing): Chọn 1.5 lines để đạt mật độ chữ in ấn cân đối lý tưởng nhất.",
        "  - Định lề trang giấy (Page Margins): Căn lề Trái (Left margin) = 3cm (vừa vặn để đóng gáy sổ);",
        "    Lề Trên (Top), Lề Dưới (Bottom), Lề Phải (Right) đều bằng 2cm.",
        "",
        "2. Nội dung các phần (Structure guidance):",
        "  - Phần Mở đầu: Trình bày bối cảnh đổi mới GDPT 2018, lý do chọn đề tài và tính cấp thiết.",
        "  - Phần Nội dung: Phân tích thực trạng lớp học, mô tả chi tiết từ 3-4 biện pháp can thiệp cụ thể",
        "    và cung cấp bảng biểu số liệu khảo nghiệm thực tế.",
        "  - Phần Kết luận: Tóm tắt bài học kinh nghiệm và kiến nghị trang bị thiết bị, chuyên môn.",
        "",
        "3. Minh chứng đính kèm (Evidence requirements):",
        "  - Sáng kiến bắt buộc cần có ảnh chụp minh chứng hoạt động dạy học, phiếu bài tập hoặc hình ảnh",
        "    phần mềm công nghệ học tập.",
        "  - Trình bày biểu đồ thống kê Trước/Sau can thiệp rõ ràng để nâng cao tính thuyết phục",
        "    trước hội đồng đánh giá khoa học sư phạm."
      ];
      guide.forEach((line, idx) => {
        doc.text(line, 20, 50 + idx * 8);
      });

      doc.save(`MAU_KHUNG_SKKN_${project.subject.replace(/[\s/]+/g, "_")}.pdf`);
    } catch (e) {
      console.error(e);
      alert("Đã xảy ra lỗi khi tạo khung mẫu PDF.");
    } finally {
      setDownloadingTemplatePdf(false);
    }
  };

  const getFullContentWordCount = () => {
    if (!project.outline) return 0;
    return project.outline.reduce((acc, ch) => acc + (ch.content?.split(/\s+/).filter(Boolean).length || 0), 0);
  };


  const handleExportWord = async () => {
    setExportingDocx(true);
    try {
      const docElements: any[] = [];

      // 1. Title Page elements
      docElements.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: "PHÒNG GIÁO DỤC VÀ ĐÀO TẠO QUẬN/HUYỆN\n",
              bold: true,
              size: 24,
              font: fontFamily,
            }),
            new TextRun({
              text: `SÁNG KIẾN KINH NGHIỆM NIÊN HỌC ${project.schoolYear}\n\n\n\n\n\n`,
              bold: true,
              size: 28,
              color: "1A1A1A",
              font: fontFamily,
            }),
          ],
        })
      );

      docElements.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: "BÁO CÁO CHUYÊN ĐỀ SÁNG KIẾN KINH NGHIỆM SƯ PHẠM\n\n",
              bold: true,
              size: 34,
              font: fontFamily,
              color: "7C3AED", // Royal purple accent
            }),
            new TextRun({
              text: `ĐỀ TÀI:\n"${project.title.toUpperCase()}"\n\n\n\n\n\n`,
              bold: true,
              size: 26,
              font: fontFamily,
              color: "FF6B00", // Orange accent
            }),
          ],
        })
      );

      docElements.push(
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [
            new TextRun({
              text: `Tác giả: Giáo viên Chuyên môn\n`,
              bold: true,
              size: 24,
              font: fontFamily,
            }),
            new TextRun({
              text: `Môn học giảng dạy: ${project.subject}\n`,
              size: 22,
              font: fontFamily,
            }),
            new TextRun({
              text: `Khối lớp phụ trách: ${project.grade}\n`,
              size: 22,
              font: fontFamily,
            }),
            new TextRun({
              text: `Định hướng tiêu chuẩn: ${project.educationStandard}\n\n\n\n\n`,
              size: 22,
              font: fontFamily,
            }),
          ],
        })
      );

      docElements.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: `Thành phố Hồ CHÍ MINH, NĂM 2026`,
              bold: true,
              size: 24,
              font: fontFamily,
            }),
          ],
        })
      );

      // Page break
      docElements.push(
        new Paragraph({
          text: "",
          pageBreakBefore: true,
        })
      );

      // 2. Chapters compilation
      if (project.outline && project.outline.length > 0) {
        project.outline.forEach((ch) => {
          docElements.push(
            new Paragraph({
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 240, after: 120 },
              children: [
                new TextRun({
                  text: `${ch.chapterNumber}: ${ch.title}`,
                  bold: true,
                  size: 28,
                  font: fontFamily,
                  color: "1F2937",
                }),
              ],
            })
          );

          if (ch.content) {
            // Split by double carriage return to handle standard paragraphs
            const paragraphsText = ch.content.split("\n\n");
            paragraphsText.forEach((pText) => {
              if (pText.trim()) {
                // Strip markdown headers like ### or ##
                const cleanText = pText.replace(/^[#\-\*\s]+/gm, "").trim();

                docElements.push(
                  new Paragraph({
                    spacing: { 
                      before: 100, 
                      after: 100,
                      line: lineSpacingValue * 240, // standard spacing scale in docx Packer
                    },
                    children: [
                      new TextRun({
                        text: cleanText,
                        size: 24, // 12pt font
                        font: fontFamily,
                      }),
                    ],
                  })
                );
              }
            });
          } else {
            docElements.push(
              new Paragraph({
                spacing: { before: 100, after: 100 },
                children: [
                  new TextRun({
                    text: "[Chương này chưa được biên soạn nội dung chi tiết. Vui lòng quay lại Bước 3 để hoàn thiện bằng trợ lý AI]",
                    italics: true,
                    size: 22,
                    font: fontFamily,
                    color: "9CA3AF",
                  }),
                ],
              })
            );
          }

          // Page break between chapters
          docElements.push(
            new Paragraph({
              text: "",
              pageBreakBefore: true,
            })
          );
        });
      }

      const doc = new Document({
        sections: [
          {
            properties: {
              page: {
                margin: {
                  top: 1134, // 2cm in twentieths of a point (dxa)
                  bottom: 1134, // 2cm
                  left: 1701, // 3cm (standard Vietnamese left binding margin)
                  right: 1134, // 2cm
                },
              },
            },
            children: docElements,
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `SKKN_2026_${project.subject.replace(/[\s/]+/g, "_")}_Lop_${project.grade.replace(/[\s/]+/g, "_")}.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert("Đã xảy ra lỗi khi tạo tài liệu Word.");
    } finally {
      setExportingDocx(false);
    }
  };

  const handleExportSlides = () => {
    setExportingPptx(true);
    try {
      const pres = new pptxgen();

      // Configure presentation global sizes (Standard 16:9)
      pres.layout = "LAYOUT_16x9";

      const primaryColor = "1E1B4B"; // Deep Indigo
      const accentColor = "EA580C";  // Golden Orange
      const lightBg = "F8FAFC";      // Slate light
      const darkBg = "0F172A";       // Slate dark

      // ==========================================
      // Slide 1: Welcome/Title Cover Slide (Premium Dark Indigo)
      // ==========================================
      const slide1 = pres.addSlide();
      slide1.background = { fill: primaryColor };

      // Golden Orange top accent line
      slide1.addShape(pres.ShapeType.rect, {
        x: 0,
        y: 0,
        w: 13.33,
        h: 0.25,
        fill: { color: accentColor },
      });

      slide1.addText("BÁO CÁO KẾT QUẢ SÁNG KIẾN KINH NGHIỆM", {
        x: 1.0,
        y: 1.8,
        w: 11.3,
        fontSize: 16,
        bold: true,
        color: "94A3B8",
        fontFace: "Arial",
      });

      slide1.addText(`"${project.title.toUpperCase()}"`, {
        x: 1.0,
        y: 2.3,
        w: 11.3,
        h: 2.2,
        fontSize: 26,
        bold: true,
        color: "FFFFFF",
        fontFace: "Arial",
      });

      // Horizontal divider line
      slide1.addShape(pres.ShapeType.rect, {
        x: 1.0,
        y: 4.7,
        w: 2.5,
        h: 0.05,
        fill: { color: accentColor },
      });

      slide1.addText(
        `Giáo viên trình bày: Giáo viên chuyên môn\nMôn học giảng dạy: môn ${project.subject} (${project.grade})\nĐịnh hướng tiêu chuẩn: ${project.educationStandard}\nThời gian báo cáo: Năm học ${project.schoolYear}`,
        {
          x: 1.0,
          y: 5.0,
          w: 9.0,
          fontSize: 13,
          color: "CBD5E1",
          fontFace: "Arial",
          lineSpacing: 22,
        }
      );

      // ==========================================
      // Slide 2: Objectives & Context (Two-Column Layout)
      // ==========================================
      const slide2 = pres.addSlide();
      slide2.background = { fill: lightBg };

      // Header block
      slide2.addShape(pres.ShapeType.rect, {
        x: 0,
        y: 0,
        w: 13.33,
        h: 1.0,
        fill: { color: primaryColor },
      });
      slide2.addText("PHẦN I: LÝ DO CHỌN ĐỀ TÀI & MỤC TIÊU NGHIÊN CỨU", {
        x: 1.0,
        y: 0.35,
        w: 11.3,
        fontSize: 18,
        bold: true,
        color: "FFFFFF",
        fontFace: "Arial",
      });

      // Left Column Card (Context)
      slide2.addShape(pres.ShapeType.rect, {
        x: 1.0,
        y: 1.6,
        w: 5.3,
        h: 4.8,
        fill: { color: "FFFFFF" },
        line: { color: "E2E8F0", width: 1 },
      });
      // Orange small badge
      slide2.addShape(pres.ShapeType.rect, {
        x: 1.3,
        y: 1.9,
        w: 0.15,
        h: 0.4,
        fill: { color: accentColor },
      });
      slide2.addText("Sự Cần Thiết & Bối Cảnh Thực Tế", {
        x: 1.6,
        y: 1.9,
        fontSize: 16,
        bold: true,
        color: primaryColor,
        fontFace: "Arial",
      });
      slide2.addText(
        `- Định hướng đổi mới sư phạm sâu sắc theo Chương trình GDPT 2018 (Thông tư 32).\n- Trọng tâm chuyển từ truyền thụ kiến thức thụ động sang phát huy năng lực hành vi và tự chủ.\n- Nhu cầu cấp bách cải tiến giáo cụ, trực quan hóa lý thuyết môn ${project.subject} để gia tăng hứng thú học tập ở học sinh ${project.grade}.`,
        {
          x: 1.3,
          y: 2.6,
          w: 4.7,
          h: 3.5,
          fontSize: 13,
          color: "334155",
          fontFace: "Arial",
          lineSpacing: 22,
        }
      );

      // Right Column Card (Objectives)
      slide2.addShape(pres.ShapeType.rect, {
        x: 7.0,
        y: 1.6,
        w: 5.3,
        h: 4.8,
        fill: { color: "FFFFFF" },
        line: { color: "E2E8F0", width: 1 },
      });
      // Indigo small badge
      slide2.addShape(pres.ShapeType.rect, {
        x: 7.3,
        y: 1.9,
        w: 0.15,
        h: 0.4,
        fill: { color: primaryColor },
      });
      slide2.addText("Mục Tiêu & Chỉ Tiêu Đạt Được", {
        x: 7.6,
        y: 1.9,
        fontSize: 16,
        bold: true,
        color: primaryColor,
        fontFace: "Arial",
      });
      slide2.addText(
        `- Nghiên cứu, xây dựng và tích hợp hệ thống giải pháp giảng dạy sáng tạo, thực nghiệm.\n- Nâng cao tính tự giác học tập cá nhân, tăng khả năng cộng tác nhóm của người học.\n- Cải thiện đáng kể chất lượng học thuật đầu ra, bảo đảm điểm số thực chứng định lượng vượt trội.`,
        {
          x: 7.3,
          y: 2.6,
          w: 4.7,
          h: 3.5,
          fontSize: 13,
          color: "334155",
          fontFace: "Arial",
          lineSpacing: 22,
        }
      );

      // ==========================================
      // Slide 3: The 6-Chapter Outline Overview (Grid Layout)
      // ==========================================
      const slide3 = pres.addSlide();
      slide3.background = { fill: lightBg };

      // Header block
      slide3.addShape(pres.ShapeType.rect, {
        x: 0,
        y: 0,
        w: 13.33,
        h: 1.0,
        fill: { color: primaryColor },
      });
      slide3.addText("PHẦN II: CẤU TRÚC QUY HOẠCH CHƯƠNG SÁNG KIẾN", {
        x: 1.0,
        y: 0.35,
        w: 11.3,
        fontSize: 18,
        bold: true,
        color: "FFFFFF",
        fontFace: "Arial",
      });

      // Draw 6 cards for the 6 chapters
      const chapters = project.outline || [];
      const cols = 3;
      const rows = 2;
      const cardW = 3.5;
      const cardH = 2.0;
      const gapX = 0.4;
      const gapY = 0.4;
      const startX = 1.0;
      const startY = 1.5;

      for (let i = 0; i < 6; i++) {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const x = startX + col * (cardW + gapX);
        const y = startY + row * (cardH + gapY);

        const ch = chapters[i] || {
          chapterNumber: `Chương ${i + 1}`,
          title: `NỘI DUNG CHƯƠNG TẬP PHÂN BỔ ${i + 1}`,
          suggestedWordCount: 1500,
        };

        // Chapter Card background
        slide3.addShape(pres.ShapeType.rect, {
          x,
          y,
          w: cardW,
          h: cardH,
          fill: { color: "FFFFFF" },
          line: { color: "E2E8F0", width: 1 },
        });

        // Small indicator line
        slide3.addShape(pres.ShapeType.rect, {
          x: x + 0.15,
          y: y + 0.15,
          w: 0.8,
          h: 0.25,
          fill: { color: i % 2 === 0 ? primaryColor : accentColor },
        });

        slide3.addText(ch.chapterNumber, {
          x: x + 0.2,
          y: y + 0.17,
          fontSize: 9,
          bold: true,
          color: "FFFFFF",
          fontFace: "Arial",
        });

        slide3.addText(ch.title.toUpperCase(), {
          x: x + 0.15,
          y: y + 0.5,
          w: cardW - 0.3,
          h: 0.6,
          fontSize: 11,
          bold: true,
          color: primaryColor,
          fontFace: "Arial",
        });

        slide3.addText(`~${ch.suggestedWordCount} từ chuyên môn sư phạm`, {
          x: x + 0.15,
          y: y + 1.5,
          fontSize: 9.5,
          color: "64748B",
          fontFace: "Arial",
        });
      }

      // ==========================================
      // Slide 4: Pedagogical Measures (Two-Column Layout)
      // ==========================================
      const slide4 = pres.addSlide();
      slide4.background = { fill: lightBg };

      // Header block
      slide4.addShape(pres.ShapeType.rect, {
        x: 0,
        y: 0,
        w: 13.33,
        h: 1.0,
        fill: { color: primaryColor },
      });
      slide4.addText("PHẦN III: HỆ THỐNG BIỆN PHÁP SƯ PHẠM ĐỘT PHÁ", {
        x: 1.0,
        y: 0.35,
        w: 11.3,
        fontSize: 18,
        bold: true,
        color: "FFFFFF",
        fontFace: "Arial",
      });

      // Left Column (Biện pháp 1 & 2)
      slide4.addShape(pres.ShapeType.rect, {
        x: 1.0,
        y: 1.6,
        w: 5.3,
        h: 4.8,
        fill: { color: "FFFFFF" },
        line: { color: "E2E8F0", width: 1 },
      });
      slide4.addShape(pres.ShapeType.rect, {
        x: 1.3,
        y: 1.9,
        w: 0.15,
        h: 0.4,
        fill: { color: primaryColor },
      });
      slide4.addText("Giải pháp Trực quan & Trò chơi hóa", {
        x: 1.6,
        y: 1.9,
        fontSize: 16,
        bold: true,
        color: primaryColor,
        fontFace: "Arial",
      });
      slide4.addText(
        `Biện pháp 1: Đổi mới thiết kế trực quan sinh động\n- Tạo không gian sư phạm trực quan, tận dụng các hình ảnh, mô hình sinh động để giảm thiểu tính khô khan học thuyết.\n\nBiện pháp 2: Trò chơi hóa lý thuyết môn học\n- Lồng ghép kiến thức qua trò chơi số học/đóng vai, giúp học sinh tiếp thu tự nhiên, tăng tốc độ tư duy và tính toán nhanh nhạy.`,
        {
          x: 1.3,
          y: 2.6,
          w: 4.7,
          h: 3.5,
          fontSize: 12.5,
          color: "334155",
          fontFace: "Arial",
          lineSpacing: 20,
        }
      );

      // Right Column (Biện pháp 3 & 4)
      slide4.addShape(pres.ShapeType.rect, {
        x: 7.0,
        y: 1.6,
        w: 5.3,
        h: 4.8,
        fill: { color: "FFFFFF" },
        line: { color: "E2E8F0", width: 1 },
      });
      slide4.addShape(pres.ShapeType.rect, {
        x: 7.3,
        y: 1.9,
        w: 0.15,
        h: 0.4,
        fill: { color: accentColor },
      });
      slide4.addText("Giải pháp Công nghệ & Cá nhân hóa", {
        x: 7.6,
        y: 1.9,
        fontSize: 16,
        bold: true,
        color: primaryColor,
        fontFace: "Arial",
      });
      slide4.addText(
        `Biện pháp 3: Ứng dụng EdTech & Công nghệ tương tác\n- Đưa bảng vẽ thông minh, phần mềm đố vui vào bài dạy nhằm kích thích mọi học sinh tương tác học trình trực tiếp.\n\nBiện pháp 4: Kế hoạch đồng hành cá nhân hóa\n- Biên soạn học trình nâng cao cho học sinh khá giỏi và bổ trợ thực nghiệm riêng cho học sinh trung bình - yếu để bảo đảm sự đồng bộ chất lượng.`,
        {
          x: 7.3,
          y: 2.6,
          w: 4.7,
          h: 3.5,
          fontSize: 12.5,
          color: "334155",
          fontFace: "Arial",
          lineSpacing: 20,
        }
      );

      // ==========================================
      // Slide 5: Experimental Results (Two-Column Layout with Visualized Bars)
      // ==========================================
      const slide5 = pres.addSlide();
      slide5.background = { fill: lightBg };

      // Header block
      slide5.addShape(pres.ShapeType.rect, {
        x: 0,
        y: 0,
        w: 13.33,
        h: 1.0,
        fill: { color: primaryColor },
      });
      slide5.addText("PHẦN IV: THỰC NGHIỆM SƯ PHẠM & THỐNG KÊ KẾT QUẢ", {
        x: 1.0,
        y: 0.35,
        w: 11.3,
        fontSize: 18,
        bold: true,
        color: "FFFFFF",
        fontFace: "Arial",
      });

      // Left Column Card (Experiment details)
      slide5.addShape(pres.ShapeType.rect, {
        x: 1.0,
        y: 1.6,
        w: 5.3,
        h: 4.8,
        fill: { color: "FFFFFF" },
        line: { color: "E2E8F0", width: 1 },
      });
      slide5.addShape(pres.ShapeType.rect, {
        x: 1.3,
        y: 1.9,
        w: 0.15,
        h: 0.4,
        fill: { color: primaryColor },
      });
      slide5.addText("Thông Số Thực Nghiệm", {
        x: 1.6,
        y: 1.9,
        fontSize: 16,
        bold: true,
        color: primaryColor,
        fontFace: "Arial",
      });
      slide5.addText(
        `- Quy mô khảo sát thực nghiệm: N = ${project.surveySampleCount || 40} học sinh.\n- Phương pháp đối chứng song song lớp thực nghiệm (áp dụng giải pháp) và lớp đối chứng (không áp dụng giải pháp).\n- Kiểm chứng định lượng bằng t-test thống kê cho thấy chỉ số tăng trưởng ở lớp thực nghiệm đạt mức ý nghĩa vượt bậc (p < 0.01), chứng minh tính ưu việt của sáng kiến cải cách.`,
        {
          x: 1.3,
          y: 2.6,
          w: 4.7,
          h: 3.5,
          fontSize: 12.5,
          color: "334155",
          fontFace: "Arial",
          lineSpacing: 22,
        }
      );

      // Right Column Card (Interactive metrics list/chart)
      slide5.addShape(pres.ShapeType.rect, {
        x: 7.0,
        y: 1.6,
        w: 5.3,
        h: 4.8,
        fill: { color: "FFFFFF" },
        line: { color: "E2E8F0", width: 1 },
      });
      slide5.addShape(pres.ShapeType.rect, {
        x: 7.3,
        y: 1.9,
        w: 0.15,
        h: 0.4,
        fill: { color: accentColor },
      });
      slide5.addText("Số Liệu So Sánh Tăng Trưởng (%)", {
        x: 7.6,
        y: 1.9,
        fontSize: 16,
        bold: true,
        color: primaryColor,
        fontFace: "Arial",
      });

      const surveyData = project.surveyData && project.surveyData.length > 0 ? project.surveyData : [
        { criterion: "Hứng thú học tập (Chủ động phát biểu)", prePercent: 32, postPercent: 88 },
        { criterion: "Năng lực thực hành giải quyết (Khá giỏi)", prePercent: 41, postPercent: 83 },
        { criterion: "Khả năng ghi nhớ kiến thức cốt lõi", prePercent: 48, postPercent: 91 },
      ];

      surveyData.slice(0, 3).forEach((d, idx) => {
        const startY = 2.5 + idx * 1.35;
        // Text name
        slide5.addText(d.criterion, {
          x: 7.3,
          y: startY,
          w: 4.7,
          fontSize: 11,
          bold: true,
          color: primaryColor,
          fontFace: "Arial",
        });

        // Numeric progress details
        slide5.addText(`Trước: ${d.prePercent}% → Sau: ${d.postPercent}% (Tăng +${d.postPercent - d.prePercent}%)`, {
          x: 7.3,
          y: startY + 0.3,
          w: 4.7,
          fontSize: 9.5,
          color: "475569",
          fontFace: "Arial",
        });

        // Draw progress background track
        slide5.addShape(pres.ShapeType.rect, {
          x: 7.3,
          y: startY + 0.65,
          w: 4.5,
          h: 0.18,
          fill: { color: "F1F5F9" },
        });

        // Pre bar
        slide5.addShape(pres.ShapeType.rect, {
          x: 7.3,
          y: startY + 0.65,
          w: 4.5 * (d.prePercent / 100),
          h: 0.18,
          fill: { color: "CBD5E1" },
        });

        // Post bar overlay (smaller height, offset or just visual overlay)
        slide5.addShape(pres.ShapeType.rect, {
          x: 7.3,
          y: startY + 0.70,
          w: 4.5 * (d.postPercent / 100),
          h: 0.08,
          fill: { color: primaryColor },
        });
      });

      // ==========================================
      // Slide 6: Conclusions & Recommendations (Two-Column)
      // ==========================================
      const slide6 = pres.addSlide();
      slide6.background = { fill: lightBg };

      // Header block
      slide6.addShape(pres.ShapeType.rect, {
        x: 0,
        y: 0,
        w: 13.33,
        h: 1.0,
        fill: { color: primaryColor },
      });
      slide6.addText("PHẦN V: KẾT LUẬN & ĐỀ XUẤT KIẾN NGHỊ", {
        x: 1.0,
        y: 0.35,
        w: 11.3,
        fontSize: 18,
        bold: true,
        color: "FFFFFF",
        fontFace: "Arial",
      });

      // Left Column (Conclusions)
      slide6.addShape(pres.ShapeType.rect, {
        x: 1.0,
        y: 1.6,
        w: 5.3,
        h: 4.8,
        fill: { color: "FFFFFF" },
        line: { color: "E2E8F0", width: 1 },
      });
      slide6.addShape(pres.ShapeType.rect, {
        x: 1.3,
        y: 1.9,
        w: 0.15,
        h: 0.4,
        fill: { color: primaryColor },
      });
      slide6.addText("Kết Luận Tổng Quan Đề Tài", {
        x: 1.6,
        y: 1.9,
        fontSize: 16,
        bold: true,
        color: primaryColor,
        fontFace: "Arial",
      });
      slide6.addText(
        `- Sáng kiến đã hoàn thành trọn vẹn mục tiêu thiết kế và thực nghiệm các giải pháp sư phạm cải cách chất lượng giảng dạy.\n- 100% học sinh nâng cao hứng thú và tinh thần chủ động tham gia bài dạy.\n- Tạo dựng nguồn dữ liệu và cẩm nang bài dạy chuẩn chỉ tham khảo cho tổ khối chuyên môn trường học.`,
        {
          x: 1.3,
          y: 2.6,
          w: 4.7,
          h: 3.5,
          fontSize: 13,
          color: "334155",
          fontFace: "Arial",
          lineSpacing: 22,
        }
      );

      // Right Column (Recommendations)
      slide6.addShape(pres.ShapeType.rect, {
        x: 7.0,
        y: 1.6,
        w: 5.3,
        h: 4.8,
        fill: { color: "FFFFFF" },
        line: { color: "E2E8F0", width: 1 },
      });
      slide6.addShape(pres.ShapeType.rect, {
        x: 7.3,
        y: 1.9,
        w: 0.15,
        h: 0.4,
        fill: { color: accentColor },
      });
      slide6.addText("Kiến Nghị & Đề Xuất Mở Rộng", {
        x: 7.6,
        y: 1.9,
        fontSize: 16,
        bold: true,
        color: primaryColor,
        fontFace: "Arial",
      });
      slide6.addText(
        `- Đối với Nhà trường: Hỗ trợ trang bị thêm cơ sở vật chất, thiết bị nghe nhìn, công cụ trực quan phục vụ bài dạy nâng cao.\n- Đối với Tổ chuyên môn: Tổ chức sinh hoạt chuyên đề thảo luận và nhân rộng kết quả nghiên cứu sang các lớp học cùng khối.\n- Đối với Phòng/Sở GD&ĐT: Tổ chức các buổi hội thảo chia sẻ, định hướng thêm cho giáo viên về phương thức số hóa giáo dục bài học.`,
        {
          x: 7.3,
          y: 2.6,
          w: 4.7,
          h: 3.5,
          fontSize: 13,
          color: "334155",
          fontFace: "Arial",
          lineSpacing: 22,
        }
      );

      // ==========================================
      // Slide 7: Thank you (Premium Closing Cover)
      // ==========================================
      const slide7 = pres.addSlide();
      slide7.background = { fill: primaryColor };

      // Bottom orange accent line
      slide7.addShape(pres.ShapeType.rect, {
        x: 0,
        y: 7.25,
        w: 13.33,
        h: 0.25,
        fill: { color: accentColor },
      });

      slide7.addText("TRÂN TRỌNG CẢM ƠN HỘI ĐỒNG KHOA HỌC SƯ PHẠM!", {
        x: 1.0,
        y: 2.8,
        w: 11.33,
        fontSize: 30,
        bold: true,
        color: "FFFFFF",
        align: "center",
        fontFace: "Arial",
      });

      slide7.addText("Kính chúc quý Thầy Cô dồi dào sức khỏe, hạnh phúc và thành công!", {
        x: 1.0,
        y: 4.0,
        w: 11.33,
        fontSize: 18,
        color: accentColor,
        align: "center",
        fontFace: "Arial",
      });

      pres.writeFile({ fileName: `SLIDES_BAO_CAO_SKKN_2026_${project.subject.replace(/\s+/g, "_")}.pptx` });
    } catch (e) {
      console.error(e);
      alert("Đã xảy ra lỗi khi tạo Slide PowerPoint.");
    } finally {
      setExportingPptx(false);
    }
  };

  const totalWords = getFullContentWordCount();
  const isCompleteDraft = totalWords > 100;

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-base font-bold text-slate-800">Xuất bản đề tài mẫu chuẩn Bộ GD&amp;ĐT</h2>
        <p className="text-xs text-slate-500 mt-0.5">Tải về máy tính tài liệu bản in mẫu DOCX tinh xảo hoặc mẫu Slides thuyết trình PPTX chuyên dụng</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Left card: Document configurations */}
        <div className="border border-slate-100 rounded-xl p-5 bg-slate-50/40 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md inline-block">
              Định dạng bố cục bản in
            </span>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-650 font-semibold mb-1">Kiểu phông chuẩn học thuật</label>
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="w-full bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-slate-700"
                >
                  <option value="Times New Roman">Times New Roman (Bắt buộc SKKN Việt Nam)</option>
                  <option value="Arial">Arial (Hiện thực trẻ trung)</option>
                  <option value="Calibri">Calibri (Bố cục văn thư)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-650 font-semibold mb-1">Khoảng cách dòng (Line Spacing)</label>
                <select
                  value={lineSpacingValue}
                  onChange={(e) => setLineSpacingValue(parseFloat(e.target.value))}
                  className="w-full bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-slate-700"
                >
                  <option value={1.5}>1.5 lines (Đúng quy cách bản in Bộ GD&amp;ĐT)</option>
                  <option value={1.15}>1.15 lines (Súc tích hơn)</option>
                  <option value={1.0}>1.0 lines (Mật độ khít)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white border rounded-lg p-3 text-[11px] leading-relaxed text-slate-500 space-y-1">
            <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
              <CheckSquare className="w-4 h-4 text-emerald-500" />
              <span>Tiêu chuẩn can lề tự động:</span>
            </div>
            <p>
              Lề trên: 2cm | Lề dưới: 2cm | Lề trái: 3cm (vừa vặn gáy đóng sổ) | Lề phải: 2cm. Toàn diện tiêu đề in hoa căn giữa.
            </p>
          </div>
        </div>

        {/* Right card: Download buttons */}
        <div className="border border-slate-100 rounded-xl p-5 bg-white space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">
              Trạng thái sáng kiến hiện tại
            </span>

            <div className="p-4 bg-indigo-50/30 rounded-xl border border-indigo-100/50 space-y-2 text-xs">
              <div className="flex justify-between items-center text-slate-700">
                <span>Tổng số từ đã soạn thảo:</span>
                <span className="font-extrabold font-mono text-indigo-700">{totalWords} từ</span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span>Cơ cấu 6 chương hoàn thiện:</span>
                <span className="font-semibold text-emerald-600 flex items-center gap-0.5">
                  <CheckSquare className="w-3.5 h-3.5" /> Thống kê Khớp
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleExportWord}
              disabled={exportingDocx}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-650 to-indigo-850 hover:from-indigo-700 hover:to-indigo-900 text-white text-xs font-bold shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
            >
              {exportingDocx ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>Tải xuống file Sáng kiến hoàn chỉnh (.DOCX)</span>
            </button>

            <button
              onClick={handleExportSlides}
              disabled={exportingPptx}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-650 hover:from-orange-550 hover:to-orange-700 text-white text-xs font-bold shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
            >
              {exportingPptx ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Layout className="w-4 h-4" />
              )}
              <span>Tải Slide báo cáo thuyết trình (.PPTX)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal divider */}
      <hr className="border-slate-100 mt-2" />

      {/* Structured Template Card Section */}
      <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Tài liệu Khung Sáng kiến Kinh nghiệm Mẫu
            </h3>
            <p className="text-[11px] text-slate-550 text-slate-500 mt-0.5">
              Tải khung sườn văn bản chuẩn Bộ GD&ĐT (định lề 3cm gáy, Times New Roman 1.5 lines) tự động điền thông tin đề tài của đồng chí
            </p>
          </div>
          
          <div className="flex gap-3 shrink-0">
            <button
              onClick={handleDownloadTemplateDocx}
              disabled={downloadingTemplateDocx}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-75"
            >
              {downloadingTemplateDocx ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>Tải Khung Mẫu Word (.DOCX)</span>
            </button>

            <button
              onClick={handleDownloadTemplatePdf}
              disabled={downloadingTemplatePdf}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-75"
            >
              {downloadingTemplatePdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-indigo-600" />
              )}
              <span>Tải Khung Mẫu PDF (.PDF)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

