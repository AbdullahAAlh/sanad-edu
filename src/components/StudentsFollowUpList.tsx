import React, { useState } from 'react';
import { AlertTriangle, UserCheck, Search, Filter, X, Eye, FileText, CheckCircle, Clock } from 'lucide-react';
import { STUDENTS_NEEDING_FOLLOW_UP } from '../mockData';
import { StudentFollowUp } from '../types';

export const StudentsFollowUpList: React.FC = () => {
  const [filterUrgency, setFilterUrgency] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<StudentFollowUp | null>(null);
  const [loggedNoteSuccess, setLoggedNoteSuccess] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');

  const highUrgencyCount = STUDENTS_NEEDING_FOLLOW_UP.filter(s => s.urgentLevel === 'high').length;
  const mediumUrgencyCount = STUDENTS_NEEDING_FOLLOW_UP.filter(s => s.urgentLevel === 'medium').length;

  const filteredStudents = STUDENTS_NEEDING_FOLLOW_UP.filter((student) => {
    const matchesUrgency = filterUrgency === 'all' || student.urgentLevel === filterUrgency;
    const matchesSearch =
      student.name.includes(searchQuery) ||
      student.category.includes(searchQuery) ||
      student.reason.includes(searchQuery);
    return matchesUrgency && matchesSearch;
  });

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    setLoggedNoteSuccess(true);
    setTimeout(() => {
      setLoggedNoteSuccess(false);
      setNewNoteText('');
      setSelectedStudent(null);
    }, 1500);
  };

  return (
    <section id="students-follow-up-section" className="bg-white rounded-2xl border border-rose-200/90 p-5 sm:p-6 shadow-xs">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-rose-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 id="students-followup-heading" className="text-lg font-bold font-['Cairo'] text-slate-900">
                طلاب يحتاجون إلى متابعة خاصة
              </h3>
              <span className="bg-rose-100 text-rose-800 text-xs font-bold px-2.5 py-0.5 rounded-full border border-rose-200">
                {STUDENTS_NEEDING_FOLLOW_UP.length} طلاب
              </span>
            </div>
            <p className="text-xs text-slate-500">
              حالات تتطلب تعديل الاستراتيجية التعليمية أو التدخل المباشر
            </p>
          </div>
        </div>

        {/* Urgency Filter Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl shrink-0 self-start sm:self-auto text-xs font-semibold">
          <button
            id="filter-all-btn"
            type="button"
            onClick={() => setFilterUrgency('all')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              filterUrgency === 'all'
                ? 'bg-white text-slate-900 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            الكل ({STUDENTS_NEEDING_FOLLOW_UP.length})
          </button>
          <button
            id="filter-high-btn"
            type="button"
            onClick={() => setFilterUrgency('high')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              filterUrgency === 'high'
                ? 'bg-rose-600 text-white font-bold shadow-2xs'
                : 'text-rose-700 hover:bg-rose-50'
            }`}
          >
            عاجل جداً ({highUrgencyCount})
          </button>
          <button
            id="filter-medium-btn"
            type="button"
            onClick={() => setFilterUrgency('medium')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              filterUrgency === 'medium'
                ? 'bg-amber-500 text-white font-bold shadow-2xs'
                : 'text-amber-700 hover:bg-amber-50'
            }`}
          >
            متوسط ({mediumUrgencyCount})
          </button>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="mt-4 relative">
        <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
        <input
          id="student-search-input"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ابحث باسم الطالب، التشخيص، أو ملحوظة المتابعة..."
          className="w-full pr-10 pl-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute left-3 top-2.5 text-slate-400 hover:text-slate-600 text-xs"
          >
            إلغاء
          </button>
        )}
      </div>

      {/* Student Cards List */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filteredStudents.map((student) => (
          <div
            key={student.id}
            id={`student-followup-card-${student.id}`}
            className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
              student.urgentLevel === 'high'
                ? 'bg-rose-50/30 border-rose-200 hover:border-rose-300'
                : student.urgentLevel === 'medium'
                ? 'bg-amber-50/20 border-amber-200 hover:border-amber-300'
                : 'bg-slate-50/40 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div>
              {/* Top Row: Avatar + Name + Urgency Badge */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={student.avatar}
                    alt={student.name}
                    className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-2xs"
                  />
                  <div>
                    <h4 className="text-sm font-bold font-['Cairo'] text-slate-900">
                      {student.name}
                    </h4>
                    <span className="inline-block text-[11px] font-semibold text-slate-600 bg-white px-2 py-0.5 rounded-md border border-slate-200 mt-0.5">
                      {student.category}
                    </span>
                  </div>
                </div>

                {/* Urgency Badge */}
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                    student.urgentLevel === 'high'
                      ? 'bg-rose-100 text-rose-800 border-rose-200'
                      : student.urgentLevel === 'medium'
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {student.urgentLevel === 'high' ? 'عالي الأولوية' : student.urgentLevel === 'medium' ? 'أولوية متوسطة' : 'متابعة اعتيادية'}
                </span>
              </div>

              {/* Followup Reason / Note */}
              <div className="mt-3 p-2.5 bg-white rounded-lg border border-slate-100 text-xs text-slate-700 space-y-1">
                <div className="font-bold text-slate-900 text-[11px] text-teal-800">
                  سبب المتابعة المستهدفة:
                </div>
                <p className="leading-relaxed text-slate-600">
                  {student.reason}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="mt-3 space-y-1">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-500">إنجاز الأهداف التعليمية:</span>
                  <span className="font-bold text-slate-800">%{student.iepGoalProgress}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full ${
                      student.iepGoalProgress < 50
                        ? 'bg-rose-500'
                        : student.iepGoalProgress < 70
                        ? 'bg-amber-500'
                        : 'bg-teal-600'
                    }`}
                    style={{ width: `${student.iepGoalProgress}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Bottom Row Actions & Last Activity */}
            <div className="mt-4 pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {student.lastActivity}
              </span>

              <button
                type="button"
                id={`student-details-btn-${student.id}`}
                onClick={() => setSelectedStudent(student)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-lg border border-teal-200/80 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>عرض ملف المتابعة</span>
              </button>
            </div>

          </div>
        ))}
      </div>

      {filteredStudents.length === 0 && (
        <div className="text-center py-8 text-slate-500 text-xs bg-slate-50 rounded-xl border border-dashed border-slate-200">
          لا توجد نتائج تطابق خيارات البحث الحالية.
        </div>
      )}

      {/* Student Detail Modal Dialog */}
      {selectedStudent && (
        <div id="student-detail-modal" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 relative animate-in fade-in zoom-in duration-150">
            
            {/* Modal Close Button */}
            <button
              onClick={() => setSelectedStudent(null)}
              className="absolute left-4 top-4 text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <img
                src={selectedStudent.avatar}
                alt={selectedStudent.name}
                className="w-14 h-14 rounded-full object-cover border-2 border-teal-500"
              />
              <div>
                <h3 className="text-lg font-bold font-['Cairo'] text-slate-900">
                  {selectedStudent.name}
                </h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs bg-teal-50 text-teal-700 px-2.5 py-0.5 rounded-md font-semibold border border-teal-100">
                    {selectedStudent.category}
                  </span>
                  <span className="text-xs text-slate-500">
                    نسبة الإنجاز: %{selectedStudent.iepGoalProgress}
                  </span>
                </div>
              </div>
            </div>

            {/* Reason Box */}
            <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3.5 text-xs text-slate-800 space-y-1">
              <div className="font-bold text-amber-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>ملاحظة المتابعة الحالية:</span>
              </div>
              <p className="leading-relaxed text-slate-700">
                {selectedStudent.reason}
              </p>
            </div>

            {/* Add Local Progress Note Form */}
            <form onSubmit={handleSaveNote} className="space-y-3 pt-2">
              <label className="block text-xs font-bold text-slate-800 font-['Cairo']">
                إضافة ملاحظة توثيق جلسة / إجراء مستهدف:
              </label>
              <textarea
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="أدخل التعديل المطلوب في الخطة أو نتيجة التدخل السلوكي..."
                rows={3}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
              ></textarea>

              {loggedNoteSuccess && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 font-semibold">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>تم حفظ الملاحظة لهذه الجلسة</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  إغلاق
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-xs transition-colors"
                >
                  حفظ الملاحظة
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </section>
  );
};
