import React from 'react';
import { AlertCircle, Lightbulb, Users, ShieldAlert, ArrowLeft } from 'lucide-react';
import { TOP_LEARNING_GAPS } from '../mockData';

export const TopLearningGaps: React.FC = () => {
  return (
    <section id="top-learning-gaps-section" className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div>
            <h3 id="learning-gaps-heading" className="text-lg font-bold font-['Cairo'] text-slate-900">
              أبرز الفجوات التعليمية والتنموية
            </h3>
            <p className="text-xs text-slate-500">
              التحديات الأكثر شيوعاً بين الطلاب في الأهداف التعليمية
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200/60">
          تحليل مباشر
        </span>
      </div>

      {/* Gaps List */}
      <div className="mt-4 space-y-4">
        {TOP_LEARNING_GAPS.map((gap) => (
          <div
            key={gap.id}
            id={`learning-gap-item-${gap.id}`}
            className="p-4 rounded-xl border border-slate-200/70 bg-slate-50/40 hover:bg-slate-50 transition-colors"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${
                  gap.severity === 'critical' ? 'bg-rose-500' : 'bg-amber-500'
                }`}></span>
                <h4 className="text-sm font-bold font-['Cairo'] text-slate-900">
                  {gap.title}
                </h4>
                <span className="text-[11px] font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                  {gap.category}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                <span>{gap.affectedStudentsCount} طلاب (مُستهدفين)</span>
              </div>
            </div>

            {/* Percentage Bar */}
            <div className="mt-2 space-y-1">
              <div className="flex justify-between text-xs text-slate-500">
                <span>نسبة الحاجة للتدخل:</span>
                <span className="font-bold text-slate-800">%{gap.percentage}</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-2 rounded-full ${
                    gap.severity === 'critical' ? 'bg-rose-500' : 'bg-amber-500'
                  }`}
                  style={{ width: `${gap.percentage}%` }}
                ></div>
              </div>
            </div>

            {/* Recommended Action */}
            <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-start gap-2 bg-white/80 p-2.5 rounded-lg border border-slate-100">
              <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-700">
                <span className="font-bold text-slate-900 ml-1">توصية الخطة الفردية:</span>
                <span>{gap.recommendedAction}</span>
              </div>
            </div>

          </div>
        ))}
      </div>

    </section>
  );
};
