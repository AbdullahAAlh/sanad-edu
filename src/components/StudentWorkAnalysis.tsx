import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import {
  ArrowRight,
  Upload,
  FileText,
  File as FileIcon,
  Image,
  AlertCircle,
  Sparkles,
  X,
  CheckCircle2,
  Loader2,
  Brain,
  Check,
  TrendingUp,
  Lightbulb,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Layers,
  Target,
  BookOpen,
  Smile,
  HelpCircle,
  Award,
  Filter,
  Users,
  PieChart,
  FileSpreadsheet,
  Search,
  Table,
  RefreshCw,
} from 'lucide-react';

export type LearningNeedCategory =
  | 'conceptual_gap'
  | 'prerequisite_gap'
  | 'visual_support'
  | 'multi_step_difficulty'
  | 'advanced_challenge'
  | 'other';

export interface AnalysisResult {
  fileName: string;
  performanceSummary: string;
  strength: string;
  learningGap: string;
  learningNeedCategory?: LearningNeedCategory;
  recommendedIntervention: string;
  suggestedSupportType: string;
}

export type ActivityTypeOption = 'مطابقة' | 'Puzzle' | 'ترتيب' | 'نشاط بصري';

export interface AdaptiveActivity {
  title: string;
  type: string;
  educationalGoal: string;
  teacherInstructions: string;
  studentInstructions: string;
  items: string[];
  suggestedSupportTool: string;
  level: 'سهل' | 'متوسط' | 'معزز';
}

export interface ParsedStudentRow {
  studentId: string;
  studentName: string;
  subject: string;
  score: string;
  studentAnswer: string;
  correctAnswer: string;
  teacherNote: string;
}

export interface EducationalGroupInsight {
  id: string;
  groupName: string;
  reason: string;
  studentFiles: string[];
  count: number;
  percentage: number;
  recommendedIntervention: string;
  badgeStyle: string;
  borderStyle: string;
}

export interface ParseSpreadsheetResult {
  success: boolean;
  rows: ParsedStudentRow[];
  detectedHeaders: string[];
  totalRawRows: number;
  errorMsg?: string;
}

