import React from 'react';
import { Users, AlertTriangle, Target, Clock, ArrowUpLeft, TrendingUp } from 'lucide-react';
import { DASHBOARD_STATS } from '../mockData';

export const StatCardGrid: React.FC = () => {
  return (
    <div id="stats-summary-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      
      {/* Total Students Card */}
      <div id="stat-card-total-students" className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-teal-300 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            إجمالي الطلاب المقيدين
          </span>
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <div id="total-students-count" className="text-3xl font-bold font-['Cairo'] text-slate-900">
            {DASHBOARD_STATS.totalStudents}
          </div>
          <span className="inline-flex items-center text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
            <TrendingUp className="w-3 h-3 ml-1" />
            نشطون بالكامل
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          موزعون على 4 فصول ومجموعات تأهيلية
        </p>
      </div>

      {/* Students Needing Attention Card */}
      <div id="stat-card-needing-attention" className="bg-white rounded-2xl p-5 border border-rose-200/80 shadow-xs hover:border-rose-300 transition-all bg-rose-50/20">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-rose-700 uppercase tracking-wider">
            طلاب يحتاجون إلى متابعة
          </span>
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <div id="needing-attention-count" className="text-3xl font-bold font-['Cairo'] text-rose-600">
            {DASHBOARD_STATS.needingAttention}
          </div>
          <span className="inline-flex items-center text-xs font-bold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full border border-rose-200">
            تتطلب تدخل عاجل
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-600">
          25% من إجمالي الطلاب يحتاجون تعديل الخطة
        </p>
      </div>

      {/* IEP Goals Progress Card */}
      <div id="stat-card-iep-progress" className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-teal-300 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            متوسط تقدم الأهداف التعليمية
          </span>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <div className="text-3xl font-bold font-['Cairo'] text-slate-900">
            %{DASHBOARD_STATS.overallIepProgress}
          </div>
          <span className="inline-flex items-center text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
            الربع الحالي
          </span>
        </div>
        {/* Progress Bar */}
        <div className="mt-3 w-full bg-slate-100 rounded-full h-2 overflow-hidden">
          <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${DASHBOARD_STATS.overallIepProgress}%` }}></div>
        </div>
      </div>

      {/* Today's Classes Card */}
      <div id="stat-card-today-classes" className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-teal-300 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            جلسات اليوم التأهيلية
          </span>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <div className="text-3xl font-bold font-['Cairo'] text-slate-900">
            {DASHBOARD_STATS.todayClassesCount}
          </div>
          <span className="inline-flex items-center text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
            1 جارية الآن
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          جدول فردي وجماعي متوازن
        </p>
      </div>

    </div>
  );
};
