import React from 'react';
import { Calendar, Clock, MapPin, Users, CheckCircle, PlayCircle, ChevronLeft } from 'lucide-react';
import { UPCOMING_CLASSES } from '../mockData';

export const UpcomingClasses: React.FC = () => {
  return (
    <section id="upcoming-classes-section" className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h3 id="upcoming-classes-heading" className="text-lg font-bold font-['Cairo'] text-slate-900">
              الحصص والجلسات القادمة اليوم
            </h3>
            <p className="text-xs text-slate-500">
              جدول الجلسات التأهيلية والتخاطب المباشرة
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
          {UPCOMING_CLASSES.length} جلسات متبقية
        </span>
      </div>

      {/* Class List */}
      <div className="mt-4 space-y-3">
        {UPCOMING_CLASSES.map((item) => (
          <div
            key={item.id}
            id={`upcoming-class-item-${item.id}`}
            className={`p-4 rounded-xl border transition-all ${
              item.status === 'in-progress'
                ? 'bg-teal-50/40 border-teal-200/80 shadow-2xs'
                : 'bg-slate-50/50 border-slate-200/60 hover:bg-slate-50'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  {item.status === 'in-progress' && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-teal-600 text-white px-2.5 py-0.5 rounded-full animate-pulse">
                      <PlayCircle className="w-3.5 h-3.5" />
                      جارية الآن
                    </span>
                  )}
                  {item.status === 'upcoming' && (
                    <span className="inline-flex items-center text-xs font-semibold bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full">
                      قادمة
                    </span>
                  )}
                  <span className="text-xs font-medium text-teal-800 bg-teal-100/60 px-2.5 py-0.5 rounded-md">
                    {item.type}
                  </span>
                </div>

                <h4 className="text-base font-bold font-['Cairo'] text-slate-900">
                  {item.title}
                </h4>

                <p className="text-xs font-medium text-slate-600">
                  {item.groupName}
                </p>
              </div>

              {/* Class Meta Badges */}
              <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/60 text-xs text-slate-600 shrink-0">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 bg-white sm:bg-transparent px-2 sm:px-0 py-1 sm:py-0 rounded-md border sm:border-0 border-slate-200">
                  <Clock className="w-3.5 h-3.5 text-teal-600" />
                  <span>{item.time}</span>
                </div>
                
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {item.room}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    {item.studentsCount} طلاب
                  </span>
                </div>
              </div>

            </div>
          </div>
        ))}
      </div>

    </section>
  );
};