async function parseSpreadsheetFile(file: File): Promise<ParseSpreadsheetResult> {
  try {
    const buffer = await file.arrayBuffer();
    // Explicitly pass codepage 65001 (UTF-8) so XLSX parses CSV array buffers as UTF-8
    const workbook = XLSX.read(buffer, { type: 'array', codepage: 65001 });
    if (!workbook || !workbook.SheetNames || workbook.SheetNames.length === 0) {
      return {
        success: false,
        rows: [],
        detectedHeaders: [],
        totalRawRows: 0,
        errorMsg: 'لم يتم العثور على أي ورقة عمل داخل الملف المرفق.',
      };
    }

    // Requirement 1: Read the FIRST worksheet
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    if (!worksheet) {
      return {
        success: false,
        rows: [],
        detectedHeaders: [],
        totalRawRows: 0,
        errorMsg: 'ورقة العمل الأولى فارغة.',
      };
    }

    const raw2D = XLSX.utils.sheet_to_json(worksheet, { header: 1, raw: false, defval: '' }) as any[][];
    if (!raw2D || raw2D.length === 0) {
      return {
        success: false,
        rows: [],
        detectedHeaders: [],
        totalRawRows: 0,
        errorMsg: 'جدول البيانات فارغ أو لا يحتوي على صفوف.',
      };
    }

    // Detect if this sheet is a SINGLE-STUDENT WORKSHEET vs CLASS TABLE
    let questionHeaderRowIdx = -1;
    let isSingleStudentWorksheet = false;

    const questionKeywords = [
      'رقم السؤال',
      'رقمالسؤال',
      'رقم_السؤال',
      'المهارة',
      'مهارة',
      'السؤال',
      'إجابة الطالب',
      'إجابةطالب',
      'إجابة_الطالب',
      'الإجابة الصحيحة',
      'الإجابةالصحيحة',
      'ملاحظة المعلم',
      'ملاحظةمعلم',
    ];

    for (let r = 0; r < Math.min(raw2D.length, 12); r++) {
      const row = raw2D[r];
      if (!Array.isArray(row)) continue;
      const rowTextJoined = row.map((c) => String(c || '').trim()).join(' ');
      const rowNormalized = rowTextJoined.replace(/[\s_]/g, '');

      const matchCount = questionKeywords.filter((kw) =>
        rowNormalized.includes(kw.replace(/[\s_]/g, ''))
      ).length;
      const hasNameHeader =
        rowNormalized.includes('اسمالطالب') ||
        rowNormalized.includes('studentname') ||
        rowNormalized.includes('studentid');

      if (
        (rowNormalized.includes('رقمالسؤال') ||
          rowNormalized.includes('المهارة') ||
          rowNormalized.includes('السؤال')) &&
        !hasNameHeader
      ) {
        if (matchCount >= 2) {
          isSingleStudentWorksheet = true;
          questionHeaderRowIdx = r;
          break;
        }
      }
    }

    // PATH 1: SINGLE-STUDENT WORKSHEET PARSING
    if (isSingleStudentWorksheet && questionHeaderRowIdx !== -1) {
      let studentName = '';
      let subject = '';

      // Extract Student Name & Subject from metadata or top header rows
      for (let r = 0; r < Math.min(raw2D.length, 10); r++) {
        const row = raw2D[r];
        if (!Array.isArray(row)) continue;
        const fullRowText = row
          .map((c) => String(c || '').trim())
          .filter(Boolean)
          .join(' | ');

        if (!studentName) {
          const nameMatch = fullRowText.match(
            /(?:اسم\s*الطالب(?:\/ة)?|الطالب(?:\/ة)?)\s*[:：\-]\s*([^|;\n\r]+)/i
          );
          if (nameMatch && nameMatch[1]) {
            studentName = nameMatch[1].trim();
          } else {
            const titleMatch = fullRowText.match(/(?:ورقة\s*عمل[^\-–—]*[\-–—]\s*)([^\n\r|;]+)/i);
            if (titleMatch && titleMatch[1]) {
              studentName = titleMatch[1].trim();
            }
          }
        }

        if (!subject) {
          const subjectMatch = fullRowText.match(/(?:المادة|مادة)\s*[:：\-]\s*([^|;\n\r]+)/i);
          if (subjectMatch && subjectMatch[1]) {
            subject = subjectMatch[1].trim();
          }
        }
      }

      if (!studentName) {
        studentName = 'طالب تجريبي';
      }
      if (!subject) {
        subject = 'مهارات أساسية';
      }

      const qHeaderRow = raw2D[questionHeaderRowIdx] || [];
      const qNormalized = qHeaderRow.map((c) =>
        String(c || '')
          .trim()
          .toLowerCase()
          .replace(/[\s_]/g, '')
      );

      const getQCol = (kws: string[]) => {
        return qNormalized.findIndex((h) =>
          kws.some((kw) => h.includes(kw.toLowerCase().replace(/[\s_]/g, '')))
        );
      };

      const qNumIdx = getQCol(['رقم', 'عدد', 'سؤال', 'q']);
      const skillIdx = getQCol(['مهارة', 'المهارة', 'skill']);
      const qTextIdx = getQCol(['السؤال', 'سؤال', 'نص', 'question']);
      const ansIdx = getQCol(['إجابةالطالب', 'إجابة', 'جواب', 'answer']);
      const corrIdx = getQCol(['الإجابةالصحيحة', 'الحلالصحيح', 'الصحيحة', 'correct']);
      const noteIdx = getQCol(['ملاحظة', 'ملاحظات', 'note']);

      const questionLines: string[] = [];
      const correctLines: string[] = [];
      const noteLines: string[] = [];
      let overallTeacherNote = '';

      for (let r = questionHeaderRowIdx + 1; r < raw2D.length; r++) {
        const row = raw2D[r];
        if (!Array.isArray(row)) continue;

        const isNonEmpty = row.some((c) => c !== null && c !== undefined && String(c).trim() !== '');
        if (!isNonEmpty) continue;

        const rowText = row
          .map((c) => String(c || '').trim())
          .filter(Boolean)
          .join(' ');

        if (
          rowText.includes('ملاحظة المعلم التجريبية') ||
          (rowText.includes('ملاحظة المعلم') && (qNumIdx === -1 || !row[qNumIdx]))
        ) {
          overallTeacherNote = rowText;
          continue;
        }

        const qNum =
          qNumIdx !== -1 && row[qNumIdx] ? String(row[qNumIdx]).trim() : `${r - questionHeaderRowIdx}`;
        const skill = skillIdx !== -1 && row[skillIdx] ? String(row[skillIdx]).trim() : '';
        const qText = qTextIdx !== -1 && row[qTextIdx] ? String(row[qTextIdx]).trim() : '';
        const sAns = ansIdx !== -1 && row[ansIdx] ? String(row[ansIdx]).trim() : '';
        const cAns = corrIdx !== -1 && row[corrIdx] ? String(row[corrIdx]).trim() : '';
        const qNote = noteIdx !== -1 && row[noteIdx] ? String(row[noteIdx]).trim() : '';

        const skillLabel = skill ? ` (المهارة: ${skill})` : '';
        const qLabel = qText ? ` - ${qText}` : '';

        questionLines.push(`سؤال ${qNum}${skillLabel}${qLabel}: إجابة الطالب: ${sAns || 'غير مذكورة'}`);
        if (cAns) {
          correctLines.push(`سؤال ${qNum}: الإجابة الصحيحة: ${cAns}`);
        }
        if (qNote) {
          noteLines.push(`سؤال ${qNum}: ${qNote}`);
        }
      }

      const fullTeacherNote = [
        ...noteLines,
        overallTeacherNote ? `ملاحظة عامة: ${overallTeacherNote}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const singleStudent: ParsedStudentRow = {
        studentId: '1',
        studentName,
        subject,
        score: `${questionLines.length} أسئلة/مهام`,
        studentAnswer: questionLines.join('\n'),
        correctAnswer: correctLines.join('\n'),
        teacherNote: fullTeacherNote || 'ورقة عمل فردية للطالب',
      };

      return {
        success: true,
        rows: [singleStudent],
        detectedHeaders: qHeaderRow.map((c) => String(c || '').trim()),
        totalRawRows: raw2D.length,
      };
    }

    // PATH 2: CLASS TABLE PARSING (Default for rosters / multi-student tables)
    const firstRow = raw2D[0] || [];
    const detectedHeaders = firstRow.map((cell: any) => String(cell || '').trim());
    const normalizedHeaders = detectedHeaders.map((h) => h.toLowerCase().replace(/[\s_]/g, ''));

    const getColIndex = (keywords: string[]) => {
      return normalizedHeaders.findIndex((h) =>
        keywords.some((kw) => h.includes(kw.toLowerCase().replace(/[\s_]/g, '')))
      );
    };

    const idIdx = getColIndex(['studentid', 'student_id', 'id', 'رقم', 'معرف', 'كود']);
    const nameIdx = getColIndex(['studentname', 'student_name', 'name', 'اسم', 'الطالب']);
    const subjectIdx = getColIndex(['subject', 'المادة', 'مادة', 'الموضوع']);
    const scoreIdx = getColIndex(['score', 'grade', 'mark', 'الدرجة', 'النتيجة', 'العلامة']);
    const ansIdx = getColIndex(['studentanswer', 'student_answer', 'إجابةالطالب', 'إجابة', 'جواب']);
    const correctIdx = getColIndex(['correctanswer', 'correct_answer', 'الإجابةالصحيحة', 'الحلالصحيح', 'نموذجية']);
    const noteIdx = getColIndex(['teachernote', 'teacher_note', 'note', 'ملاحظة', 'ملاحظات']);

    const parsedRows: ParsedStudentRow[] = [];
    for (let i = 1; i < raw2D.length; i++) {
      const row = raw2D[i];
      if (!row || !Array.isArray(row)) continue;

      const isNonEmpty = row.some((cell) => cell !== null && cell !== undefined && String(cell).trim() !== '');
      if (!isNonEmpty) continue;

      const studentId = idIdx !== -1 && row[idIdx] !== undefined ? String(row[idIdx]).trim() : `${i}`;
      const studentName = nameIdx !== -1 && row[nameIdx] !== undefined ? String(row[nameIdx]).trim() : `طالب ${i}`;
      const subject = subjectIdx !== -1 && row[subjectIdx] !== undefined ? String(row[subjectIdx]).trim() : 'عام';
      const score = scoreIdx !== -1 && row[scoreIdx] !== undefined ? String(row[scoreIdx]).trim() : 'غير محددة';
      const studentAnswer = ansIdx !== -1 && row[ansIdx] !== undefined ? String(row[ansIdx]).trim() : '';
      const correctAnswer = correctIdx !== -1 && row[correctIdx] !== undefined ? String(row[correctIdx]).trim() : '';
      const teacherNote = noteIdx !== -1 && row[noteIdx] !== undefined ? String(row[noteIdx]).trim() : '';

      parsedRows.push({
        studentId,
        studentName,
        subject,
        score,
        studentAnswer,
        correctAnswer,
        teacherNote,
      });
    }

    if (parsedRows.length === 0) {
      return {
        success: false,
        rows: [],
        detectedHeaders,
        totalRawRows: raw2D.length,
        errorMsg: `لم يتم العثور على صفوف طلاب صالحة. العناوين المكتشفة: [${detectedHeaders.join(', ')}]، عدد الصفوف الكلي: ${raw2D.length}`,
      };
    }

    return {
      success: true,
      rows: parsedRows,
      detectedHeaders,
      totalRawRows: raw2D.length,
    };
  } catch (err: any) {
    console.error('Error parsing spreadsheet file:', err);
    return {
      success: false,
      rows: [],
      detectedHeaders: [],
      totalRawRows: 0,
      errorMsg: `فشل قراءة الملف: ${err?.message || 'تنسيق الملف غير صالح'}`,
    };
  }
}

function generateSampleClassSpreadsheet(): File {
  const sampleStudents = [
    { id: '101', name: 'أحمد علي الشهري', subject: 'الرياضيات', score: '5/10', ans: '3 + 5 = 7', corr: '3 + 5 = 8', note: 'يحتاج أشكال ملموسة لربط الأعداد بالكميات' },
    { id: '102', name: 'سارة محمد الغامدي', subject: 'القراءة واللغة', score: '9/10', ans: 'قراءة نص قصير بطلاقة', corr: 'قراءة النص', note: 'مستوى متقدم، إتقان سريع وحاجة لتحديات إثرائية' },
    { id: '103', name: 'خالد عمر الدوسري', subject: 'المهارات الحركية', score: '4/10', ans: 'تشتت عند تنفيذ خطوتين متتاليتين', corr: 'تنفيذ التسلسل', note: 'صعوبة في تتبع التعليمات المركبة وحاجة لمؤقت بصري' },
    { id: '104', name: 'نورة عبد الله العتيبي', subject: 'العلوم والتأهيل', score: '6/10', ans: 'مطابقة الأشكال الأساسية', corr: 'مطابقة وتصنيف', note: 'حاجة ماسة إلى دعم بصري ولوحات بطاقات PECS' },
    { id: '105', name: 'فيصل سعد الزهراني', subject: 'الرياضيات', score: '3/10', ans: 'عد الأرقام حتى 5 بشكل مضطرب', corr: 'عد حتى 10', note: 'ضعف في المهارات التأسيسية القبلية وحاجة لمراجعة هادئة' },
    { id: '106', name: 'ريم خالد المطيري', subject: 'القراءة واللغة', score: '8/10', ans: 'نطق الحروف الرئيسية بوضوح', corr: 'نطق وتمييز أصوات الحروف', note: 'استجابة بصرية ممتازة وتمييز جيد للألوان' },
    { id: '107', name: 'عبد الرحمن فهد القحطاني', subject: 'الرياضيات', score: '5/10', ans: 'طرح الأعداد البسيطة 4 - 2 = 1', corr: '4 - 2 = 2', note: 'فجوة مفهومية في الاستبعاد والجمع الملموس' },
    { id: '108', name: 'منى إبراهيم الحارثي', subject: 'التأهيل السلوكي', score: '7/10', ans: 'الالتزام بجدول المهام اليومي', corr: 'جدول مصور', note: 'تحسن في الانتباه عند تجزيء النشاط لخطوات قصيرة' },
    { id: '109', name: 'ياسر وليد الثبيتي', subject: 'الرياضيات', score: '2/10', ans: 'خلط بين رمز الرقم 7 والرقم 8', corr: 'التمييز بين الأرقام المتشابهة', note: 'حاجة ماسة لبطاقات بارزة ملموسة وتدريب بصري' },
    { id: '110', name: 'شهد عادل الماجد', subject: 'القراءة واللغة', score: '10/10', ans: 'قراءة وتحليل الكلمات المركبة', corr: 'قراءة وتحليل', note: 'متميزة جداً، تحتاج لمهام تفكير عليا وألغاز كتابية' },
    { id: '111', name: 'طارق زياد العنيزي', subject: 'المهارات اليومية', score: '5/10', ans: 'ترتيب الأدوات بالخطوة الأولى فقط', corr: 'ترتيب 3 خطوات متتالية', note: 'صعوبة في التسلسل والخطوات المركبة' },
    { id: '112', name: 'لولوة حمد السبيعي', subject: 'العلوم', score: '6/10', ans: 'تصنيف الحيوانات حسب البيئة', corr: 'تصنيف بصل بخط', note: 'استجابة جيدة للبطاقات الملونة' },
    { id: '113', name: 'سعود عبد العزيز الشمري', subject: 'الرياضيات', score: '4/10', ans: 'جمع أعداد من منزلتين', corr: 'جمع بسيط', note: 'فجوة في المتطلبات السابقة للجمع' },
    { id: '114', name: 'فاطمة صالح البقمي', subject: 'القراءة', score: '7/10', ans: 'تهجئة الكلمات من ثلاثة أحرف', corr: 'قراءة مقاطع صامتة', note: 'تحتاج لمساندة بصرية ودعم صوتي' },
    { id: '115', name: 'ماجد حسن المالكي', subject: 'المهارات', score: '8/10', ans: 'حل الألغاز المصورة 4 قطع', corr: 'تجميع اللغز كامل', note: 'تركيز ممتاز عند استخدام الألعاب الملموسة' },
    { id: '116', name: 'جود سلطان عسيري', subject: 'الرياضيات', score: '5/10', ans: 'كتابة الرقم 5 بشكل معكوس', corr: 'اتجاه كتابة الأرقام', note: 'حاجة لبطاقات مسار الأرقام باللمس' },
    { id: '117', name: 'بدر ناصر القاسم', subject: 'اللغة العربية', score: '9/10', ans: 'تكوين جملة اسمية بسيطة', corr: 'تكوين جمل', note: 'مستوى متقدم وقدرات لغوية جيدة' },
    { id: '118', name: 'دانة محمد الرشيدي', subject: 'الرياضيات', score: '3/10', ans: 'العد بالتجاوز عن بعض العناصر', corr: 'عد دقيق 1 إلى 10', note: 'فجوة في الربط الأحادي بين العد والشيء' },
    { id: '119', name: 'نايف يوسف الحربي', subject: 'السلوك والتركيز', score: '6/10', ans: 'الانتباه لمدة 3 دقائق متواصلة', corr: 'انتباه لمدة 10 دقائق', note: 'حاجة لمؤقت بصري وجدول تعزيز' },
    { id: '120', name: 'سارة فهد العبد الله', subject: 'القراءة', score: '4/10', ans: 'الخلط بين صوت الحرف واسمه', corr: 'الربط بين الصوت والشكل', note: 'ضعف في الوعي الفونولوجي الأولي' },
    { id: '121', name: 'حسام توفيق البارقي', subject: 'الرياضيات', score: '7/10', ans: 'مقارنة الكميات أكثر وأقل', corr: 'مقارنة مجموعات', note: 'تفاعل ممتاز مع المكعبات الملونة' },
    { id: '122', name: 'أريج منصور القرني', subject: 'المهارات البصرية', score: '5/10', ans: 'إيجاد الاختلافات بين صورتين', corr: 'تمييز بصري دقيق', note: 'حاجة لتوجيه الانتباه بمؤشر ملون' },
    { id: '123', name: 'وليد سامي الغامدي', subject: 'الرياضيات', score: '10/10', ans: 'حل كافة المسائل الحسابية بدقة', corr: 'حل كامل', note: 'أداء متقدم ورائع جداً' },
    { id: '124', name: 'أسماء علي الزهراني', subject: 'اللغة العربية', score: '6/10', ans: 'وصل الكلمة بالصورة المناسبة', corr: 'ربط مفاهيمي', note: 'دعم بصري بالبطاقات' },
    { id: '125', name: 'تركي مشعل الحازمي', subject: 'الرياضيات', score: '4/10', ans: 'ترتيب الأعداد تصاعدياً', corr: 'ترتيب 1-5', note: 'صعوبة في تتبع التسلسل والترتيب' },
    { id: '126', name: 'هدى راشد الدوسري', subject: 'القراءة', score: '8/10', ans: 'قراءة الجمل القصيرة', corr: 'قراءة بطلاقة', note: 'تجاوب ممتاز ودعم مستمر' },
    { id: '127', name: 'راكان طلال الشهري', subject: 'العلوم', score: '5/10', ans: 'التمييز بين الحواس الخمس', corr: 'مطابقة الحاسة بوظيفتها', note: 'حاجة لمجسمات وأنشطة ملموسة' },
    { id: '128', name: 'أميرة حمزة الفهيد', subject: 'المهارات', score: '3/10', ans: 'تشتت وانقطاع في النشاط', corr: 'إكمال التمرين', note: 'تجزيء العمل إلى خطوات قصيرة جداً' },
    { id: '129', name: 'صالح بكر الهوساوي', subject: 'الرياضيات', score: '9/10', ans: 'إتقان عمليات الجمع البسيطة', corr: 'جمع سليم', note: 'مستوى متقدم ممتاز' },
    { id: '130', name: 'ليان ياسين الصحفي', subject: 'اللغة العربية', score: '5/10', ans: 'التعرف على الحرف في بداية الكلمة', corr: 'مواقع الحروف', note: 'دعم بصري ببطاقات بارزة' },
    { id: '131', name: 'سلمان عايد العنزي', subject: 'الرياضيات', score: '4/10', ans: 'الربط بين العدد والمعدود', corr: 'طابق 4 عناصر بالرقم 4', note: 'ضعف في المتطلبات السابقة للعد' },
    { id: '132', name: 'حنين ماجد الرويلي', subject: 'المهارات الحركية', score: '7/10', ans: 'قص ورسم الخطوط المستقيمة', corr: 'تآزر بصري حركي', note: 'أداء ممتاز عند توفر الأدوات المخصصة' },
  ];

  const header = 'studentId,studentName,subject,score,studentAnswer,correctAnswer,teacherNote\n';
  const csvContent = '\uFEFF' + header + sampleStudents.map(s => `${s.id},"${s.name}","${s.subject}","${s.score}","${s.ans}","${s.corr}","${s.note}"`).join('\n');

  return new File([csvContent], 'جدول_بيانات_الصف_32_طالبا.csv', { type: 'text/csv;charset=utf-8' });
}

export function getClassInsights(results: AnalysisResult[]) {
  const totalStudents = results.length;
  if (totalStudents === 0) return null;

  const categoriesDef = [
    {
      id: 'conceptual_gap',
      groupName: 'فجوة في الفهم المفاهيمي',
      reason: 'صعوبة في استيعاب المفهوم الأساسي أو الربط بين الفكرة والرمز المعروض.',
      recommendedIntervention: 'استخدام النمذجة المباشرة وتفكيك المفاهيم المعقدة إلى وحدات صغيرة ملموسة مع أسلوب الشرح التفاعلي.',
      badgeStyle: 'bg-amber-100 text-amber-900 border-amber-300',
      borderStyle: 'border-amber-200 bg-amber-50/40',
    },
    {
      id: 'prerequisite_gap',
      groupName: 'فجوة في المهارات السابقة',
      reason: 'احتياج للتمكين في المهارات التأسيسية القبلية الضرورية للانتقال للدرس الحالي.',
      recommendedIntervention: 'تقديم مراجعة علاجية سريعة للمهارات التأسيسية بطرق ملموسة قبل العمل على الهدف التعليمي الرئيسي.',
      badgeStyle: 'bg-orange-100 text-orange-900 border-orange-300',
      borderStyle: 'border-orange-200 bg-orange-50/40',
    },
    {
      id: 'visual_support',
      groupName: 'حاجة إلى دعم بصري',
      reason: 'يتعزز الأداء والاستجابة عند الاستعانة بالبطاقات الصورية والمجسمات البارزة.',
      recommendedIntervention: 'دعم الشرح والتدريبات بالبطاقات المصورة (PECS) والمجسمات القابلة للمس واللوحات البصرية.',
      badgeStyle: 'bg-sky-100 text-sky-900 border-sky-300',
      borderStyle: 'border-sky-200 bg-sky-50/40',
    },
    {
      id: 'multi_step_difficulty',
      groupName: 'صعوبة في التعليمات متعددة الخطوات',
      reason: 'تشتت الأداء والاستجابة عند كثرة التوجيهات المركبة أو طول صياغة السؤال.',
      recommendedIntervention: 'تجزيء المهام إلى خطوات فردية قصيرة جداً مع جدول خطوات مصور ومؤقت بصري ملون.',
      badgeStyle: 'bg-indigo-100 text-indigo-900 border-indigo-300',
      borderStyle: 'border-indigo-200 bg-indigo-50/40',
    },
    {
      id: 'advanced_challenge',
      groupName: 'مستوى متقدم ويحتاج تحدياً أكبر',
      reason: 'إتقان المهارات الحالية بسرعة مع القدرة على الاستزادة والتطبيق المتقدم.',
      recommendedIntervention: 'توفير أنشطة إثرائية ومهام تفكير عليا ومشاريع حل مشكلات لتنمية الإبداع والاستقلالية.',
      badgeStyle: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      borderStyle: 'border-emerald-200 bg-emerald-50/40',
    },
    {
      id: 'other',
      groupName: 'احتياج تعليمي آخر',
      reason: 'احتياجات تعليمية فردية متنوعة تتطلب متابعة تربوية ودعماً خفيفاً مخصصاً.',
      recommendedIntervention: 'تقديم توجيه فردي ومتابعة مستمرة لتحديد الممارسات الأكثر ملاءمة للطالب.',
      badgeStyle: 'bg-slate-100 text-slate-900 border-slate-300',
      borderStyle: 'border-slate-200 bg-slate-50/40',
    },
  ];

  const groupMap: Record<string, string[]> = {
    conceptual_gap: [],
    prerequisite_gap: [],
    visual_support: [],
    multi_step_difficulty: [],
    advanced_challenge: [],
    other: [],
  };

  results.forEach((res) => {
    let catId: string | undefined = res.learningNeedCategory;

    // Handle legacy aliases if present
    if ((catId as string) === 'conceptual') catId = 'conceptual_gap';
    if ((catId as string) === 'prerequisite') catId = 'prerequisite_gap';
    if ((catId as string) === 'multi_step') catId = 'multi_step_difficulty';

    if (catId && groupMap[catId]) {
      groupMap[catId].push(res.fileName);
    } else {
      // Fallback matching if learningNeedCategory was missing
      const fullText = `${res.learningGap} ${res.suggestedSupportType} ${res.recommendedIntervention}`.toLowerCase();
      if (fullText.includes('متقدم') || fullText.includes('تحدي') || fullText.includes('إثراء')) {
        catId = 'advanced_challenge';
      } else if (fullText.includes('خطوات') || fullText.includes('تسلسل') || fullText.includes('انتباه') || fullText.includes('تركيز')) {
        catId = 'multi_step_difficulty';
      } else if (fullText.includes('بصري') || fullText.includes('بطاقات') || fullText.includes('صور')) {
        catId = 'visual_support';
      } else if (fullText.includes('سابق') || fullText.includes('تأسيس') || fullText.includes('متطلبات')) {
        catId = 'prerequisite_gap';
      } else if (fullText.includes('مفهم') || fullText.includes('فهم') || fullText.includes('مفهوم')) {
        catId = 'conceptual_gap';
      } else {
        catId = 'other';
      }
      groupMap[catId].push(res.fileName);
    }
  });

  const groups: EducationalGroupInsight[] = categoriesDef
    .map((cat) => {
      const files = groupMap[cat.id] || [];
      const count = files.length;
      const percentage = Math.round((count / totalStudents) * 100);
      return {
        id: cat.id,
        groupName: cat.groupName,
        reason: cat.reason,
        studentFiles: files,
        count,
        percentage,
        recommendedIntervention: cat.recommendedIntervention,
        badgeStyle: cat.badgeStyle,
        borderStyle: cat.borderStyle,
      };
    })
    .filter((g) => g.count > 0);

  const allGaps = results.map((r) => r.learningGap).filter(Boolean);
  const topSharedGaps = Array.from(new Set(allGaps));

  return {
    totalStudents,
    groups,
    topSharedGaps,
  };
}

function generateAdaptiveActivity(
  result: AnalysisResult,
  selectedType?: ActivityTypeOption
): AdaptiveActivity {
  const type = selectedType || 'مطابقة';
  const gap = result.learningGap || '';
  const strength = result.strength || '';

  if (type === 'مطابقة') {
    return {
      title: `نشاط مطابقة مخصص: ${gap}`,
      type: 'مطابقة (Matching)',
      educationalGoal: `معالجة فجوة (${gap}) وتدريب الطالب على ربط العناصر المتقابلة والمطابقة باستثمار نقطة القوة (${strength}).`,
      teacherInstructions:
        'اعرض المجموعتين متقابلتين، واطلب من الطالب التوصيل أو مطابقة العناصر المتماثلة مع توفير معزز فوري.',
      studentInstructions:
        'صل بخط ملون بين العناصر المتطابقة في المجموعتين أو ضع البطاقة المماثلة فوقها!',
      items: [
        'التمرين 1: طابق بين العنصر الأساسي المستهدف وما يماثله تماماً من المجموعات المقابلة.',
        'التمرين 2: اختر الشكلين المتطابقين في الكمية والرمز من بين الخيارات المعروضة.',
        'التمرين 3: صل بين الصورة والرمز المفاهيمي المتطابق معها بخط مستقيم.',
        'التمرين 4: ضع البطاقة الصحيحة داخل المربع المخصص المطابق لها.',
      ],
      suggestedSupportTool: 'بطاقات مطابقة بارزة ولوح ممغنط',
      level: 'سهل',
    };
  } else if (type === 'Puzzle') {
    return {
      title: `نشاط لغز ومفهوم (Puzzle): ${gap}`,
      type: 'لغز وتجميع (Puzzle)',
      educationalGoal: `تنمية التفكير التحليلي والتركيز لمعالجة فجوة (${gap}) وتجميع أجزاء المهارة باستثمار نقطة القوة (${strength}).`,
      teacherInstructions:
        'قدّم قطع اللغز البسيطة (3 إلى 4 قطع) بالتدريج مع مساندة بصرية وحركية عند الحاجة.',
      studentInstructions:
        'جمع أجزاء اللغز المصور لاكتشاف الصورة والرمز الصحيح النهائي!',
      items: [
        'التمرين 1: طابق القطعتين المكملتين للصورة الأساسية المستهدفة.',
        'التمرين 2: ضع القطعة المفقودة داخل المربع المخصص لإكمال شكل المفهوم.',
        'التمرين 3: رتب أجزاء اللغز البصري (4 قطع) للحصول على المفهوم مكتملاً.',
        'التمرين 4: اعثر على جزء الصورة المكمل للمفهوم المعروض.',
      ],
      suggestedSupportTool: 'قطع بزل مجسمة خشبية وساعة رملية بصرية',
      level: 'متوسط',
    };
  } else if (type === 'ترتيب') {
    return {
      title: `نشاط تسلسل وترتيب خطوات: ${gap}`,
      type: 'ترتيب وتسلسل (Sequencing)',
      educationalGoal: `تدريب الطالب على تسلسل الخطوات المنطقية والتتابع الزمني لمعالجة فجوة (${gap}) بدعم نقطة القوة (${strength}).`,
      teacherInstructions:
        'قدّم بطاقات الخطوات واحدة تلو الأخرى واطلب من الطالب تحديد الحدث الأول والحدث التالي بوضوح.',
      studentInstructions:
        'رتب البطاقات المصورة بالترتيب الصحيح من البداية إلى النهاية!',
      items: [
        'التمرين 1: ضع رقم (1) تحت الخطوة الأولى ورقم (2) تحت الخطوة التالية.',
        'التمرين 2: رتب البطاقات الثلاث المصورة حسب التسلسل المنطقي الصحيح.',
        'التمرين 3: حدد الخطوة الناقصة في منتصف التسلسل وعيّن البطاقة المناسبة لها.',
        'التمرين 4: اذكر الترتيب النهائي للخطوات المنجزة بوضوح واحتفل بإنجازك!',
      ],
      suggestedSupportTool: 'شريط تسلسل بصري مائل وجدول أحداث مصور',
      level: 'معزز',
    };
  } else {
    return {
      title: `نشاط تمييز وإدراك بصري: ${gap}`,
      type: 'نشاط بصري (Visual Discrimination)',
      educationalGoal: `تعزيز التركيز البصري والتمييز بين الأشكال والرموز لمعالجة فجوة (${gap}) بتعزيز (${strength}).`,
      teacherInstructions:
        'وجه انتباه الطالب بصرياً باستخدام مؤشر ملون أو إضاءة هادئة، وشجعه على التحديد الدقيق دون استعجال.',
      studentInstructions:
        'ابحث عن الشكل أو الرمز المستهدف ولونه باللون المفضّل لديك!',
      items: [
        'التمرين 1: حوّط بدائرة ملونة حول كافة الرموز أو العناصر المماثلة للنموذج.',
        'التمرين 2: شطب على العنصر المختلف داخل المجموعة المصورة.',
        'التمرين 3: تتبع الخط البصري الملون حتى تنتهي إلى الإجابة الصحيحة.',
        'التمرين 4: لون المساحات التي تحتوي على الرمز المستهدف لاكتشاف الرسمة الخفية.',
      ],
      suggestedSupportTool: 'بطاقات التمييز البصري وأقلام التظليل الملونة',
      level: 'سهل',
    };
  }
}

interface StudentWorkAnalysisProps {
  onBackToDashboard: () => void;
}

export const StudentWorkAnalysis: React.FC<StudentWorkAnalysisProps> = ({ onBackToDashboard }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [parsedSpreadsheetStudents, setParsedSpreadsheetStudents] = useState<ParsedStudentRow[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult[] | null>(null);
  const [openActivityIndexes, setOpenActivityIndexes] = useState<Record<number, boolean>>({});
  const [selectedActivityTypes, setSelectedActivityTypes] = useState<Record<number, ActivityTypeOption>>({});
  const [studentSearchTerm, setStudentSearchTerm] = useState('');

  const [generatedActivities, setGeneratedActivities] = useState<Record<string, AdaptiveActivity>>({});
  const [activityLoadingState, setActivityLoadingState] = useState<Record<string, boolean>>({});
  const [activityErrorState, setActivityErrorState] = useState<Record<string, string | null>>({});

  const [parseConfirmation, setParseConfirmation] = useState<string | null>(null);
  const [analysisProgressText, setAnalysisProgressText] = useState<string | null>(null);
  const [completedChunkResults, setCompletedChunkResults] = useState<Record<number, AnalysisResult[]>>({});
  const [failedChunkIndex, setFailedChunkIndex] = useState<number | null>(null);
  const [latestDiagnostics, setLatestDiagnostics] = useState<{
    statusCode?: number | string;
    errorCode?: string;
    errorStatus?: string;
    errorMessage?: string;
    modelName?: string;
    phase?: string;
    jsonParseFailed?: boolean;
    responseBody?: string | null;
    attempt?: number;
  } | null>(null);

  const isAnalyzingRef = useRef(false);
  const completedResultsRef = useRef<Record<number, AnalysisResult>>({});

  const fetchGeneratedActivity = async (studentIndex: number, typeOpt: ActivityTypeOption) => {
    const result = analysisResults?.[studentIndex];
    if (!result) return;

    const key = `${studentIndex}_${typeOpt}`;
    setActivityLoadingState((prev) => ({ ...prev, [key]: true }));
    setActivityErrorState((prev) => ({ ...prev, [key]: null }));

    try {
      const res = await fetch('/api/generate-student-activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: result.fileName,
          performanceSummary: result.performanceSummary,
          strength: result.strength,
          learningGap: result.learningGap,
          recommendedIntervention: result.recommendedIntervention,
          suggestedSupportType: result.suggestedSupportType,
          learningNeedCategory: result.learningNeedCategory,
          activityType: typeOpt,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'تعذر توليد النشاط التربوي عبر الذكاء الاصطناعي.');
      }

      if (data.activity) {
        setGeneratedActivities((prev) => ({
          ...prev,
          [key]: data.activity,
        }));
      } else {
        throw new Error('لم يتم استلام صيغة نشاط صالحة.');
      }
    } catch (err: any) {
      console.error('Failed to generate activity via Gemini:', err);
      setActivityErrorState((prev) => ({
        ...prev,
        [key]: err?.message || 'حدث خطأ أثناء توليد النشاط المخصص.',
      }));
    } finally {
      setActivityLoadingState((prev) => ({ ...prev, [key]: false }));
    }
  };

  const toggleActivity = (index: number) => {
    setOpenActivityIndexes((prev) => {
      const isOpening = !prev[index];
      if (isOpening) {
        const currentType = selectedActivityTypes[index] || 'مطابقة';
        const key = `${index}_${currentType}`;
        if (!generatedActivities[key] && !activityLoadingState[key]) {
          fetchGeneratedActivity(index, currentType);
        }
      }
      return {
        ...prev,
        [index]: isOpening,
      };
    });
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const processIncomingFiles = async (filesArray: File[]) => {
    setSelectedFiles((prev) => [...prev, ...filesArray]);
    setAnalysisError(null);

    for (const file of filesArray) {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const isSpreadsheet =
        ext === 'csv' ||
        ext === 'xlsx' ||
        ext === 'xls' ||
        file.type.includes('csv') ||
        file.type.includes('spreadsheet') ||
        file.type.includes('excel');

      if (isSpreadsheet) {
        const result = await parseSpreadsheetFile(file);
        if (result.success && result.rows.length > 0) {
          setParsedSpreadsheetStudents((prev) => [...prev, ...result.rows]);
          if (result.rows.length === 1) {
            setParseConfirmation('تم اكتشاف طالب واحد');
          } else {
            setParseConfirmation(`تم اكتشاف ${result.rows.length} طالبًا`);
          }
        } else {
          // Requirement 11: If parsing fails, show a useful error containing detected headers & number of parsed rows
          setAnalysisError(
            result.errorMsg ||
              `فشل تفكيك الجدول (${file.name}): العناوين المكتشفة: [${result.detectedHeaders.join(', ')}]، عدد الصفوف المكتشفة: ${result.totalRawRows}`
          );
        }
      }
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const filesArray = Array.from(e.dataTransfer.files) as File[];
      processIncomingFiles(filesArray);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files) as File[];
      processIncomingFiles(filesArray);
      e.target.value = '';
    }
  };

  const handleLoadSampleSpreadsheet = async () => {
    const sampleFile = generateSampleClassSpreadsheet();
    await processIncomingFiles([sampleFile]);
  };

  const removeFile = (index: number) => {
    const fileToRemove = selectedFiles[index];
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));

    if (fileToRemove) {
      const ext = fileToRemove.name.split('.').pop()?.toLowerCase() || '';
      if (ext === 'csv' || ext === 'xlsx' || ext === 'xls') {
        setParsedSpreadsheetStudents([]);
        setParseConfirmation(null);
        setCompletedChunkResults({});
        completedResultsRef.current = {};
        setFailedChunkIndex(null);
      }
    }
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const handleStartAnalysis = async (resumeChunkIndex?: number) => {
    // Requirement 8: Strict guard against duplicate execution
    if (isAnalyzingRef.current) {
      console.warn('Analysis is already running, ignoring duplicate trigger.');
      return;
    }

    const startIdx = typeof resumeChunkIndex === 'number' ? resumeChunkIndex : undefined;

    console.log('batch run started');
    console.log('Number of parsed students:', parsedSpreadsheetStudents.length);
    console.log('Selected files count:', selectedFiles.length);

    if (startIdx !== undefined) {
      console.log('resume index:', startIdx);
    }

    if (selectedFiles.length === 0 && parsedSpreadsheetStudents.length === 0) {
      setAnalysisError('يرجى اختيار ملفات أوراق العمل أو رفع جدول بيانات صف يحتوي على بيانات الطلاب أولاً.');
      console.error('Cannot start analysis: No files or parsed students available.');
      return;
    }

    isAnalyzingRef.current = true;
    setIsAnalyzing(true);
    setAnalysisError(null);
    setFailedChunkIndex(null);
    setAnalysisProgressText('جاري بدء التحليل الجماعي...');

    // Reset results if starting fresh (startIdx === undefined)
    if (startIdx === undefined) {
      completedResultsRef.current = {};
      setCompletedChunkResults({});
      setAnalysisResults(null);
      setLatestDiagnostics(null);
    }

    try {
      const nonSpreadsheetFiles = selectedFiles.filter((f) => {
        const ext = f.name.split('.').pop()?.toLowerCase() || '';
        return ext !== 'csv' && ext !== 'xlsx' && ext !== 'xls';
      });

      const payloadFiles = await Promise.all(
        nonSpreadsheetFiles.map(async (file) => {
          const base64Data = await readFileAsBase64(file);
          return {
            name: file.name,
            type: file.type || 'application/pdf',
            dataBase64: base64Data,
          };
        })
      );

      if (parsedSpreadsheetStudents.length === 0 && nonSpreadsheetFiles.length === 0) {
        throw new Error('لم يتم العثور على أي سجلات صالحة للتحليل. يرجى التأكد من رفع جدول يحتوي على بيانات الطلاب.');
      }

      if (parsedSpreadsheetStudents.length > 0) {
        const totalStudents = parsedSpreadsheetStudents.length;
        const BATCH_SIZE = 8; // Fixed batch size of max 8 students
        const totalBatches = Math.ceil(totalStudents / BATCH_SIZE);

        let currIndex = startIdx !== undefined ? Math.floor(startIdx / BATCH_SIZE) * BATCH_SIZE : 0;

        while (currIndex < totalStudents) {
          // Check if this batch is already completely analyzed
          let allBatchCompleted = true;
          const batchEnd = Math.min(currIndex + BATCH_SIZE, totalStudents);
          for (let i = currIndex; i < batchEnd; i++) {
            if (!completedResultsRef.current[i]) {
              allBatchCompleted = false;
              break;
            }
          }

          if (allBatchCompleted) {
            currIndex = batchEnd;
            continue;
          }

          const chunk = parsedSpreadsheetStudents.slice(currIndex, batchEnd);
          const currentBatchNum = Math.floor(currIndex / BATCH_SIZE) + 1;
          const startStudentNum = currIndex + 1;
          const endStudentNum = batchEnd;

          console.log(
            `Processing batch ${currentBatchNum} of ${totalBatches}: Students ${startStudentNum} to ${endStudentNum} of ${totalStudents}`
          );

          let batchSuccess = false;

          // Maximum 2 attempts: attempt 0 (initial), attempt 1 (single retry for temporary server errors only)
          for (let attempt = 0; attempt < 2; attempt++) {
            if (attempt === 0) {
              setAnalysisProgressText(
                `جاري تحليل الدفعة ${currentBatchNum} من ${totalBatches} — الطلاب ${startStudentNum} إلى ${endStudentNum} من ${totalStudents}...`
              );
            } else {
              console.log(`Single retry attempt for batch ${currentBatchNum} after 3 seconds delay...`);
              setAnalysisProgressText(
                `جاري إعادة محاولة تحليل الدفعة ${currentBatchNum} من ${totalBatches} — الطلاب ${startStudentNum} إلى ${endStudentNum} من ${totalStudents}...`
              );
              // Wait 3 seconds before single retry for temporary server error
              await new Promise((r) => setTimeout(r, 3000));
            }

            console.log(`API request started for batch ${currentBatchNum} (Students ${startStudentNum} to ${endStudentNum})`);

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 90000);

            let res: Response | null = null;
            let data: any = {};

            try {
              res = await fetch('/api/analyze-student-work', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  files: currIndex === 0 ? payloadFiles : [],
                  students: chunk,
                }),
                signal: controller.signal,
              });
              clearTimeout(timeoutId);
              data = await res.json().catch(() => ({}));
            } catch (fetchErr: any) {
              clearTimeout(timeoutId);
              const isTimeout = fetchErr?.name === 'AbortError';
              const diag = {
                statusCode: isTimeout ? 'TIMEOUT (90s)' : 'NETWORK_ERROR',
                errorCode: isTimeout ? 'ABORT_TIMEOUT' : 'FETCH_FAILED',
                errorStatus: 'CLIENT_FETCH_ERROR',
                errorMessage: isTimeout ? 'انتهت مهلة الطلب (90 ثانية)' : fetchErr?.message || String(fetchErr),
                modelName: 'gemini-3.6-flash',
                phase: 'CLIENT_FETCH',
                attempt,
              };
              setLatestDiagnostics(diag);
              console.warn(`Batch ${currentBatchNum} attempt ${attempt} fetch exception:`, diag);
              continue; // Allows single retry (attempt 1)
            }

            if (!res.ok) {
              console.log('API status code:', res.status);
              const isQuotaExhausted =
                res.status === 429 ||
                data?.error?.includes('429') ||
                data?.error?.includes('RESOURCE_EXHAUSTED') ||
                data?.error?.includes('quota') ||
                data?.diagnostics?.errorCode === 429 ||
                data?.diagnostics?.errorMessage?.includes('RESOURCE_EXHAUSTED') ||
                data?.diagnostics?.errorMessage?.includes('quota');

              const diag = data.diagnostics || {
                statusCode: res.status,
                errorCode: `HTTP_${res.status}`,
                errorStatus: res.statusText || 'SERVER_ERROR',
                errorMessage: data.error || `خطأ في الخادم (${res.status})`,
                modelName: 'gemini-3.6-flash',
                phase: 'HTTP_RESPONSE_NOT_OK',
                attempt,
              };
              diag.attempt = attempt;
              setLatestDiagnostics(diag);

              if (isQuotaExhausted) {
                console.warn('Quota exhausted (HTTP 429 / RESOURCE_EXHAUSTED). Stopping retries immediately.');
                setFailedChunkIndex(currIndex);
                setAnalysisError(
                  'تم الوصول إلى الحد المسموح لطلبات Gemini (Quota Exhausted). النتائج المكتملة محفوظة، ويمكنك متابعة التحليل لاحقاً عند تجدد الحصة.'
                );
                setIsAnalyzing(false);
                isAnalyzingRef.current = false;
                setAnalysisProgressText(null);
                return;
              }

              console.warn(`Batch ${currentBatchNum} attempt ${attempt} API error:`, diag);
              continue; // Allows single retry (attempt 1) for temporary server errors
            }

            if (data.results && Array.isArray(data.results) && data.results.length > 0) {
              console.log(
                `API request succeeded for batch ${currentBatchNum} (Students ${startStudentNum} to ${endStudentNum}). Received ${data.results.length} results.`
              );

              // Preserve results into completedResultsRef indexed by student position
              data.results.forEach((r: AnalysisResult, idx: number) => {
                const targetIdx = currIndex + idx;
                if (targetIdx < totalStudents) {
                  completedResultsRef.current[targetIdx] = r;
                }
              });

              // Re-assemble current completed list
              const currentList: AnalysisResult[] = [];
              for (let i = 0; i < totalStudents; i++) {
                if (completedResultsRef.current[i]) {
                  currentList.push(completedResultsRef.current[i]);
                }
              }

              setAnalysisResults(currentList);
              batchSuccess = true;
              setLatestDiagnostics(null);
              break; // Exit retry loop
            } else {
              console.log('API error: invalid response format');
              const diag = {
                statusCode: 200,
                errorCode: 'INVALID_FORMAT',
                errorStatus: 'MISSING_RESULTS_ARRAY',
                errorMessage: 'لم يتم العثور على مصفوفة نتائج صالحة من استجابة الخادم',
                modelName: 'gemini-3.6-flash',
                phase: 'RESPONSE_VALIDATION',
                attempt,
              };
              setLatestDiagnostics(diag);
            }
          } // end retry loop

          if (!batchSuccess) {
            setFailedChunkIndex(currIndex);
            setAnalysisError(
              `تعذر تحليل الدفعة ${currentBatchNum} (الطلاب ${startStudentNum} إلى ${endStudentNum} من ${totalStudents}) مؤقتاً. تم الاحتفاظ بنتائج الطلاب المكتملة ويمكنك متابعة التحليل من نفس النقطة.`
            );
            setIsAnalyzing(false);
            isAnalyzingRef.current = false;
            setAnalysisProgressText(null);
            return;
          }

          currIndex = batchEnd;

          // Short delay of approx 2 seconds between successful batch requests if more remain
          if (currIndex < totalStudents) {
            await new Promise((r) => setTimeout(r, 2000));
          }
        }

        // Final aggregation once all students are complete
        const finalResultsList: AnalysisResult[] = [];
        for (let i = 0; i < totalStudents; i++) {
          if (completedResultsRef.current[i]) {
            finalResultsList.push(completedResultsRef.current[i]);
          }
        }
        setAnalysisResults(finalResultsList);
        console.log('Final aggregation completed. Total students analyzed:', finalResultsList.length);
      } else {
        // Only non-spreadsheet files scenario
        let success = false;

        for (let attempt = 0; attempt < 2; attempt++) {
          if (attempt === 0) {
            setAnalysisProgressText('جاري تحليل المستندات المرفقة...');
          } else {
            setAnalysisProgressText('جاري إعادة محاولة تحليل المستندات المرفقة...');
            await new Promise((r) => setTimeout(r, 3000));
          }

          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 90000);

          try {
            const res = await fetch('/api/analyze-student-work', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                files: payloadFiles,
                students: [],
              }),
              signal: controller.signal,
            });
            clearTimeout(timeoutId);

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
              const isQuotaExhausted =
                res.status === 429 ||
                data?.error?.includes('429') ||
                data?.error?.includes('RESOURCE_EXHAUSTED') ||
                data?.error?.includes('quota');

              if (isQuotaExhausted) {
                setAnalysisError(
                  'تم الوصول إلى الحد المسموح لطلبات Gemini (Quota Exhausted). يرجى المحاولة لاحقاً.'
                );
                setIsAnalyzing(false);
                isAnalyzingRef.current = false;
                setAnalysisProgressText(null);
                return;
              }
              throw new Error(data.error || 'حدث خطأ أثناء تحليل الملفات.');
            }

            if (data.results && Array.isArray(data.results)) {
              setAnalysisResults(data.results);
              success = true;
              break;
            }
          } catch (err: any) {
            clearTimeout(timeoutId);
            console.warn(`File analysis attempt ${attempt} failed:`, err?.message || err);
          }
        }

        if (!success) {
          setAnalysisError('تعذر تحليل المستندات المرفقة مؤقتًا.');
          setFailedChunkIndex(0);
        }
      }
    } catch (err: any) {
      console.error('Analysis error:', err);
      setAnalysisError(err?.message || 'تعذر إكمال التحليل. يرجى التحقق من الملفات والمحاولة مجدداً.');
    } finally {
      setIsAnalyzing(false);
      isAnalyzingRef.current = false;
      setAnalysisProgressText(null);
    }
  };

  const filteredAnalysisResults = analysisResults
    ? analysisResults.filter((item) => {
        if (!studentSearchTerm.trim()) return true;
        const q = studentSearchTerm.toLowerCase();
        return (
          item.fileName.toLowerCase().includes(q) ||
          item.learningGap.toLowerCase().includes(q) ||
          item.strength.toLowerCase().includes(q) ||
          item.performanceSummary.toLowerCase().includes(q)
        );
      })
    : [];

  return (
    <div id="student-work-analysis-screen" className="space-y-6">
      {/* Top Navigation Bar & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <button
              id="back-to-dashboard-btn"
              type="button"
              onClick={onBackToDashboard}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-xl border border-teal-200/80 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة إلى لوحة التحكم</span>
            </button>
            <span className="text-xs text-slate-400">/</span>
            <span className="text-xs font-semibold text-slate-500">تحليل الأداء</span>
          </div>
          <h2 id="analysis-page-title" className="text-xl sm:text-2xl font-bold font-['Cairo'] text-slate-900 pt-1">
            تحليل أعمال وجدول الصف الدراسي
          </h2>
          <p id="analysis-page-description" className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            ارفع أعمال أوراق الطلاب المفردة، أو جدول بيانات الصف الكامل (CSV / XLSX يحتوي على 30+ طالب) لتحليل الأنماط الجماعية والفردية.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200/60">
          <Sparkles className="w-4 h-4 text-teal-600" />
          <span className="text-xs font-semibold text-slate-700">تحليل موجه بالذكاء التمكيني</span>
        </div>
      </div>

      {/* Drag and Drop Upload Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
        {/* Upload Visual Zone */}
        <div
          id="upload-drag-drop-area"
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center transition-all ${
            dragActive
              ? 'border-teal-500 bg-teal-50/60 scale-[1.005]'
              : 'border-slate-300 bg-slate-50/50 hover:bg-slate-50 hover:border-teal-400'
          }`}
        >
          <input
            ref={fileInputRef}
            id="student-work-file-input"
            type="file"
            multiple
            accept=".pdf,.csv,.xlsx,.xls,.png,.jpg,.jpeg,image/png,image/jpeg,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center shadow-xs">
              <Upload className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <p className="text-sm sm:text-base font-bold font-['Cairo'] text-slate-900">
                اسحب وأسقط ملفات الأعمال أو جدول بيانات الصف (CSV / XLSX) هنا
              </p>
              <p className="text-xs text-slate-500">
                يدعم تحليل المستندات الفردية أو رفع جدول يحتوي على 30+ طالب دفعة واحدة
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                id="select-files-btn"
                onClick={openFilePicker}
                className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-500 text-white font-bold font-['Cairo'] text-xs px-5 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer active:scale-[0.98]"
              >
                <FileText className="w-4 h-4" />
                <span>اختيار الملفات أو الجدول</span>
              </button>

              <button
                type="button"
                id="load-sample-spreadsheet-btn"
                onClick={handleLoadSampleSpreadsheet}
                className="inline-flex items-center gap-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300/90 font-bold font-['Cairo'] text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
              >
                <Table className="w-4 h-4 text-amber-700" />
                <span>تحميل نموذج بيانات صف (32 طالب/ة)</span>
              </button>
            </div>

            {/* Supported formats badges */}
            <div className="pt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-500">
              <span className="bg-white px-2.5 py-1 rounded-md border border-slate-200 font-bold text-teal-700">
                جدول CSV / XLSX (30+ طالب)
              </span>
              <span className="bg-white px-2.5 py-1 rounded-md border border-slate-200 font-medium">PDF</span>
              <span className="bg-white px-2.5 py-1 rounded-md border border-slate-200 font-medium">صور (PNG, JPG)</span>
            </div>
          </div>
        </div>

        {/* Parse Confirmation Badge */}
        {parseConfirmation && (
          <div id="parse-confirmation-badge" className="bg-emerald-50 border border-emerald-300 rounded-xl p-3.5 flex items-center justify-between text-xs text-emerald-950 shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span className="font-bold font-['Cairo'] text-sm text-emerald-900">
                {parseConfirmation}
              </span>
              <span className="text-emerald-700 text-xs hidden sm:inline">
                {parsedSpreadsheetStudents.length === 1
                  ? '(تم تفكيك ورقة عمل الطالب بنجاح وجاهزة للتحليل)'
                  : '(تم تفكيك جدول بيانات الصف بنجاح وجاهزة للتحليل الجماعي)'}
              </span>
            </div>
            <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-lg border border-emerald-300">
              جاهز للتحليل
            </span>
          </div>
        )}

        {/* Selected Files List Preview & Spreadsheet Student Counter */}
        {selectedFiles.length > 0 && (
          <div className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <h4 className="text-xs font-bold font-['Cairo'] text-slate-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600" />
                <span>المستندات والجداول المحددة: ({selectedFiles.length} عنصر)</span>
              </h4>

              {parsedSpreadsheetStudents.length > 0 && (
                <div className="bg-teal-50 border border-teal-200 px-3 py-1 rounded-lg text-xs font-bold text-teal-800 flex items-center gap-1.5 self-start sm:self-auto">
                  <FileSpreadsheet className="w-4 h-4 text-teal-600" />
                  <span>
                    تم اكتشاف{' '}
                    <strong className="text-teal-900 font-extrabold text-sm font-['Cairo']">
                      {parsedSpreadsheetStudents.length === 1 ? 'طالب واحد' : `${parsedSpreadsheetStudents.length} طالبًا`}
                    </strong>
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setSelectedFiles([]);
                  setParsedSpreadsheetStudents([]);
                  setParseConfirmation(null);
                  setCompletedChunkResults({});
                  setFailedChunkIndex(null);
                  setAnalysisResults(null);
                  setAnalysisError(null);
                }}
                className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 cursor-pointer self-end sm:self-auto"
              >
                مسح الكل
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {selectedFiles.map((file, idx) => {
                const isImage = file.type.startsWith('image/');
                const isSpreadsheet = file.name.endsWith('.csv') || file.name.endsWith('.xlsx') || file.name.endsWith('.xls');

                return (
                  <div
                    key={idx}
                    className={`flex items-center justify-between p-3 rounded-xl border text-xs transition-colors ${
                      isSpreadsheet
                        ? 'bg-teal-50/50 border-teal-300 hover:border-teal-400'
                        : 'bg-slate-50 border-slate-200/90 hover:border-teal-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate min-w-0">
                      {isSpreadsheet ? (
                        <FileSpreadsheet className="w-4 h-4 text-teal-700 shrink-0" />
                      ) : isImage ? (
                        <Image className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <FileIcon className="w-4 h-4 text-teal-600 shrink-0" />
                      )}
                      <div className="truncate">
                        <p className="font-semibold text-slate-800 truncate">{file.name}</p>
                        <p className="text-[10px] text-slate-400">
                          {formatFileSize(file.size)}
                          {isSpreadsheet && parsedSpreadsheetStudents.length > 0 && (
                            <span className="text-teal-700 font-bold mr-1">
                              • ({parsedSpreadsheetStudents.length} طالب/ة)
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      disabled={isAnalyzing}
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                      title="حذف الملف"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Small Note Card */}
        <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <span className="font-bold">تنويه مهني وتربوي: </span>
            يتم تحليل الأداء والمستويات التعليمية الملاحظة بدون تقديم أي تشخيصات طبية.
          </p>
        </div>

        {/* Submit / Start Analysis Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <button
            id="back-to-dashboard-secondary-btn"
            type="button"
            onClick={onBackToDashboard}
            className="text-xs font-bold text-slate-600 hover:text-slate-900 px-4 py-2.5 rounded-xl hover:bg-slate-100 transition-colors w-full sm:w-auto text-center cursor-pointer"
          >
            العودة إلى لوحة التحكم
          </button>

          <button
            id="start-analysis-btn"
            type="button"
            onClick={() => handleStartAnalysis()}
            disabled={(selectedFiles.length === 0 && parsedSpreadsheetStudents.length === 0) || isAnalyzing}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 font-bold font-['Cairo'] text-sm px-6 py-3 rounded-xl transition-all ${
              (selectedFiles.length > 0 || parsedSpreadsheetStudents.length > 0) && !isAnalyzing
                ? 'bg-teal-600 hover:bg-teal-500 text-white shadow-sm cursor-pointer active:scale-[0.98]'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed opacity-80'
            }`}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>
                  {parsedSpreadsheetStudents.length === 1
                    ? 'جاري تحليل ورقة عمل الطالب...'
                    : `جاري تحليل ${parsedSpreadsheetStudents.length || selectedFiles.length} سجل طالب/ة...`}
                </span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>
                  {parsedSpreadsheetStudents.length === 1
                    ? 'بدء تحليل الطالب'
                    : `بدء التحليل الجماعي ${
                        parsedSpreadsheetStudents.length > 0
                          ? `(${parsedSpreadsheetStudents.length} طالب)`
                          : selectedFiles.length > 0
                          ? `(${selectedFiles.length} ملف)`
                          : ''
                      }`}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progress Banner during Batch Processing */}
      {isAnalyzing && analysisProgressText && (
        <div className="bg-teal-50 border border-teal-300 rounded-2xl p-4 flex items-center gap-3.5 text-xs text-teal-900 shadow-xs animate-pulse">
          <Loader2 className="w-5 h-5 text-teal-600 animate-spin shrink-0" />
          <div className="space-y-0.5">
            <p className="font-bold font-['Cairo'] text-sm">{analysisProgressText}</p>
            <p className="text-[11px] text-teal-700">يتم معالجة الطلاب على دفعات متتابعة لضمان الدقة وتفادي تجاوز حدود الاتصال.</p>
          </div>
        </div>
      )}

      {/* Analysis Error Message & Retry Button */}
      {analysisError && (
        <div className="bg-rose-50 border border-rose-200/90 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 text-xs text-rose-900 shadow-xs">
          <div className="flex items-start gap-3.5 flex-1">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1.5 w-full">
              <h4 className="font-bold font-['Cairo'] text-sm text-rose-950">تعذر إكمال التحليل</h4>
              <p className="leading-relaxed whitespace-pre-wrap">{analysisError}</p>
              {failedChunkIndex !== null && (
                <p className="text-[11px] text-rose-700 font-['Cairo']">
                  (تم الاحتفاظ بنتائج الطلاب المكتملة بنجاح — يمكنك متابعة التحليل من نفس النقطة)
                </p>
              )}
            </div>
          </div>
          {failedChunkIndex !== null && (
            <button
              type="button"
              onClick={() => handleStartAnalysis(failedChunkIndex)}
              disabled={isAnalyzing}
              className="inline-flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-bold font-['Cairo'] text-xs px-5 py-2.5 rounded-xl transition-all shadow-xs shrink-0 cursor-pointer active:scale-95"
            >
              <RefreshCw className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
              <span>إعادة محاولة المتابعة</span>
            </button>
          )}
        </div>
      )}

      {/* Analysis Results Display */}
      {analysisResults && analysisResults.length > 0 && (
        <div id="analysis-results-section" className="space-y-6 pt-2">
          {/* Header Badge */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-teal-900 text-white p-5 rounded-2xl shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-700/80 text-teal-200 flex items-center justify-center shrink-0">
                <Brain className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold font-['Cairo']">نتائج التحليل التربوي الشامل</h3>
                <p className="text-xs text-teal-200 pt-0.5">
                  تمت معالجة وتحليل{' '}
                  <strong className="text-white font-extrabold font-['Cairo']">{analysisResults.length} طالب/ة</strong>{' '}
                  بنجاح وبناء مؤشرات الأداء الجماعي والفردي.
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 bg-teal-800/80 border border-teal-600/60 px-3 py-1.5 rounded-xl text-xs font-bold text-teal-100 self-start sm:self-auto">
              <Check className="w-4 h-4 text-teal-300" />
              <span>مستويات الأداء والاحتياج جاهزة</span>
            </span>
          </div>

          {/* Class-Level Insights Section (تحليل الصف) */}
          {(() => {
            const classSummary = getClassInsights(analysisResults);
            if (!classSummary) return null;

            return (
              <div
                id="class-level-analysis-card"
                className="bg-white rounded-2xl border border-teal-200/90 p-6 shadow-xs space-y-6"
              >
                {/* Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold font-['Cairo'] text-slate-900">
                          تحليل الصف
                        </h3>
                        <span className="bg-teal-50 text-teal-700 border border-teal-200/80 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                          رؤية شمولية للمعلم
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 pt-0.5">
                        ملخص الفجوات التعليمية المشتركة وتجميع الطلاب حسب سبب الاحتياج التربوي
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 self-start sm:self-auto">
                    <Brain className="w-4 h-4 text-teal-600" />
                    <span>
                      إجمالي الطلاب الذين تم تحليلهم:{' '}
                      <strong className="text-teal-700 font-extrabold text-sm font-['Cairo']">
                        {classSummary.totalStudents}
                      </strong>
                    </span>
                  </div>
                </div>

                {/* Top Summary Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Card 1: Grouping Overview */}
                  <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-200/80 space-y-2">
                    <div className="flex items-center gap-2 text-slate-800 font-bold font-['Cairo'] text-xs">
                      <Users className="w-4 h-4 text-teal-600" />
                      <span>نظرة عامة على المجموعة ({classSummary.totalStudents} طالب):</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      تم تصنيف المستندات المحللة إلى{' '}
                      <strong className="text-slate-900">{classSummary.groups.length} مجموعات احتياج تربوي</strong>{' '}
                      بناءً على الأداء الملاحظ والتحديات التعليمية المعروضة.
                    </p>
                  </div>

                  {/* Card 2: Shared Learning Gaps */}
                  <div className="bg-amber-50/60 rounded-xl p-4 border border-amber-200/80 space-y-2">
                    <div className="flex items-center gap-2 text-amber-900 font-bold font-['Cairo'] text-xs">
                      <AlertCircle className="w-4 h-4 text-amber-600" />
                      <span>أبرز الفجوات التعليمية المشتركة في الصف:</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {classSummary.topSharedGaps.map((gap, gIdx) => (
                        <span
                          key={gIdx}
                          className="bg-white text-amber-950 border border-amber-200 text-[11px] font-semibold px-2.5 py-1 rounded-lg shadow-2xs"
                        >
                          • {gap}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Groups Breakdown (Educational Need Groups) */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-800 font-['Cairo'] flex items-center gap-2">
                    <PieChart className="w-4 h-4 text-teal-600" />
                    <span>تجميع الطلاب حسب سبب الاحتياج التعليمي والتدخل المقترح:</span>
                  </h4>

                  <div className="grid grid-cols-1 gap-4">
                    {classSummary.groups.map((group) => (
                      <div
                        key={group.id}
                        className={`rounded-xl p-4 border ${group.borderStyle} space-y-3 transition-all`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 pb-2.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${group.badgeStyle}`}>
                              {group.groupName}
                            </span>
                            <span className="text-xs font-bold text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
                              {group.count} {group.count === 1 ? 'طالب' : 'طلاب'} ({group.percentage}%)
                            </span>
                          </div>

                          {/* File Names Tag */}
                          <div className="text-[11px] text-slate-500 font-medium max-w-xl truncate">
                            الملفات/الطلاب المشمولون:{' '}
                            <span className="text-slate-800 font-bold truncate">
                              {group.studentFiles.join('، ')}
                            </span>
                          </div>
                        </div>

                        {/* Educational Need Reason */}
                        <div className="space-y-1">
                          <span className="text-[11px] font-bold text-slate-700 font-['Cairo']">
                            سبب الاحتياج التعليمي الملاحظ:
                          </span>
                          <p className="text-xs text-slate-600 leading-relaxed bg-white/80 p-2.5 rounded-lg border border-slate-200/60">
                            {group.reason}
                          </p>
                        </div>

                        {/* Group Recommended Intervention */}
                        <div className="bg-white rounded-lg p-3 border border-teal-200/80 space-y-1">
                          <span className="text-[11px] font-bold text-teal-900 font-['Cairo'] flex items-center gap-1.5">
                            <Lightbulb className="w-3.5 h-3.5 text-teal-600" />
                            <span>التدخل التعليمي الجماعي المقترح:</span>
                          </span>
                          <p className="text-xs text-slate-700 leading-relaxed font-medium">
                            {group.recommendedIntervention}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Safety / Educational Rule Disclaimer */}
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>التجميع مبني على الأداء والمحتوى التعليمي الملاحظ، وليس على تشخيص طبي.</span>
                  </span>
                  <span className="font-semibold text-teal-700 self-end sm:self-auto">سَنَد | تحليل الصف الشامل</span>
                </div>
              </div>
            );
          })()}

          {/* Individual Results Section Header & Search Bar */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-teal-600" />
                <h3 className="text-base font-bold font-['Cairo'] text-slate-900">
                  سجلات التحليل الفردية لـ ({analysisResults.length} طالب/ة)
                </h3>
              </div>

              {/* Quick Search Input */}
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  placeholder="ابحث باسم الطالب أو الفجوة..."
                  value={studentSearchTerm}
                  onChange={(e) => setStudentSearchTerm(e.target.value)}
                  className="w-full pl-3 pr-9 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-500 focus:bg-white transition-all font-['Cairo']"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {filteredAnalysisResults.map((result, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-5 hover:border-teal-300 transition-all"
                >
                  {/* Result Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 border border-teal-100">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-100/80">
                          سجل الطالب #{index + 1}
                        </span>
                        <h4 className="text-base font-bold font-['Cairo'] text-slate-900 pt-0.5">
                          {result.fileName}
                        </h4>
                      </div>
                    </div>

                    {result.suggestedSupportType && (
                      <div className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-800 border border-indigo-200/80 text-xs font-bold px-3 py-1.5 rounded-xl self-start sm:self-auto">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                        <span>نوع الدعم: {result.suggestedSupportType}</span>
                      </div>
                    )}
                  </div>

                  {/* Performance Summary */}
                  <div className="space-y-1.5">
                    <h5 className="text-xs font-bold text-slate-700 font-['Cairo'] flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-slate-500" />
                      <span>ملخص الأداء الملاحظ:</span>
                    </h5>
                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200/60">
                      {result.performanceSummary}
                    </p>
                  </div>

                  {/* Strength vs Learning Gap */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Strength */}
                    <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-4 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-emerald-900 font-bold font-['Cairo'] text-xs">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>نواحي القوة والإنجاز:</span>
                      </div>
                      <p className="text-xs text-emerald-950 leading-relaxed font-medium">
                        {result.strength}
                      </p>
                    </div>

                    {/* Learning Gap */}
                    <div className="bg-amber-50/60 border border-amber-200/80 rounded-xl p-4 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-amber-900 font-bold font-['Cairo'] text-xs">
                        <Target className="w-4 h-4 text-amber-600" />
                        <span>الفجوة والمهارة المستهدفة:</span>
                      </div>
                      <p className="text-xs text-amber-950 leading-relaxed font-medium">
                        {result.learningGap}
                      </p>
                    </div>
                  </div>

                  {/* Recommended Intervention */}
                  <div className="bg-teal-50/60 border border-teal-200/80 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-teal-900 font-bold font-['Cairo'] text-xs">
                        <Lightbulb className="w-4 h-4 text-teal-600" />
                        <span>التدخل التربوي والخطوة التالية المقترحة:</span>
                      </div>
                      <span className="text-[10px] font-bold text-teal-700 bg-teal-100/80 px-2.5 py-0.5 rounded-full">
                        توصية موجهة
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium">
                      {result.recommendedIntervention}
                    </p>
                  </div>

                  {/* Toggle Custom Activity Generation Button */}
                  <div className="pt-2 border-t border-slate-100 space-y-4">
                    <button
                      type="button"
                      onClick={() => toggleActivity(index)}
                      className="w-full inline-flex items-center justify-between bg-slate-50 hover:bg-teal-50/80 border border-slate-200 hover:border-teal-300 px-4 py-3 rounded-xl transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-2 text-xs font-bold font-['Cairo'] text-slate-800 group-hover:text-teal-900">
                        <Sparkles className="w-4 h-4 text-teal-600" />
                        <span>تكييف وإنشاء نشاط تدريبي لهذه الفجوة</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                        <span>{openActivityIndexes[index] ? 'إخفاء النشاط' : 'عرض النشاط والتكييف'}</span>
                        {openActivityIndexes[index] ? (
                          <ChevronUp className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {/* Expandable Custom Activity Card */}
                    {openActivityIndexes[index] && (() => {
                      const currentType = selectedActivityTypes[index] || 'مطابقة';
                      const key = `${index}_${currentType}`;
                      const isLoading = activityLoadingState[key];
                      const errorMsg = activityErrorState[key];
                      const activity = generatedActivities[key] || generateAdaptiveActivity(result, currentType);

                      return (
                        <div
                          id={`custom-activity-card-${index}`}
                          className="bg-teal-50/40 rounded-2xl border border-teal-200 p-5 space-y-5 animate-in fade-in duration-200"
                        >
                          {/* Activity Type Selector */}
                          <div className="bg-white/90 rounded-xl p-3 border border-teal-200/80 space-y-2">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs font-bold text-slate-800 font-['Cairo']">
                              <span className="flex items-center gap-1.5 text-teal-900">
                                <Filter className="w-4 h-4 text-teal-600" />
                                <span>اختر نوع النشاط المفضل للتكييف:</span>
                              </span>
                              <span className="text-[11px] text-slate-500 font-normal">
                                يتم توليد النشاط المخصص عبر الذكاء الاصطناعي بناءً على فجوة الطالب
                              </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                              {(['مطابقة', 'Puzzle', 'ترتيب', 'نشاط بصري'] as ActivityTypeOption[]).map((typeOpt) => {
                                const isSelected = currentType === typeOpt;
                                return (
                                  <button
                                    key={typeOpt}
                                    type="button"
                                    disabled={isLoading}
                                    onClick={() => {
                                      setSelectedActivityTypes((prev) => ({
                                        ...prev,
                                        [index]: typeOpt,
                                      }));
                                      const newKey = `${index}_${typeOpt}`;
                                      if (!generatedActivities[newKey] && !activityLoadingState[newKey]) {
                                        fetchGeneratedActivity(index, typeOpt);
                                      }
                                    }}
                                    className={`px-3 py-2 rounded-xl text-xs font-bold font-['Cairo'] transition-all cursor-pointer text-center border flex items-center justify-center gap-1.5 ${
                                      isSelected
                                        ? 'bg-teal-600 text-white border-teal-600 shadow-xs scale-[1.01]'
                                        : 'bg-white text-slate-700 border-slate-200 hover:bg-teal-50 hover:border-teal-300'
                                    } ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                                  >
                                    {typeOpt === 'مطابقة' && <span>🔗 مطابقة</span>}
                                    {typeOpt === 'Puzzle' && <span>🧩 Puzzle</span>}
                                    {typeOpt === 'ترتيب' && <span>🔢 ترتيب</span>}
                                    {typeOpt === 'نشاط بصري' && <span>👁️ نشاط بصري</span>}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Loading State inside activity card */}
                          {isLoading ? (
                            <div className="bg-white rounded-xl p-8 border border-teal-200 text-center space-y-3 shadow-xs">
                              <RefreshCw className="w-7 h-7 text-teal-600 animate-spin mx-auto" />
                              <div className="space-y-1">
                                <h5 className="font-bold text-sm text-slate-900 font-['Cairo']">
                                  جاري صياغة نشاط مخصص ({currentType}) للذكاء الاصطناعي...
                                </h5>
                                <p className="text-xs text-slate-500">
                                  يتم تحليل الفجوة المستهدفة واستثمار نقاط القوة لتصميم التدريبات المناسبة.
                                </p>
                              </div>
                            </div>
                          ) : errorMsg && !generatedActivities[key] ? (
                            /* Error State with Retry button */
                            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 space-y-3 text-xs text-rose-900">
                              <div className="flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                                <span className="font-bold font-['Cairo']">تعذر توليد النشاط المخصص عبر الذكاء الاصطناعي حالياً</span>
                              </div>
                              <p className="text-rose-800 text-[11px]">{errorMsg}</p>
                              <button
                                type="button"
                                onClick={() => fetchGeneratedActivity(index, currentType)}
                                className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg font-bold font-['Cairo'] text-xs transition-all cursor-pointer"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>إعادة محاولة إنشاء النشاط</span>
                              </button>
                            </div>
                          ) : (
                            /* Successfully Generated Activity Content */
                            <>
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-teal-200/80">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                                    <Layers className="w-4 h-4" />
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-bold font-['Cairo'] text-slate-900">
                                      {activity.title}
                                    </h4>
                                    <p className="text-[11px] text-slate-500 font-medium">
                                      النوع: {activity.type} • المستوى: {activity.level}
                                    </p>
                                  </div>
                                </div>

                                <span className="text-xs font-bold text-teal-800 bg-white border border-teal-200 px-3 py-1 rounded-xl self-start sm:self-auto">
                                  وسيلة الدعم: {activity.suggestedSupportTool}
                                </span>
                              </div>

                              {/* Educational Goal */}
                              <div className="bg-white/80 rounded-xl p-3.5 border border-teal-100 space-y-1">
                                <span className="text-[11px] font-bold text-teal-900 font-['Cairo'] flex items-center gap-1.5">
                                  <Target className="w-3.5 h-3.5 text-teal-600" />
                                  <span>الهدف التعليمي المستهدف للنشاط:</span>
                                </span>
                                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                                  {activity.educationalGoal}
                                </p>
                              </div>

                              {/* Instructions */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="bg-white/80 rounded-xl p-3.5 border border-teal-100 space-y-1">
                                  <span className="text-[11px] font-bold text-slate-800 font-['Cairo'] flex items-center gap-1.5">
                                    <BookOpen className="w-3.5 h-3.5 text-slate-600" />
                                    <span>تعليمات للمعلم:</span>
                                  </span>
                                  <p className="text-xs text-slate-600 leading-relaxed">
                                    {activity.teacherInstructions}
                                  </p>
                                </div>

                                <div className="bg-white/80 rounded-xl p-3.5 border border-teal-100 space-y-1">
                                  <span className="text-[11px] font-bold text-slate-800 font-['Cairo'] flex items-center gap-1.5">
                                    <Smile className="w-3.5 h-3.5 text-teal-600" />
                                    <span>توجيه مبسط للطالب:</span>
                                  </span>
                                  <p className="text-xs text-slate-600 leading-relaxed font-bold font-['Cairo'] text-teal-900">
                                    "{activity.studentInstructions}"
                                  </p>
                                </div>
                              </div>

                              {/* Activity Exercises / Items */}
                              <div className="space-y-2">
                                <span className="text-xs font-bold text-slate-800 font-['Cairo'] flex items-center gap-1.5">
                                  <Award className="w-4 h-4 text-teal-600" />
                                  <span>عناصر وتدريبات النشاط المكيّف:</span>
                                </span>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {activity.items.map((item, itemIdx) => (
                                    <div
                                      key={itemIdx}
                                      className="bg-white rounded-xl p-3 border border-teal-200/80 text-xs text-slate-700 space-y-1 shadow-2xs"
                                    >
                                      <p className="font-semibold">{item}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
