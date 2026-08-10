import React from 'react';
import { Heart, Activity, AlertCircle, Users, CheckCircle2, FileText } from 'lucide-react';
import { DASHBOARD_STATS } from '../mockData';

interface GreetingSectionProps {
  onNavigateToAnalysis?: () => void;
}

export const GreetingSection: React.FC<GreetingSectionProps> = ({ onNavigateToAnalysis }) => {
  return (
    <section id="greeting-section" className="bg-gradient-to-r from-teal-900 via-teal-800 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md relative overflow-hidden">
      {/* Decorative background visual shapes */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-teal-500/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        
        {/* Welcome Message */}
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-200 border border-teal-400/30 text-xs font-medium">
            <Heart className="w-3.5 h-3.5 text-rose-300 fill-rose-300" />
            <span>رسالة اليوم: "نفس الدرجة لا تعني نفس الاحتياج"</span>
          </div>

          <h2 id="teacher-greeting-heading" className="text-2xl sm:text-3xl font-bold font-['Cairo'] text-white">
            أهلاً بك، {DASHBOARD_STATS.teacherName} 👋
          </h2>

          <p id="teacher-greeting-subtext" className="text-slate-200 text-sm leading-relaxed font-normal">
            إليك التقرير اليومي المباشر لمجموعتك. يوجد لديك اليوم <span className="font-bold text-amber-300">5 جلسات تأهيلية</span> بالجدول، و
            <span className="font-bold text-rose-300"> 8 طلاب يحتاجون لمتابعة خاصة </span> لتكييف أنشطتهم التعليمية المستهدفة.
          </p>

          <div className="pt-1">
            <button
              id="analyze-student-work-btn"
              onClick={onNavigateToAnalysis}
              className="inline-flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold font-['Cairo'] text-sm px-4 py-2.5 rounded-xl transition-all shadow-xs active:scale-[0.98] cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>تحليل أعمال الطلاب</span>
            </button>
          </div>
        </div>

        {/* Quick Highlights Pill Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 shrink-0">
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-3.5 text-right flex flex-col justify-between">
            <div className="text-xs text-teal-200 font-medium flex items-center gap-1.5">
              <Users className="w-4 h-4 text-teal-300" />
              <span>إجمالي الطلاب</span>
            </div>
            <div className="mt-1 text-2xl font-extrabold font-['Cairo'] text-white">
              {DASHBOARD_STATS.totalStudents} <span className="text-xs font-normal text-slate-300">طالباً</span>
            </div>
          </div>

          <div className="bg-rose-500/20 backdrop-blur-md border border-rose-400/30 rounded-xl p-3.5 text-right flex flex-col justify-between">
            <div className="text-xs text-rose-200 font-medium flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-rose-300" />
              <span>يحتاجون متابعة</span>
            </div>
            <div className="mt-1 text-2xl font-extrabold font-['Cairo'] text-rose-200">
              {DASHBOARD_STATS.needingAttention} <span className="text-xs font-normal text-rose-300">حالات</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
