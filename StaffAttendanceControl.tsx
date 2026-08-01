import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { User } from '../types';
import { 
  Clock, Calendar, UserCheck, UserX, AlertCircle, CheckCircle2, 
  Search, Filter, DollarSign, Calculator, Printer, Award, FileText, 
  ChevronRight, Sparkles, Check, X, ShieldAlert, ArrowUpRight, ArrowDownRight,
  TrendingUp, Building2, Layers
} from 'lucide-react';

interface StaffAttendanceControlProps {
  showToast?: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export const StaffAttendanceControl: React.FC<StaffAttendanceControlProps> = ({ showToast }) => {
  const { staff, logStaffAttendance, updateStaff } = useApp();

  const [activeSubMode, setActiveSubMode] = useState<'daily' | 'payroll'>('daily');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [showScheduledOnly, setShowScheduledOnly] = useState<boolean>(true);
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [shiftFilter, setShiftFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Realtime Clock State
  const [currentTimeStr, setCurrentTimeStr] = useState<string>('');
  
  // Selected Month for Payroll
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().substring(0, 7) // YYYY-MM
  );

  // Custom Bonuses & Deductions state for Payroll Calc
  const [bonuses, setBonuses] = useState<Record<string, number>>({});
  const [deductions, setDeductions] = useState<Record<string, number>>({});

  // Payslip Print Modal State
  const [selectedPayslipStaff, setSelectedPayslipStaff] = useState<User | null>(null);

  // Manual Time Entry Modal
  const [timeModalStaff, setTimeModalStaff] = useState<User | null>(null);
  const [customClockIn, setCustomClockIn] = useState<string>('08:00 AM');
  const [customClockOut, setCustomClockOut] = useState<string>('05:00 PM');
  const [customStatus, setCustomStatus] = useState<'Present' | 'Absent' | 'Late' | 'Rest Day' | 'In Duty' | 'Half Day'>('Present');
  const [customNote, setCustomNote] = useState<string>('');

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Determine current day of week (e.g. Mon, Tue, Wed...)
  const dayOfWeekNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
  const currentDayOfWeekKey = dayOfWeekNames[new Date(selectedDate).getDay()];

  const getAmharicDayName = (key: string) => {
    switch(key) {
      case 'Mon': return 'ሰኞ (Monday)';
      case 'Tue': return 'ማክሰኞ (Tuesday)';
      case 'Wed': return 'ረቡዕ (Wednesday)';
      case 'Thu': return 'ሐሙስ (Thursday)';
      case 'Fri': return 'አርብ (Friday)';
      case 'Sat': return 'ቅዳሜ (Saturday)';
      case 'Sun': return 'እሁድ (Sunday)';
      default: return key;
    }
  };

  // Filter staff based on schedule, dept, shift, query
  const filteredStaff = staff.filter(member => {
    // Role check - exclude customers
    if (member.role === 'customer') return false;

    // Search query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match = member.name.toLowerCase().includes(q) || 
                    member.role.toLowerCase().includes(q) || 
                    (member.department && member.department.toLowerCase().includes(q));
      if (!match) return false;
    }

    // Department Filter
    if (deptFilter !== 'all' && member.department !== deptFilter) return false;

    // Shift Filter
    if (shiftFilter !== 'all' && member.shift !== shiftFilter) return false;

    // Scheduled for Today check
    if (showScheduledOnly) {
      const sched = member.weeklySchedule || { Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: false, Sun: false };
      if (!sched[currentDayOfWeekKey as keyof typeof sched]) {
        return false;
      }
    }

    return true;
  });

  // Departments list for dropdown
  const departments = Array.from(new Set(staff.map(s => s.department).filter(Boolean)));

  // Helper to parse clock time like "08:15 AM" into minutes from midnight
  const parseTimeToMinutes = (timeStr?: string): number => {
    if (!timeStr) return 0;
    try {
      const parts = timeStr.trim().split(' ');
      if (parts.length < 2) return 0;
      const [hm, ampm] = parts;
      let [h, m] = hm.split(':').map(Number);
      if (ampm.toUpperCase() === 'PM' && h < 12) h += 12;
      if (ampm.toUpperCase() === 'AM' && h === 12) h = 0;
      return h * 60 + (m || 0);
    } catch {
      return 0;
    }
  };

