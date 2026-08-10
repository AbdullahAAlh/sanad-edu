import React from 'react';
import { BarChart2, CheckCircle2, TrendingUp, Users } from 'lucide-react';
import { CLASS_PROGRESS_SUMMARY } from '../mockData';

export const ClassProgressSummary: React.FC = () => {
  return (
    <section id="class-progress-summary-section" className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
            <BarChart2 className="w-4 h-4" />
          </div>
          <div>
            <h3 id="class-progress-heading" className="text-lg font-bold font-['Cairo'] text-slate-900">
              ملخص تقدم الفصول والمجموعات
            </h3>
            <p className="text-xs text-slate-500">
              نسب الإنجاز العام للأهداف التعليمية عبر الفصول والمجموعات
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
          4 فصول
        </span>
      </div>

      {/* Grid of Class Summaries */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {CLASS_PROGRESS_SUMMARY.map((cls) => (
          <div
            key={cls.id}
            id={`class-progress-item-${cls.id}`}
            className="p-4 rounded-xl border border-slate-200/70 bg-slate-50/50 hover:bg-slate-50 transition-all flex flex-col justify-between space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold font-['Cairo'] text-slate-900">
                  {cls.className}
                </h4>
                <p className="text-xs text-slate-500 font-medium">
                  {cls.category}
                </p>
              </div>

              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                cls.avgCompletionRate >= 80
                  ? 'bg-emerald-100 text-emerald-800'
                  : cls.avgCompletionRate >= 70
                  ? 'bg-teal-100 text-teal-800'
                  : 'bg-amber-100 text-amber-800'
              }`}>
                {cls.statusBadge}
              </span>
            </div>

            {/* Progress Bar & Details */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  {cls.totalStudents} طلاب
                </span>
                <span className="font-extrabold text-slate-900 font-['Cairo']">
                  %{cls.avgCompletionRate} إنجاز
                </span>
              </div>

              <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-2.5 rounded-full transition-all duration-500 ${
                    cls.avgCompletionRate >= 80
                      ? 'bg-emerald-500'
                      : cls.avgCompletionRate >= 70
                      ? 'bg-teal-600'
                      : 'bg-amber-500'
                  }`}
                  style={{ width: `${cls.avgCompletionRate}%` }}
                ></div>
              </div>
            </div>

          </div>
        ))}
      </div>

    </section>
  );
};
