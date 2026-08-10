import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('مفتاح GEMINI_API_KEY غير متوفر في متغيرات البيئة.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.post('/api/analyze-student-work', async (req, res) => {
  try {
    const { files, students } = req.body;
    const hasFiles = Array.isArray(files) && files.length > 0;
    const hasStudents = Array.isArray(students) && students.length > 0;

    if (!hasFiles && !hasStudents) {
      return res.status(400).json({ error: 'يرجى تقديم ملف واحد على الأقل أو جدول طلاب للتحليل.' });
    }

    const ai = getGeminiClient();

    const fileParts: any[] = [];

    if (hasFiles) {
      files.forEach((file: { name: string; type: string; dataBase64: string }, index: number) => {
        let cleanBase64 = file.dataBase64 || '';
        if (cleanBase64.includes(',')) {
          cleanBase64 = cleanBase64.split(',')[1];
        }

        fileParts.push({
          text: `--- ملف الطالب رقم ${index + 1}: ${file.name} (نوع الملف: ${file.type || 'غير محدد'}) ---`,
        });

        if (cleanBase64) {
          fileParts.push({
            inlineData: {
              mimeType: file.type || 'application/pdf',
              data: cleanBase64,
            },
          });
        }
      });
    }

    if (hasStudents) {
      fileParts.push({
        text: `--- بيانات جدول الصف الدراسي (${students.length} طالب) ---`,
      });

      students.forEach((s: any, idx: number) => {
        const studentLabel = s.studentName ? `${s.studentName} (رقم ${s.studentId || idx + 1})` : `طالب ${idx + 1}`;
        fileParts.push({
          text: `[سجل طالب رقم ${idx + 1}]: ${studentLabel}
المادة: ${s.subject || 'المهارات الأساسية'}
الدرجة/النتيجة: ${s.score || 'غير محددة'}
إجابة الطالب: ${s.studentAnswer || 'لم تذكر'}
الإجابة الصحيحة: ${s.correctAnswer || 'لم تذكر'}
ملاحظة المعلم: ${s.teacherNote || 'لا توجد ملاحظات إضافية'}`,
        });
      });
    }

    fileParts.push({
      text: `قم بتحليل كافة سجلات وأعمال الطلاب المعروضة أعلاه لإنشاء تقرير تربوي منفصل لكل طالب/ملف بالضبط.
تذكر المبادئ التربوية الأساسية:
1. يمنع منعاً باتاً تقديم أي تشخيص طبي.
2. يجب أن تستند التوصيات والتحليل إلى الأداء والمحتوى التعليمي الملاحظ فقط.
3. لكل طالب/سجل أنشئ كائناً يحتوي على:
- fileName (ضع اسم الطالب والمعرف والمادة بالضبط هنا، مثل: "الطالب: أحمد علي - رياضيات")
- performanceSummary (ملخص الأداء الملاحظ في هذا العمل)
- strength (نقطة قوة ملحوظة لدى الطالب)
- learningGap (الفجوة التعليمية أو المهارة المحتاجة للتعزيز)
- learningNeedCategory (التصنيف التربوي الموحد للاحتياج التعليمي السائد، اختر واحدة فقط بالضبط من القيم التالية:
  * conceptual_gap: فجوة في الفهم المفاهيمي
  * prerequisite_gap: فجوة في المهارات السابقة
  * visual_support: حاجة إلى دعم بصري
  * multi_step_difficulty: صعوبة في التعليمات متعددة الخطوات
  * advanced_challenge: مستوى متقدم ويحتاج تحدياً أكبر
  * other: احتياج تعليمي آخر)
- recommendedIntervention (التدخل والخطوة التربوية التالية المقترحة)
- suggestedSupportType (نوع الدعم المقترح: دعم بصري، تعليمات مبسطة، نشاط مطابقة، نشاط تسلسل، لغز تعليمي قصير، تدريب على المتطلبات السابقة، أو تحدي متقدم)`,
    });

    const modelName = 'gemini-3.6-flash';
    let responseText = '';
    let response: any = null;

    try {
      console.log(`[Gemini Request] Calling model: ${modelName} with ${fileParts.length} parts...`);
      response = await ai.models.generateContent({
        model: modelName,
        contents: { parts: fileParts },
        config: {
          systemInstruction: `أنت أخصائي ومعلم تربية خاصة خبير في تحليل أعمال الطلاب وتقييم المستويات التعليمية.
قم بتحليل المستندات وجداول البيانات المرفقة لأعمال وإجابات الطلاب.
لكل طالب في القائمة، قدم تحليلاً تربوياً دقيقاً ومستقلاً بناءً على الأداء والملاحظات فقط.
قواعد هامة جداً:
1. يمنع منعاً باتاً تقديم أي تشخيص طبي أو إطلاق مسميات أو تصنيفات طبية على الطلاب.
2. يجب بناء التوصيات والتحليل كاملاً على الأداء الأكاديمي والمهاري الملاحظ في العمل المعروض فقط.
3. اكتب جميع التوصيات والتحليلات باللغة العربية الفصحى الواضحة والتربوية.
4. لكل طالب، عين فئة احتياج تعليمي واحدة فقط بـ learningNeedCategory تكون واحدة من:
   conceptual_gap, prerequisite_gap, visual_support, multi_step_difficulty, advanced_challenge, other
5. يرجى إرجاع عنصر تحليل لكل طالب من الطلاب المذكورين بالترتيب.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            description: 'قائمة بالتحليلات لكل طالب من الطلاب',
            items: {
              type: Type.OBJECT,
              properties: {
                fileName: { type: Type.STRING, description: 'اسم الطالب أو اسم الملف بالضبط' },
                performanceSummary: { type: Type.STRING, description: 'ملخص الأداء التعليمي الملاحظ' },
                strength: { type: Type.STRING, description: 'نقطة القوة والإنجاز الملاحظة' },
                learningGap: { type: Type.STRING, description: 'الفجوة التعليمية أو المهارة المستهدفة' },
                learningNeedCategory: {
                  type: Type.STRING,
                  enum: [
                    'conceptual_gap',
                    'prerequisite_gap',
                    'visual_support',
                    'multi_step_difficulty',
                    'advanced_challenge',
                    'other',
                  ],
                  description: 'التصنيف التربوي الموحد للاحتياج التعليمي السائد للطالب',
                },
                recommendedIntervention: { type: Type.STRING, description: 'التدخل التربوي والخطوة التالية' },
                suggestedSupportType: {
                  type: Type.STRING,
                  description: 'نوع الدعم المقترح (مثل: دعم بصري، تعليمات مبسطة، نشاط مطابقة، نشاط تسلسل، لغز تعليمي قصير، تدريب على المتطلبات السابقة، تحدي متقدم)',
                },
              },
              required: [
                'fileName',
                'performanceSummary',
                'strength',
                'learningGap',
                'learningNeedCategory',
                'recommendedIntervention',
                'suggestedSupportType',
              ],
            },
          },
        },
      });

      responseText = response.text || '';
      console.log(`[Gemini Response] Successfully received response (${responseText.length} chars).`);
    } catch (geminiErr: any) {
      const statusCode = geminiErr?.status || geminiErr?.statusCode || geminiErr?.code || 500;
      const errorCode = geminiErr?.code || geminiErr?.status || 'UNKNOWN';
      const errorStatus = geminiErr?.status || geminiErr?.reason || 'API_ERROR';
      const errorMessage = geminiErr?.message || String(geminiErr);

      console.error('=== DIAGNOSTICS: GEMINI API REQUEST FAILED ===');
      console.error('Model Name:', modelName);
      console.error('Phase: BEFORE Gemini returned a response');
      console.error('HTTP Status Code:', statusCode);
      console.error('API Error Code:', errorCode);
      console.error('API Error Status:', errorStatus);
      console.error('Exact Error Message:', errorMessage);
      console.error('Full Error Details:', geminiErr);

      return res.status(statusCode && typeof statusCode === 'number' && statusCode >= 400 && statusCode < 600 ? statusCode : 500).json({
        error: `خطأ في محرك الذكاء الاصطناعي (${errorCode}): ${errorMessage}`,
        diagnostics: {
          statusCode,
          errorCode,
          errorStatus,
          errorMessage,
          modelName,
          phase: 'BEFORE_RESPONSE',
          jsonParseFailed: false,
          responseBody: null,
        },
      });
    }

    let analysisResults: any[] = [];
    let jsonParseFailed = false;
    try {
      analysisResults = JSON.parse(responseText);
    } catch (parseErr: any) {
      jsonParseFailed = true;
      console.error('=== DIAGNOSTICS: JSON PARSE FAILED ===');
      console.error('Model Name:', modelName);
      console.error('Phase: AFTER Gemini returned a response');
      console.error('Response text snippet:', responseText.slice(0, 300));
      console.error('JSON Parse Error:', parseErr?.message);

      return res.status(500).json({
        error: 'فشل في قراءة تحليلات النموذج (تنسيق JSON غير صالح)',
        diagnostics: {
          statusCode: 200,
          errorCode: 'JSON_PARSE_ERROR',
          errorStatus: 'PARSE_FAILED',
          errorMessage: parseErr?.message,
          modelName,
          phase: 'AFTER_RESPONSE',
          jsonParseFailed: true,
          responseBody: responseText.slice(0, 300),
        },
      });
    }

    // Ensure if spreadsheet students were submitted, every student has a corresponding result entry in exact order
    if (hasStudents && Array.isArray(students) && Array.isArray(analysisResults)) {
      if (analysisResults.length === students.length) {
        analysisResults = analysisResults.map((item: any, idx: number) => {
          const s = students[idx];
          const studentName = s.studentName || `طالب ${idx + 1}`;
          const label = `الطالب: ${studentName}${s.subject ? ` - ${s.subject}` : ''}`;
          if (!item.fileName || !item.fileName.includes(studentName)) {
            return { ...item, fileName: label };
          }
          return item;
        });
      } else if (students.length > analysisResults.length) {
        students.forEach((s: any, idx: number) => {
          const studentLabel = s.studentName
            ? `${s.studentName} (${s.studentId || idx + 1}) - ${s.subject || 'المهارات'}`
            : `الطالب ${idx + 1} (${s.subject || 'عام'})`;

          const exists = analysisResults.some((r) =>
            r.fileName && r.fileName.toLowerCase().includes((s.studentName || s.studentId || '').toLowerCase())
          );

          if (!exists) {
            const scoreNum = parseFloat(String(s.score || '0').replace(/[^0-9.]/g, '')) || 5;
            const isLowScore = scoreNum < 6 || (s.teacherNote && s.teacherNote.includes('صعوبة'));
            const isHighScore = scoreNum >= 9;

            let gap = 'فجوة في الفهم المفاهيمي وتطبيق المهارة';
            let category = 'conceptual_gap';
            let strength = 'المحاولة المستمرة والتجاوب مع إرشادات المعلم';
            let intervention = 'إعادة نمذجة المفهوم ببطاقات بصرية ومجسمات ملموسة';
            let supportType = 'دعم بصري وتطبيقي';

            if (isHighScore) {
              gap = 'مستوى متقدم ويحتاج تحدياً أكبر لتطوير مهارات التفكير العليا';
              category = 'advanced_challenge';
              strength = 'إتقان استثنائي واستجابة سريعة ودقيقة';
              intervention = 'تقديم أنشطة إثرائية وألغاز تفكير متقدمة';
              supportType = 'تحدي متقدم';
            } else if (s.teacherNote && (s.teacherNote.includes('خطوات') || s.teacherNote.includes('تركيز'))) {
              gap = 'صعوبة في تتبع التعليمات متعددة الخطوات والحفاظ على الانتباه';
              category = 'multi_step_difficulty';
              strength = 'أداء جيد في الخطوات البسيطة المنفردة';
              intervention = 'تجزيء المهام إلى خطوات قصيرة مصورة واستخدام مؤقت بصري';
              supportType = 'نشاط تسلسل';
            } else if (s.teacherNote && (s.teacherNote.includes('بصري') || s.teacherNote.includes('صورة'))) {
              gap = 'حاجة إلى دعم بصري ومواقف ملموسة لربط المفاهيم';
              category = 'visual_support';
              strength = 'استجابة بصرية ممتازة للرسومات والأشكال الملونة';
              intervention = 'توفير لوحات مطابقة وبطاقات مصورة (PECS)';
              supportType = 'دعم بصري';
            } else if (isLowScore) {
              gap = 'ضعف في المهارات الأساسية السابقة المحتاجة للتمكين';
              category = 'prerequisite_gap';
              strength = 'تفاعل إيجابي عند استخدام الأدوات الملموسة';
              intervention = 'مراجعة علاجية مكثفة للمبادئ التأسيسية القبلية';
              supportType = 'تدريب على المتطلبات السابقة';
            }

            analysisResults.push({
              fileName: `الطالب: ${studentLabel}`,
              performanceSummary: `أظهر الطالب نتيجة (${s.score || 'مقبولة'}). إجابة الطالب: "${s.studentAnswer || 'تطابق جزئي'}". ملاحظة: ${s.teacherNote || 'محتاجة لمتابعة مستمرة'}.`,
              strength,
              learningGap: gap,
              learningNeedCategory: category,
              recommendedIntervention: intervention,
              suggestedSupportType: supportType,
            });
          }
        });
      }
    }

    return res.json({ results: analysisResults });
  } catch (error: any) {
    console.error('Error analyzing student work:', error);
    return res.status(500).json({
      error: error?.message || 'حدث خطأ أثناء تحليل أعمال الطلاب. يرجى المحاولة مرة أخرى.',
    });
  }
});

app.post('/api/generate-student-activity', async (req, res) => {
  try {
    const {
      fileName,
      performanceSummary,
      strength,
      learningGap,
      recommendedIntervention,
      suggestedSupportType,
      learningNeedCategory,
      activityType,
    } = req.body;

    if (!learningGap && !performanceSummary) {
      return res.status(400).json({ error: 'بيانات التلميذ والفجوة التعليمية غير مكتملة.' });
    }

    const ai = getGeminiClient();

    const selectedType = activityType || 'مطابقة';

    const prompt = `أنت أخصائي تعليم وتربية خاصة خبير في إعداد وتكييف الأنشطة التدريبية المخصصة للطلاب.
قم بإنشاء نشاط تعليمي تطبيقي مخصص ومصمم خصيصاً لهذا الطالب بناءً على التحليل التربوي التالي:

- الطالب / الملف: ${fileName || 'طالب'}
- ملخص الأداء الملاحظ: ${performanceSummary || 'أداء يحتاج دعماً'}
- نقطة القوة والإنجاز: ${strength || 'التجاوب والمحاولة'}
- الفجوة التعليمية المستهدفة: ${learningGap || 'مهارة بحاجة للتمكين'}
- التدخل التربوي المقترح: ${recommendedIntervention || 'نمذجة ودعم بصري'}
- نوع الدعم المقترح: ${suggestedSupportType || 'دعم متكيف'}
- التصنيف التربوي للاحتياج: ${learningNeedCategory || 'غير محدد'}
- نمط النشاط المطلوب إعداده: ${selectedType}

تعليمات تصميم النشاط حسب نمط النشاط المطلوب:
1. إذا كان نمط النشاط "مطابقة" (Matching): اجعل العناصر الأربعة مصممة في شكل أزواج مطابقة أو ربط بين عمودين أ وب أو طابق بين البطاقة والرمز.
2. إذا كان نمط النشاط "Puzzle" (لغز وتجميع): اجعل العناصر الأربعة مصممة في شكل أجزاء لغز مترابطة أو قطع تجميع للمفهوم أو تلميحات لاكتشاف المفهوم.
3. إذا كان نمط النشاط "ترتيب" (Sequencing): اجعل العناصر الأربعة عبارة عن خطوات متسلسلة أو تتابع زمني منطقي محدد بوضوح (الخطوة 1، الخطوة 2، الخطوة 3، الخطوة 4).
4. إذا كان نمط النشاط "نشاط بصري" (Visual Discrimination): اجعل العناصر الأربعة مصممة في شكل تمارين تمييز بصري، تظليل، تحويط بدائرة، أو تتبع مسار بصري.

شروط هامة:
- اللغة العربية الفصحى التربوية المشجعة والمبنية على نقاط القوة.
- يمنع منعاً باتاً ذكر أي تشخيص طبي.
- يجب أن يكون النشاط عملياً ومباشراً ومناسباً لمعلم التربية الخاصة.
- يجب إرجاع كائن يحتوي بالضبط على:
  * title: عنوان جذاب ومحدد للنشاط
  * type: نوع النشاط باللغة العربية (مثل: "مطابقة بصرية"، "لغز وتجميع مفاهيمي"، "تتابع وتسلسل منطقي"، "تمييز وإدراك بصري")
  * level: مستوى الصعوبة (مثل: "مبسط"، "متوسط"، "تحدي موجه")
  * educationalGoal: الهدف التعليمي المباشر والمحدد للنشاط
  * teacherInstructions: تعليمات عمل لمساعدة المعلم في تطبيق النشاط مع الطالب
  * studentInstructions: توجيه بسيط جداً ومباشر موجه للطالب نفسه بلغة دافئة ومحفزة
  * items: مصفوفة تحتوي على 4 عناصر/مهام تدريبية تفصيلية ومحددة للنشاط بالضبط
  * suggestedSupportTool: الوسيلة والأداة المساندة المقترحة للنشاط (مثل: بطاقات مصورة، قطع خشبية، شريط تسلسل، أقلام تلوين)`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction: 'أنت أخصائي تربية خاصة ومصمم أنشطة تعليمية علاجية مخصصة.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'عنوان النشاط التعليمي المخصص' },
            type: { type: Type.STRING, description: 'نوع النشاط ونمطه' },
            level: { type: Type.STRING, description: 'مستوى الصعوبة والتحدي' },
            educationalGoal: { type: Type.STRING, description: 'الهدف التعليمي السلوكي المباشر' },
            teacherInstructions: { type: Type.STRING, description: 'تعليمات وإرشادات وتوجيهات للمعلم' },
            studentInstructions: { type: Type.STRING, description: 'توجيه مبسط ومحفز للطالب' },
            items: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'أربعة عناصر أو تدريبات تفصيلية للنشاط بالضبط',
            },
            suggestedSupportTool: { type: Type.STRING, description: 'الوسيلة المساندة المقترحة' },
          },
          required: [
            'title',
            'type',
            'level',
            'educationalGoal',
            'teacherInstructions',
            'studentInstructions',
            'items',
            'suggestedSupportTool',
          ],
        },
      },
    });

    const responseText = response.text || '{}';
    const activityObj = JSON.parse(responseText);

    if (!Array.isArray(activityObj.items) || activityObj.items.length === 0) {
      activityObj.items = [
        'المهمة 1: تنفيذ التمرين الأول بناءً على المبدأ المستهدف.',
        'المهمة 2: تطبيق التدريب الثاني مع الاستعانة بالدعم البصري.',
        'المهمة 3: إنجاز الخطوة الثالثة بدقة ومتابعة المعلم.',
        'المهمة 4: التعزيز النهائي والتأكد من إتقان المهارة.',
      ];
    }

    return res.json({ activity: activityObj });
  } catch (error: any) {
    console.error('Error generating student activity:', error);
    return res.status(500).json({
      error: error?.message || 'حدث خطأ أثناء توليد النشاط المخصص. يرجى إعادة المحاولة.',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
