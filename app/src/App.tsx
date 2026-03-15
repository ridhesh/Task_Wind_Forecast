import { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format, parseISO, startOfDay } from 'date-fns';
import { Menu, X, Calendar, Clock, ChevronDown } from 'lucide-react';
import dataJson from './data.json';
import './index.css';

// Types
type ActualData = { startTime: string; generation: number };
type ForecastData = { publishTime: string; startTime: string; generation: number; horizon_hours: number };

const actuals: ActualData[] = dataJson.actuals;
const forecasts: ForecastData[] = dataJson.forecasts;

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Use early January data as per instructions
  const defaultStart = "2024-01-01T08:00:00Z";
  const defaultEnd = "2024-01-02T08:00:00Z";

  const [dateStart, setDateStart] = useState<string>(startOfDay(parseISO(defaultStart)).toISOString().split('T')[0]);
  const [timeStart, setTimeStart] = useState<string>("08:00");
  const [dateEnd, setDateEnd] = useState<string>(startOfDay(parseISO(defaultEnd)).toISOString().split('T')[0]);
  const [timeEnd, setTimeEnd] = useState<string>("08:00");
  const [horizon, setHorizon] = useState<number>(4);

  const startTimestamp = new Date(`${dateStart}T${timeStart}:00Z`).getTime();
  const endTimestamp = new Date(`${dateEnd}T${timeEnd}:00Z`).getTime();

  const chartData = useMemo(() => {
    // Filter actuals based on selected time range
    const filteredActuals = actuals.filter(a => {
      const t = new Date(a.startTime).getTime();
      return t >= startTimestamp && t <= endTimestamp;
    });

    // Match each actual with its best forecast
    const data = filteredActuals.map(actual => {
      const targetTimeStr = actual.startTime; // e.g. "2024-01-01 00:00:00+00:00"

      // Format as UTC manually since targetTimeStr has explicit UTC offset
      const d = new Date(targetTimeStr);
      const timeLabel = `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} ${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${String(d.getUTCFullYear()).slice(-2)}`;

      const point: any = {
        time: targetTimeStr,
        timeLabel: timeLabel,
        Actual: actual.generation
      };

      // Find best forecast for this time with at least 'horizon' hours look-ahead
      const eligible = forecasts.filter(f =>
        f.startTime === targetTimeStr && f.horizon_hours >= horizon
      );

      if (eligible.length > 0) {
        // Get the one with the smallest horizon that is still >= horizon (latest forecast)
        point.Forecast = eligible.sort((a, b) => a.horizon_hours - b.horizon_hours)[0].generation;
      } else {
        point.Forecast = null;
      }
      return point;
    });

    return data.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
  }, [actuals, forecasts, startTimestamp, endTimestamp, horizon]);

  const handleStartChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valet = e.target.value; // YYYY-MM-DDTHH:mm
    if (!valet) return;
    const [d, t] = valet.split('T');
    setDateStart(d);
    setTimeStart(t);
  };

  const handleEndChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valet = e.target.value;
    if (!valet) return;
    const [d, t] = valet.split('T');
    setDateEnd(d);
    setTimeEnd(t);
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-gray-900 overflow-hidden">
      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* Sidebar - Responsive */}
      <div className={`
        fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-200 z-50 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0
        ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <Menu size={24} />
          </div>
          <div>
            <h1 className="font-bold text-slate-800 text-lg leading-tight">WindPower</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Analytics Dashboard</p>
          </div>
        </div>

        <div className="flex-1 p-6 overflow-y-auto">
          <div className="space-y-8">
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Main Menu</div>
              <div className="space-y-1">
                <div className="flex items-center gap-3 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg font-semibold text-sm cursor-pointer group transition-all">
                  <Clock size={18} />
                  <span>Forecast Monitor</span>
                  <div className="ml-auto w-1.5 h-1.5 bg-blue-600 rounded-full" />
                </div>
                <div className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:bg-slate-50 rounded-lg text-sm cursor-pointer transition-all">
                  <Calendar size={18} />
                  <span>Historical Data</span>
                </div>
              </div>
            </div>

            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Resources</div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-slate-700 font-bold text-sm">
                    <ChevronDown size={14} className="text-slate-400" />
                    <span>Datasets</span>
                  </div>
                  <div className="ml-6 space-y-2 border-l border-slate-100 pl-4">
                    <div className="text-slate-500 text-[13px] hover:text-blue-600 cursor-pointer transition-colors">Actual Generation</div>
                    <div className="text-slate-500 text-[13px] hover:text-blue-600 cursor-pointer transition-colors">Wind Forecasts</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:bg-slate-50 rounded-lg text-sm cursor-pointer transition-all">
                  <span>Application</span>
                </div>
                <div className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:bg-slate-50 rounded-lg text-sm cursor-pointer transition-all">
                  <span>Analysis</span>
                </div>
                <div className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:bg-slate-50 rounded-lg text-sm cursor-pointer transition-all">
                  <span>Submission</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-100">
          <div className="bg-slate-900 rounded-xl p-4 text-white">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-semibold">Live Data Stream</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-slate-50 overflow-y-auto flex flex-col h-full relative">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <Menu size={20} />
            </div>
            <span className="font-bold text-slate-800">WindForecast</span>
          </div>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Controls Bar */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-end gap-6 p-6 lg:p-10 bg-white border-b border-slate-200 shadow-sm z-30">
          <div className="w-full lg:w-72 shrink-0">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5">Start Time (UTC)</label>
            <div className="relative group">
              <input
                type="datetime-local"
                value={`${dateStart}T${timeStart}`}
                onChange={handleStartChange}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none cursor-pointer"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-blue-500 transition-colors">
                <Calendar size={18} />
              </div>
            </div>
          </div>

          <div className="w-full lg:w-auto flex-1 max-w-sm">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">End Time (UTC)</label>
            <div className="relative group">
              <input
                type="datetime-local"
                value={`${dateEnd}T${timeEnd}`}
                onChange={handleEndChange}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none cursor-pointer"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-blue-500 transition-colors">
                <Calendar size={18} />
              </div>
            </div>
          </div>

          <div className="w-full lg:flex-1">
            <div className="flex justify-between mb-2.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Forecast Horizon</label>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">{horizon}h</span>
            </div>
            <div className="relative py-2">
              <input
                type="range"
                min={0}
                max={48}
                step={0.5}
                value={horizon}
                onChange={e => setHorizon(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Chart Window */}
        <div className="flex-1 p-4 lg:p-10 bg-slate-50 overflow-hidden flex flex-col">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 lg:p-8 flex-1 flex flex-col">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Generation Overview</h2>
                <p className="text-sm text-slate-500">Actual vs Forecasted Wind Power Generation</p>
              </div>
              <div className="flex items-center gap-6 text-[11px] font-bold">
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-600 shadow-sm" />
                  <span className="text-slate-600 tracking-wide uppercase">Actual</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm" />
                  <span className="text-slate-600 tracking-wide uppercase">Forecast</span>
                </div>
              </div>
            </div>

            <div className="flex-1 min-h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 20, right: 30, left: 40, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="timeLabel"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickMargin={12}
                    minTickGap={60}
                    axisLine={{ stroke: '#e2e8f0' }}
                    label={{ value: 'Target Time End (UTC)', position: 'bottom', offset: 0, fontSize: 13, fill: '#475569', fontWeight: 500 }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickMargin={8}
                    axisLine={{ stroke: '#e2e8f0' }}
                    label={{ value: 'Power (MW)', angle: -90, position: 'insideLeft', offset: -10, fontSize: 13, fill: '#475569', fontWeight: 500 }}
                    tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                    itemStyle={{ fontSize: '12px', fontWeight: 600 }}
                    labelStyle={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}
                  />
                  <Legend verticalAlign="top" align="center" iconType="circle" wrapperStyle={{ paddingBottom: '30px', fontSize: '13px', fontWeight: 500 }} />
                  <Line
                    name="Actual Generation"
                    type="monotone"
                    dataKey="Actual"
                    stroke="#2563eb"
                    strokeWidth={4}
                    dot={false}
                    animationDuration={1000}
                  />
                  <Line
                    name="Forecasted Generation"
                    type="monotone"
                    dataKey="Forecast"
                    stroke="#10b981"
                    strokeWidth={4}
                    strokeDasharray="8 4"
                    dot={false}
                    connectNulls={true}
                    animationDuration={1000}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="text-center text-xs font-bold text-slate-400 uppercase tracking-[0.2em] py-8">
            Figure 1: Sample UI Output
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