  // Calculate hours between clockIn and clockOut
  const calculateWorkedHours = (inTime?: string, outTime?: string): number => {
    if (!inTime || !outTime) return 0;
    const inMins = parseTimeToMinutes(inTime);
    const outMins = parseTimeToMinutes(outTime);
    if (outMins <= inMins) return 0;
    const diffMins = outMins - inMins;
    return parseFloat((diffMins / 60).toFixed(2));
  };

  // Handle One-Click Clock In (የመግቢያ ሰዓት መመዝገቢያ)
  const handleClockIn = async (member: User) => {
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    const existingToday = (member.attendance || []).find(a => a.date === selectedDate);

    const payload = {
      date: selectedDate,
      clockInTime: nowStr,
      clockOutTime: existingToday?.clockOutTime,
      hoursWorked: existingToday?.clockOutTime ? calculateWorkedHours(nowStr, existingToday.clockOutTime) : undefined,
      status: 'In Duty' as const,
      note: `መግቢያ ሰዓት በ ${nowStr} ተመዝግቧል`
    };
    await logStaffAttendance(member.id, payload);
    if (showToast) showToast(`🟢 የ${member.name} የመግቢያ ሰዓት (${nowStr}) ተመዝግቧል!`, 'success');
  };

  // Handle One-Click Clock Out (የመውጫ ሰዓት መመዝገቢያ)
  const handleClockOut = async (member: User) => {
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    
    // Find today's existing clock-in time if available
    const existingToday = (member.attendance || []).find(a => a.date === selectedDate);
    const inTime = existingToday?.clockInTime || nowStr;
    const hours = calculateWorkedHours(inTime, nowStr);

    const payload = {
      date: selectedDate,
      clockInTime: inTime,
      clockOutTime: nowStr,
      hoursWorked: hours > 0 ? hours : 8.0,
      status: 'Present' as const,
      note: `መውጫ ሰዓት በ ${nowStr} ተመዝግቧል (የሰራው: ${hours > 0 ? hours : 8.0} ሰዓት)`
    };
    await logStaffAttendance(member.id, payload);
    if (showToast) showToast(`🔴 የ${member.name} የመውጫ ሰዓት (${nowStr}) ተመዝግቧል! (${hours > 0 ? hours : 8.0} ሰዓት)`, 'info');
  };

