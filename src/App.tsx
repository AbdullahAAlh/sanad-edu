import React, { useState } from 'react';
import { Header } from './components/Header';
import { GreetingSection } from './components/GreetingSection';
import { StatCardGrid } from './components/StatCard';
import { UpcomingClasses } from './components/UpcomingClasses';
import { TopLearningGaps } from './components/TopLearningGaps';
import { ClassProgressSummary } from './components/ClassProgressSummary';
import { StudentsFollowUpList } from './components/StudentsFollowUpList';
import { StudentWorkAnalysis } from './components/StudentWorkAnalysis';
import { HeartHandshake, ShieldCheck } from 'lucide-react';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'dashboard' | 'analysis'>('dashboard');

  return (
    <div id="sanad-app-container" className="min-h-screen bg-slate-50/80 text-slate-800 flex flex-col font-['Tajawal',sans-serif] selection:bg-teal-100 selection:text-teal-900">
      
      {/* Top Header Navigation */}
      <Header />

      {/* Main Content View */}
      <main id="teacher-dashboard-main" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {currentScreen === 'analysis' ? (
          <StudentWorkAnalysis onBackToDashboard={() => setCurrentScreen('dashboard')} />
        ) : (
          <>
            {/* Personalized Teacher Greeting Banner */}
            <GreetingSection onNavigateToAnalysis={() => setCurrentScreen('analysis')} />

            {/* Top Key Metrics Overview */}
            <StatCardGrid />

            {/* Dashboard 2-Column Responsive Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Main 2 Columns (Upcoming Classes & Class Progress) */}
              <div className="lg:col-span-2 space-y-6">
                <UpcomingClasses />
                <ClassProgressSummary />
              </div>

              {/* Side Column (Top Learning Gaps & Quick IEP Tips) */}
              <div className="space-y-6">
                <TopLearningGaps />

                {/* Quick Special Ed Teaching Resources Card */}
                <div id="quick-iep-resources-card" className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-2xl border border-teal-200/80 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-teal-800 font-bold font-['Cairo'] text-sm">
                    <HeartHandshake className="w-5 h-5 text-teal-600" />
                    <span>إرشادات الجلسات التأهيلية</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    تذكر إتاحة الاستراحات الحسية القصيرة كل 15 دقيقة للطلاب، واستخدام الوسائط الملموسة والتعزيز البصري المباشر.
                  </p>
                  <div className="pt-2 flex items-center justify-between text-xs font-bold text-teal-700">
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      معايير التفريد المعتمدة
                    </span>
                    <span className="bg-white px-2.5 py-1 rounded-md border border-teal-200 text-[11px]">
                      نسخة المعلم 2026
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Full-width Section: Students Needing Follow-Up (8 Students) */}
            <StudentsFollowUpList />
          </>
        )}

      </main>

      {/* Minimalist Dashboard Footer */}
      <footer id="app-footer" className="bg-white border-t border-slate-200/80 py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-teal-500"></span>
            <span>سَنَد | Sanad — مساعد ذكي لمعلمي التربية الخاصة</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>جميع الحقوق محفوظة © {new Date().getFullYear()}</span>
            <span>•</span>
            <span>منصة معلمي التربية الخاصة</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
