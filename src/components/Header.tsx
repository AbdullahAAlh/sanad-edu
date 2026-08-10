import React from 'react';
import { Sparkles, Calendar, Bell, Heart, BookOpen, User } from 'lucide-react';
import { DASHBOARD_STATS } from '../mockData';

export const Header: React.FC = () => {
  const currentDate = new Date().toLocaleDateString('ar-SA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header id="main-header" className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & App Title */}
          <div className="flex items-center gap-3">
            <div id="app-logo-badge" className="w-11 h-11 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 text-white flex items-center justify-center shadow-md shadow-teal-500/20">
              <Sparkles className="w-6 h-6 text-emerald-100" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 id="app-title" className="text-xl sm:text-2xl font-bold font-['Cairo'] text-slate-900 tracking-tight">
                  سَنَد | Sanad
                </h1>
                <span className="bg-teal-50 text-teal-700 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-teal-200/80">
                  التربية الخاصة
                </span>
              </div>
              <p id="app-subtitle" className="text-xs text-slate-500 font-medium">
                مساعد ذكي لمعلمي التربية الخاصة
              </p>
            </div>
          </div>

          {/* Date & Teacher Profile */}
          <div className="flex items-center justify-between md:justify-end gap-3 sm:gap-5 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
            
            {/* Date Display */}
            <div id="header-date-display" className="hidden sm:flex items-center gap-2 text-slate-600 bg-slate-100/80 px-3.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200/60">
              <Calendar className="w-4 h-4 text-teal-600" />
              <span>{currentDate}</span>
            </div>

            {/* Notification Bell */}
            <button
              id="header-notification-btn"
              type="button"
              className="relative p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              title="التنبيهات"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white"></span>
            </button>

            {/* Teacher Profile Info */}
            <div id="teacher-profile-card" className="flex items-center gap-3 bg-teal-50/60 border border-teal-100/80 rounded-xl px-3 py-1.5">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                ن
              </div>
              <div className="text-right">
                <div className="text-xs sm:text-sm font-bold text-slate-900 font-['Cairo']">
                  {DASHBOARD_STATS.teacherName}
                </div>
                <div className="text-[11px] text-teal-700 font-medium">
                  معلمة تربية خاصة معتمدة
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