  // Handle Manual Custom Time Save
  const handleSaveCustomTime = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!timeModalStaff) return;
    
    const hrs = calculateWorkedHours(customClockIn, customClockOut);
    const payload = {
      date: selectedDate,
      clockInTime: customClockIn,
      clockOutTime: customClockOut,
      hoursWorked: hrs > 0 ? hrs : 8.0,
      status: customStatus,
      note: customNote
    };

    await logStaffAttendance(timeModalStaff.id, payload);
    if (showToast) showToast(`Updated attendance record for ${timeModalStaff.name}`, 'success');
    setTimeModalStaff(null);
  };

  // Calculate monthly stats for an employee in selectedMonth (YYYY-MM)
  const getEmployeeMonthlyPayroll = (member: User) => {
    const monthPrefix = selectedMonth; // e.g. "2026-07"
    const monthAttendance = (member.attendance || []).filter(a => a.date.startsWith(monthPrefix));
    
    const workedDaysList = monthAttendance.filter(a => a.status === 'Present' || a.status === 'In Duty' || a.status === 'Late');
    const actualDaysWorked = workedDaysList.length;
    
    // Total hours worked in this month
    const totalHoursWorked = monthAttendance.reduce((acc, curr) => acc + (curr.hoursWorked || 0), 0);

    const baseSalary = member.salary || 3000; // Monthly base salary in ETB
    const scheduledWorkDays = member.workDaysPerMonth || 22; // standard 22 days per month

    // Rates
    const dailyWageRate = baseSalary / (scheduledWorkDays || 22);
    const shiftHoursPerDay = 8;
    const hourlyWageRate = dailyWageRate / shiftHoursPerDay;

    // Gross salary based on actual worked days or hours
    // Formula: Actual Days Worked x Daily Wage Rate
    const grossEarnedSalary = actualDaysWorked * dailyWageRate;

    // Add bonuses and subtract deductions
    const bonus = bonuses[member.id] || 0;
    const deduction = deductions[member.id] || 0;

    const netPayableSalary = Math.max(0, grossEarnedSalary + bonus - deduction);

    return {
      baseSalary,
      scheduledWorkDays,
      actualDaysWorked,
      totalHoursWorked: parseFloat(totalHoursWorked.toFixed(1)),
      dailyWageRate: parseFloat(dailyWageRate.toFixed(2)),
      hourlyWageRate: parseFloat(hourlyWageRate.toFixed(2)),
      grossEarnedSalary: parseFloat(grossEarnedSalary.toFixed(2)),
      bonus,
      deduction,
      netPayableSalary: parseFloat(netPayableSalary.toFixed(2)),
      absentDaysCount: monthAttendance.filter(a => a.status === 'Absent').length
    };
  };

  // Team Overall Totals for Payroll
  const teamPayrollTotals = staff.filter(s => s.role !== 'customer').reduce((acc, member) => {
    const stats = getEmployeeMonthlyPayroll(member);
    acc.totalBaseSalary += stats.baseSalary;
    acc.totalDaysWorked += stats.actualDaysWorked;
    acc.totalHoursWorked += stats.totalHoursWorked;
    acc.totalNetPayable += stats.netPayableSalary;
    return acc;
  }, { totalBaseSalary: 0, totalDaysWorked: 0, totalHoursWorked: 0, totalNetPayable: 0 });

  return (
    <div className="space-y-6">
      
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 text-white shadow-xl border border-indigo-900/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-10">
          <Clock className="w-64 h-64 text-indigo-400" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>የአቴንዳንስ መቆጣጠሪያና ወርሃዊ ደሞዝ ስሌት</span>
            </div>
            <h2 className="font-sans font-black text-2xl sm:text-3xl text-white tracking-tight">
              Staff Attendance & Payroll Engine
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm max-w-2xl leading-relaxed">
              Track daily clock-in / clock-out timestamps, filter employees scheduled for duty, and automatically calculate monthly working hours and net salary payroll.
            </p>
          </div>

          {/* Today's Realtime Date & Clock Widget */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 p-4 rounded-2xl flex flex-col items-center sm:items-end min-w-[240px]">
            <div className="flex items-center space-x-2 text-amber-300 font-mono text-xl font-black">
              <Clock className="w-5 h-5 animate-spin" style={{ animationDuration: '8s' }} />
              <span>{currentTimeStr || '08:00:00 AM'}</span>
            </div>
            <p className="text-xs font-bold text-white mt-1">
              📅 {getAmharicDayName(currentDayOfWeekKey)}
            </p>
            <p className="text-[10px] text-indigo-200 mt-0.5">
              {selectedDate}
            </p>
          </div>
        </div>

        {/* Sub-mode Navigation Tabs */}
        <div className="mt-6 pt-4 border-t border-indigo-800/50 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveSubMode('daily')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 transition-all cursor-pointer ${
              activeSubMode === 'daily'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30'
                : 'bg-white/5 hover:bg-white/10 text-indigo-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>1. የዕለት መግቢያና መውጫ (Daily Time Clock)</span>
          </button>

          <button
            onClick={() => setActiveSubMode('payroll')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 transition-all cursor-pointer ${
              activeSubMode === 'payroll'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30'
                : 'bg-white/5 hover:bg-white/10 text-indigo-200'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>2. የወር ሰዓትና ደሞዝ ስሌት (Monthly Payroll Engine)</span>
          </button>
        </div>
      </div>

      {/* MODE 1: DAILY TIME CLOCK */}
      {activeSubMode === 'daily' && (
        <div className="space-y-6">
          
          {/* Controls & Filter Bar */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800 shadow-sm flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
            
            {/* Date Selector */}
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">ቀን ይምረጡ:</span>
              <input 
                type="date" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer"
              />
            </div>

            {/* Scheduled Only Toggle Button */}
            <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800/60 p-1.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
              <button
                onClick={() => setShowScheduledOnly(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  showScheduledOnly 
                    ? 'bg-emerald-500 text-white shadow-sm' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                በዛ ቀን የሚገቡትን ብቻ አሳይ (Scheduled Today)
              </button>
              <button
                onClick={() => setShowScheduledOnly(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  !showScheduledOnly 
                    ? 'bg-indigo-600 text-white shadow-sm' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                ሁሉንም ሠራተኞች አሳይ (All Staff)
              </button>
            </div>

            {/* Department & Shift Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-bold"
              >
                <option value="all">ሁሉም ዲፓርትመንት (All Depts)</option>
                {departments.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>

              <select
                value={shiftFilter}
                onChange={(e) => setShiftFilter(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-bold"
              >
                <option value="all">ሁሉም ሺፍት (All Shifts)</option>
                <option value="Morning">Morning (ጠዋት)</option>
                <option value="Afternoon">Afternoon (ከሰዓት)</option>
                <option value="Night">Night (ማታ)</option>
              </select>

              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input 
                  type="text"
                  placeholder="ፈልግ (Search)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs w-36 sm:w-44"
                />
              </div>
            </div>

          </div>

          {/* Quick Summary Stats for Today */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5 text-xs">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Scheduled Today</span>
              <p className="text-xl font-black text-indigo-600 dark:text-indigo-400">{filteredStaff.length} Staff</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-black text-emerald-500 tracking-wider">In Duty / Clocked In</span>
              <p className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                {filteredStaff.filter(s => {
                  const todayRec = (s.attendance || []).find(a => a.date === selectedDate);
                  return todayRec?.status === 'In Duty' || todayRec?.status === 'Present';
                }).length} Active
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-black text-amber-500 tracking-wider">Late Arrivals</span>
              <p className="text-xl font-black text-amber-600 dark:text-amber-400">
                {filteredStaff.filter(s => {
                  const todayRec = (s.attendance || []).find(a => a.date === selectedDate);
                  return todayRec?.status === 'Late';
                }).length} Late
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-black text-rose-500 tracking-wider">Absent</span>
              <p className="text-xl font-black text-rose-600 dark:text-rose-400">
                {filteredStaff.filter(s => {
                  const todayRec = (s.attendance || []).find(a => a.date === selectedDate);
                  return todayRec?.status === 'Absent';
                }).length} Absent
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Off / Rest Day</span>
              <p className="text-xl font-black text-slate-500">
                {staff.filter(s => s.role !== 'customer').length - filteredStaff.length} Rest
              </p>
            </div>
          </div>

          {/* Employee Cards List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStaff.map((member) => {
              const todayAttendance = (member.attendance || []).find(a => a.date === selectedDate);
              const isClockedIn = todayAttendance?.status === 'In Duty';
              const isCompleted = todayAttendance?.status === 'Present' && !!todayAttendance?.clockOutTime;
              const sched = member.weeklySchedule || { Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: false, Sun: false };
              const isScheduledForDay = sched[currentDayOfWeekKey as keyof typeof sched];

              return (
                <div 
                  key={member.id} 
                  className={`bg-white dark:bg-slate-900 rounded-2xl p-5 border transition-all shadow-sm space-y-4 ${
                    isClockedIn 
                      ? 'border-emerald-500/50 ring-2 ring-emerald-500/20' 
                      : isCompleted
                      ? 'border-indigo-500/40 bg-indigo-500/5'
                      : 'border-slate-200/60 dark:border-slate-800'
                  }`}
                >
                  {/* Top Bar: Member Info & Role */}
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-3">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white flex items-center justify-center font-black text-base shadow-md">
                        {member.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-tight">{member.name}</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">{member.department || 'FOH'} • <span className="font-semibold text-indigo-500">{member.shift || 'Morning'}</span></p>
                      </div>
                    </div>

                    <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider">
                      {member.role}
                    </span>
                  </div>

                  {/* Scheduled Status & Shift Details */}
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400 uppercase font-black text-[9px] block">የሥራ ሰዓት (Shift)</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{member.workingHours || '08:00 AM - 05:00 PM'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 uppercase font-black text-[9px] block">የዕለቱ ሁኔታ (Day Duty)</span>
                      {isScheduledForDay ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center space-x-1">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>በዛ ቀን ገቢ (Scheduled)</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 font-semibold italic">
                          እረፍት (Off Duty)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Logged Status & Timestamp Display */}
                  <div className="border-t border-b border-slate-100 dark:border-slate-800 py-3 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-bold uppercase text-[10px]">የዕለቱ አቴንዳንስ status:</span>
                      {todayAttendance ? (
                        <span className={`px-2.5 py-0.5 rounded-full font-black text-[10px] uppercase tracking-wider ${
                          todayAttendance.status === 'In Duty' ? 'bg-emerald-500 text-white animate-pulse' :
                          todayAttendance.status === 'Present' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300' :
                          todayAttendance.status === 'Late' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300' :
                          todayAttendance.status === 'Absent' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300' :
                          'bg-slate-200 text-slate-600'
                        }`}>
                          {todayAttendance.status}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">አልተመዘገበም (Not Logged)</span>
                      )}
                    </div>

                    {/* Clock In / Out Timestamps */}
                    <div className="grid grid-cols-3 gap-2 bg-slate-100/70 dark:bg-slate-800/80 p-2.5 rounded-xl text-[11px]">
                      <div>
                        <span className="text-[9px] text-slate-400 font-black uppercase block">መግቢያ (In)</span>
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {todayAttendance?.clockInTime || '--:--'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 font-black uppercase block">መውጫ (Out)</span>
                        <span className="font-mono font-bold text-rose-500">
                          {todayAttendance?.clockOutTime || '--:--'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 font-black uppercase block">የሰራው (Hours)</span>
                        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {todayAttendance?.hoursWorked ? `${todayAttendance.hoursWorked} hrs` : '--'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Action Buttons */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      {/* Clock In Button */}
                      <button
                        onClick={() => handleClockIn(member)}
                        className="py-2 px-3 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-white font-black text-xs rounded-xl flex items-center justify-center space-x-1.5 shadow-md shadow-emerald-500/20 cursor-pointer transition-all"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>መግቢያ ሰዓት (In)</span>
                      </button>

                      {/* Clock Out Button */}
                      <button
                        onClick={() => handleClockOut(member)}
                        className="py-2 px-3 bg-rose-500 hover:bg-rose-400 active:scale-95 text-white font-black text-xs rounded-xl flex items-center justify-center space-x-1.5 shadow-md shadow-rose-500/20 cursor-pointer transition-all"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>መውጫ ሰዓት (Out)</span>
                      </button>
                    </div>

                    {/* Additional Quick Controls & Custom Time button */}
                    <div className="flex items-center justify-between text-[10px] pt-1">
                      <div className="flex space-x-1">
                        <button 
                          onClick={() => logStaffAttendance(member.id, { date: selectedDate, status: 'Present' })}
                          className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 font-bold rounded"
                        >
                          Present
                        </button>
                        <button 
                          onClick={() => logStaffAttendance(member.id, { date: selectedDate, status: 'Late' })}
                          className="px-2 py-0.5 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 font-bold rounded"
                        >
                          Late
                        </button>
                        <button 
                          onClick={() => logStaffAttendance(member.id, { date: selectedDate, status: 'Absent' })}
                          className="px-2 py-0.5 bg-rose-50 dark:bg-rose-950/30 text-rose-500 font-bold rounded"
                        >
                          Absent
                        </button>
                      </div>

                      <button
                        onClick={() => {
                          setTimeModalStaff(member);
                          setCustomClockIn(todayAttendance?.clockInTime || '08:00 AM');
                          setCustomClockOut(todayAttendance?.clockOutTime || '05:00 PM');
                          setCustomStatus(todayAttendance?.status || 'Present');
                          setCustomNote(todayAttendance?.note || '');
                        }}
                        className="text-indigo-500 hover:underline font-bold"
                      >
                        ⚙️ Adjust Time
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}

            {filteredStaff.length === 0 && (
              <div className="col-span-full bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200/50 dark:border-slate-800 space-y-3">
                <UserX className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
                <h3 className="font-bold text-slate-700 dark:text-slate-300 text-base">ምንም ሠራተኛ አልተገኘም (No Staff Match)</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Try turning off "Show Scheduled Only For Today" or clearing department and shift filters to view all staff accounts.
                </p>
                <button
                  onClick={() => {
                    setShowScheduledOnly(false);
                    setDeptFilter('all');
                    setShiftFilter('all');
                    setSearchQuery('');
                  }}
                  className="mt-2 px-4 py-2 bg-indigo-500 text-white rounded-xl text-xs font-bold"
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </div>

        </div>
      )}

      {/* MODE 2: MONTHLY PAYROLL ENGINE */}
      {activeSubMode === 'payroll' && (
        <div className="space-y-6">
          
          {/* Payroll Header Controls */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
                <Calculator className="w-5 h-5 text-indigo-500" />
                <span>የወር ሰዓት አባዝቶ ደሞዝ መስሪያ (Automated Monthly Payroll Calculator)</span>
              </h3>
              <p className="text-xs text-slate-400">
                Calculates daily wage rate, hourly rate, total days & hours worked, bonuses, and deductions to output total net salary payable.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <span className="text-xs font-bold text-slate-500">የስሌት ወር ይምረጡ (Select Month):</span>
              <input 
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer"
              />
            </div>
          </div>

          {/* Monthly Overall Summary Bento Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Total Active Staff</span>
              <p className="text-xl font-black text-slate-900 dark:text-white">{staff.filter(s => s.role !== 'customer').length} Staff Members</p>
              <p className="text-[10px] text-slate-400">Enrolled in roster</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-black text-emerald-500 tracking-wider">Total Team Worked Days</span>
              <p className="text-xl font-black text-emerald-600 dark:text-emerald-400">{teamPayrollTotals.totalDaysWorked} Days</p>
              <p className="text-[10px] text-slate-400">Logged in {selectedMonth}</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-black text-sky-500 tracking-wider">Total Team Worked Hours</span>
              <p className="text-xl font-black text-sky-600 dark:text-sky-400">{teamPayrollTotals.totalHoursWorked.toFixed(1)} Hours</p>
              <p className="text-[10px] text-slate-400">Cumulative time clock</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-[10px] uppercase font-black text-indigo-500 tracking-wider">Total Net Payroll (ETB)</span>
              <p className="text-xl font-black text-indigo-600 dark:text-indigo-400">ETB {teamPayrollTotals.totalNetPayable.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              <p className="text-[10px] text-slate-400">Total payable budget</p>
            </div>
          </div>

          {/* Payroll Detailed Breakdown Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/60 dark:border-slate-800 shadow-sm space-y-4 overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="text-[10px] text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                  <th className="py-3 px-3">Staff Details</th>
                  <th className="py-3 px-3 text-right">Base Salary (መነሻ)</th>
                  <th className="py-3 px-3 text-center">Work Days / Mo</th>
                  <th className="py-3 px-3 text-right">Daily Rate (የቀን)</th>
                  <th className="py-3 px-3 text-right">Hourly Rate (የሰዓት)</th>
                  <th className="py-3 px-3 text-center">Days Worked</th>
                  <th className="py-3 px-3 text-center">Hours Worked</th>
                  <th className="py-3 px-3 text-right">Gross Salary</th>
                  <th className="py-3 px-3 text-center">Bonus (+ETB)</th>
                  <th className="py-3 px-3 text-center">Deduction (-ETB)</th>
                  <th className="py-3 px-3 text-right">Net Salary (የሚከፈል)</th>
                  <th className="py-3 px-3 text-right">Payslip Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {staff.filter(s => s.role !== 'customer').map((member) => {
                  const pay = getEmployeeMonthlyPayroll(member);

                  return (
                    <tr key={member.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all">
                      {/* Staff Info */}
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 dark:text-white">{member.name}</div>
                        <div className="text-[10px] text-slate-400">{member.role} • {member.department || 'FOH'}</div>
                      </td>

                      {/* Base Salary */}
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-700 dark:text-slate-300">
                        ETB {pay.baseSalary.toLocaleString()}
                      </td>

                      {/* Scheduled Work Days */}
                      <td className="py-3 px-3 text-center font-bold text-slate-500">
                        {pay.scheduledWorkDays} days
                      </td>

                      {/* Daily Rate */}
                      <td className="py-3 px-3 text-right font-mono text-slate-500 text-[11px]">
                        ETB {pay.dailyWageRate}
                      </td>

                      {/* Hourly Rate */}
                      <td className="py-3 px-3 text-right font-mono text-slate-500 text-[11px]">
                        ETB {pay.hourlyWageRate}
                      </td>

                      {/* Days Worked */}
                      <td className="py-3 px-3 text-center">
                        <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded-lg font-black text-xs">
                          {pay.actualDaysWorked} days
                        </span>
                      </td>

                      {/* Total Hours Worked */}
                      <td className="py-3 px-3 text-center">
                        <span className="px-2.5 py-1 bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 rounded-lg font-black text-xs">
                          {pay.totalHoursWorked} hrs
                        </span>
                      </td>

                      {/* Gross Earned Salary */}
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                        ETB {pay.grossEarnedSalary.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>

                      {/* Bonus Input */}
                      <td className="py-3 px-3 text-center">
                        <input 
                          type="number" 
                          placeholder="0"
                          value={bonuses[member.id] || ''}
                          onChange={(e) => setBonuses({ ...bonuses, [member.id]: parseFloat(e.target.value) || 0 })}
                          className="w-16 text-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-1 px-1 font-mono text-emerald-600 font-bold"
                        />
                      </td>

                      {/* Deduction Input */}
                      <td className="py-3 px-3 text-center">
                        <input 
                          type="number" 
                          placeholder="0"
                          value={deductions[member.id] || ''}
                          onChange={(e) => setDeductions({ ...deductions, [member.id]: parseFloat(e.target.value) || 0 })}
                          className="w-16 text-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-1 px-1 font-mono text-rose-500 font-bold"
                        />
                      </td>

                      {/* Final Net Salary */}
                      <td className="py-3 px-3 text-right font-mono font-black text-sm text-emerald-600 dark:text-emerald-400">
                        ETB {pay.netPayableSalary.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>

                      {/* Payslip Print */}
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => setSelectedPayslipStaff(member)}
                          className="px-2.5 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl font-bold text-[10px] inline-flex items-center space-x-1 cursor-pointer transition-all shadow-sm"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Payslip</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* ADJUST TIME MODAL */}
      {timeModalStaff && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
                <Clock className="w-5 h-5 text-indigo-500" />
                <span>የአቴንዳንስ ሰዓት ማስተካከያ (Adjust Time)</span>
              </h3>
              <button onClick={() => setTimeModalStaff(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomTime} className="space-y-4 text-xs">
              <div>
                <p className="font-bold text-slate-800 dark:text-slate-200">{timeModalStaff.name}</p>
                <p className="text-slate-400 text-[11px]">{timeModalStaff.role} • Date: {selectedDate}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-black text-slate-400 uppercase text-[10px]">መግቢያ ሰዓት (Clock In)</label>
                  <input 
                    type="text" 
                    value={customClockIn}
                    onChange={(e) => setCustomClockIn(e.target.value)}
                    placeholder="08:00 AM"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 font-mono"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-black text-slate-400 uppercase text-[10px]">መውጫ ሰዓት (Clock Out)</label>
                  <input 
                    type="text" 
                    value={customClockOut}
                    onChange={(e) => setCustomClockOut(e.target.value)}
                    placeholder="05:00 PM"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-black text-slate-400 uppercase text-[10px]">ሁኔታ (Status)</label>
                <select 
                  value={customStatus} 
                  onChange={(e: any) => setCustomStatus(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 font-bold"
                >
                  <option value="Present">Present (ተገኝቷል)</option>
                  <option value="In Duty">In Duty (በሥራ ላይ)</option>
                  <option value="Late">Late (ዘግይቷል)</option>
                  <option value="Absent">Absent (ቀርቷል)</option>
                  <option value="Half Day">Half Day (እሩብ/ግማሽ ቀን)</option>
                  <option value="Rest Day">Rest Day (እረፍት)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-black text-slate-400 uppercase text-[10px]">ማስታወሻ (Note)</label>
                <input 
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="e.g., Approved shift extension..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                />
              </div>

              <div className="pt-3 flex justify-end space-x-2">
                <button 
                  type="button" 
                  onClick={() => setTimeModalStaff(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl shadow-md shadow-emerald-500/20"
                >
                  Save Attendance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINT PAYSLIP MODAL */}
      {selectedPayslipStaff && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-lg w-full p-8 space-y-6 shadow-2xl border border-slate-200 relative">
            
            <button 
              onClick={() => setSelectedPayslipStaff(null)} 
              className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-800 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Official Payslip Content */}
            <div className="space-y-4 print:p-0">
              <div className="text-center border-b pb-4 space-y-1">
                <h2 className="text-xl font-black text-slate-900 tracking-wider uppercase">Care Land Digital Restaurant</h2>
                <p className="text-xs text-slate-500 font-semibold">Official Monthly Salary Payslip (የደሞዝ ፎርም)</p>
                <span className="inline-block px-3 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-700 mt-1">
                  Month: {selectedMonth}
                </span>
              </div>

              {/* Employee & Pay Info */}
              {(() => {
                const pay = getEmployeeMonthlyPayroll(selectedPayslipStaff);
                return (
                  <div className="space-y-4 text-xs">
                    <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200/60">
                      <div>
                        <span className="text-[10px] text-slate-400 font-black uppercase block">Employee Name</span>
                        <span className="font-extrabold text-sm text-slate-900">{selectedPayslipStaff.name}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-black uppercase block">Role & Dept</span>
                        <span className="font-bold text-slate-800">{selectedPayslipStaff.role} ({selectedPayslipStaff.department || 'FOH'})</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-black uppercase block">Shift Hours</span>
                        <span className="font-mono font-bold text-slate-700">{selectedPayslipStaff.workingHours || '08:00 AM - 05:00 PM'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-black uppercase block">Account Email</span>
                        <span className="font-mono text-slate-600">{selectedPayslipStaff.email}</span>
                      </div>
                    </div>

                    {/* Wage Breakdown List */}
                    <div className="space-y-2 border-t border-b py-3">
                      <div className="flex justify-between text-slate-600">
                        <span>Base Monthly Salary:</span>
                        <span className="font-mono font-bold">ETB {pay.baseSalary.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Scheduled Work Days:</span>
                        <span className="font-bold">{pay.scheduledWorkDays} days</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Daily Rate (Base / Days):</span>
                        <span className="font-mono">ETB {pay.dailyWageRate.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Hourly Rate:</span>
                        <span className="font-mono">ETB {pay.hourlyWageRate.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-emerald-700 font-bold bg-emerald-50 p-2 rounded-xl">
                        <span>Actual Days Worked ({pay.actualDaysWorked} days / {pay.totalHoursWorked} hrs):</span>
                        <span className="font-mono">ETB {pay.grossEarnedSalary.toFixed(2)}</span>
                      </div>
                      {pay.bonus > 0 && (
                        <div className="flex justify-between text-emerald-600 font-semibold">
                          <span>+ Allowance / Bonus:</span>
                          <span className="font-mono">+ ETB {pay.bonus.toFixed(2)}</span>
                        </div>
                      )}
                      {pay.deduction > 0 && (
                        <div className="flex justify-between text-rose-500 font-semibold">
                          <span>- Penalty / Deductions:</span>
                          <span className="font-mono">- ETB {pay.deduction.toFixed(2)}</span>
                        </div>
                      )}
                    </div>

                    {/* Total Net Payable */}
                    <div className="flex justify-between items-center bg-slate-900 text-white p-4 rounded-2xl">
                      <div>
                        <p className="text-[10px] uppercase font-black tracking-widest text-emerald-400">Net Payable Salary</p>
                        <p className="text-xs text-slate-400">የሚከፈል የተጣራ ደሞዝ</p>
                      </div>
                      <p className="font-mono font-black text-xl text-emerald-400">
                        ETB {pay.netPayableSalary.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>

                    {/* Signature lines */}
                    <div className="pt-6 grid grid-cols-2 gap-6 text-[10px] text-slate-400 border-t">
                      <div className="border-t border-dashed pt-2">
                        <span>Prepared By (HR Admin) Signature</span>
                      </div>
                      <div className="border-t border-dashed pt-2">
                        <span>Employee Signature</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Print Action button */}
            <div className="pt-2 flex justify-end space-x-2">
              <button 
                onClick={() => setSelectedPayslipStaff(null)} 
                className="px-4 py-2 border rounded-xl font-bold text-xs"
              >
                Close
              </button>
              <button 
                onClick={() => window.print()} 
                className="px-5 py-2 bg-indigo-600 text-white rounded-xl font-bold text-xs flex items-center space-x-2 shadow-md"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Payslip</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
