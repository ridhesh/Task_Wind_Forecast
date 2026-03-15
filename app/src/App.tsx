import { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format, parseISO, startOfDay } from 'date-fns';
import { Calendar, Clock, Wind } from 'lucide-react';
import dataJson from './data.json';
import './index.css';

// Types
type ActualData = { startTime: string; generation: number };
type ForecastData = { publishTime: string; startTime: string; generation: number; horizon_hours: number };

const actuals: ActualData[] = dataJson.actuals;
const forecasts: ForecastData[] = dataJson.forecasts;

function App() {
  const defaultStart = "2024-01-24T00:00:00Z";
  const defaultEnd = "2024-01-25T00:00:00Z";

  const [dateStart, setDateStart] = useState<string>(startOfDay(parseISO(defaultStart)).toISOString().split('T')[0]);
  const [timeStart, setTimeStart] = useState<string>("08:00");
  const [dateEnd, setDateEnd] = useState<string>(startOfDay(parseISO(defaultEnd)).toISOString().split('T')[0]);
  const [timeEnd, setTimeEnd] = useState<string>("08:00");
  const [horizon, setHorizon] = useState<number>(4);

  const startTimestamp = useMemo(() => new Date(`${dateStart}T${timeStart}:00Z`).getTime(), [dateStart, timeStart]);
  const endTimestamp = useMemo(() => new Date(`${dateEnd}T${timeEnd}:00Z`).getTime(), [dateEnd, timeEnd]);

  const chartData = useMemo(() => {
    // 1. Filter actuals within the selected time window
    const filteredActuals = actuals.filter(a => {
      const t = new Date(a.startTime).getTime();
      return t >= startTimestamp && t <= endTimestamp;
    });

    // 2. For each target time, find the best forecast matching horizon
    const targetSet = new Set(filteredActuals.map(a => a.startTime));
    const relevantForecasts = forecasts.filter(f => {
      return targetSet.has(f.startTime) && f.horizon_hours >= horizon;
    });

    // Group by target time to find the LATEST forecast (minimum horizon that is >= selected horizon)
    const forecastMap = new Map<string, number>();
    const forecastHorizonMap = new Map<string, number>();

    for (const f of relevantForecasts) {
      if (!forecastMap.has(f.startTime) || f.horizon_hours < forecastHorizonMap.get(f.startTime)!) {
        forecastMap.set(f.startTime, f.generation);
        forecastHorizonMap.set(f.startTime, f.horizon_hours);
      }
    }

    // 3. Assemble final data sequence
    return filteredActuals.map(a => {
      const timeDate = new Date(a.startTime);
      return {
        timestamp: timeDate.getTime(),
        timeLabel: format(timeDate, 'HH:mm\ndd/MM/yy'),
        Actual: a.generation,
        Forecast: forecastMap.get(a.startTime) ?? null
      };
    }).sort((a, b) => a.timestamp - b.timestamp);

  }, [startTimestamp, endTimestamp, horizon]);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 p-6 md:p-12 font-sans overflow-x-hidden selection:bg-blue-500/30">

      {/* Background glowing effects */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-600/20 blur-[120px]" />
        <div className="absolute top-[60%] -right-[10%] w-[40%] h-[40%] rounded-full bg-emerald-600/20 blur-[120px]" />
      </div>

      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex items-center gap-4 border-b border-white/10 pb-6">
          <div className="p-3 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
            <Wind className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Wind Power Forecast
            </h1>
            <p className="text-neutral-400 text-sm mt-1">National-level wind power generation in the UK</p>
          </div>
        </header>

        {/* Controls */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Start Time Control */}
          <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md hover:bg-white/10 transition-colors shadow-2xl shadow-black/50">
            <label className="text-sm font-medium text-neutral-300 flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-blue-400" /> Start Time (UTC)
            </label>
            <div className="flex gap-2">
              <input
                type="date"
                value={dateStart}
                onChange={e => setDateStart(e.target.value)}
                className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm w-full outline-none focus:border-blue-500 transition-all focus:ring-1 focus:ring-blue-500"
              />
              <input
                type="time"
                value={timeStart}
                onChange={e => setTimeStart(e.target.value)}
                className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm w-24 outline-none focus:border-blue-500 transition-all focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* End Time Control */}
          <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md hover:bg-white/10 transition-colors shadow-2xl shadow-black/50">
            <label className="text-sm font-medium text-neutral-300 flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-blue-400" /> End Time (UTC)
            </label>
            <div className="flex gap-2">
              <input
                type="date"
                value={dateEnd}
                onChange={e => setDateEnd(e.target.value)}
                className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm w-full outline-none focus:border-blue-500 transition-all focus:ring-1 focus:ring-blue-500"
              />
              <input
                type="time"
                value={timeEnd}
                onChange={e => setTimeEnd(e.target.value)}
                className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm w-24 outline-none focus:border-blue-500 transition-all focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Horizon Slider Control */}
          <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md hover:bg-white/10 transition-colors shadow-2xl shadow-black/50 flex flex-col justify-center">
            <div className="flex justify-between items-center mb-4">
              <label className="text-sm font-medium text-neutral-300 flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-400" /> Forecast Horizon
              </label>
              <span className="font-mono text-emerald-400 font-bold bg-emerald-400/10 px-2 py-1 rounded text-sm">
                {horizon}h
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={48}
              step={0.5}
              value={horizon}
              onChange={e => setHorizon(parseFloat(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer h-2 bg-black/50 rounded-lg appearance-none"
            />
            <div className="flex justify-between text-xs text-neutral-500 mt-2 font-mono">
              <span>0h</span>
              <span>24h</span>
              <span>48h</span>
            </div>
          </div>
        </section>

        {/* Chart Window */}
        <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-2xl shadow-black/50 mt-8 relative group">

          <div className="absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10 pointer-events-none group-hover:ring-white/20 transition-all duration-500" />

          <div className="w-full h-[500px]">
            {chartData.length === 0 ? (
              <div className="w-full h-full flex flex-col items-center justify-center text-neutral-500">
                <Wind className="w-12 h-12 mb-4 opacity-20" />
                <p>No data available for the selected time range.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" vertical={false} />
                  <XAxis
                    dataKey="timeLabel"
                    tick={{ fill: '#888', fontSize: 12 }}
                    tickMargin={12}
                    axisLine={{ stroke: '#ffffff20' }}
                    tickLine={{ stroke: '#ffffff20' }}
                    minTickGap={40}
                  />
                  <YAxis
                    tick={{ fill: '#888', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={12}
                    tickFormatter={(val: number) => `${val / 1000}k`}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(10, 10, 15, 0.9)',
                      borderColor: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '12px',
                      boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
                      backdropFilter: 'blur(10px)',
                      color: '#fff',
                      padding: '12px 16px'
                    }}
                    labelStyle={{ color: '#888', marginBottom: '8px', fontSize: '13px' }}
                    formatter={(value: any) => [`${value?.toLocaleString?.() ?? value} MW`]}
                  />
                  <Legend
                    verticalAlign="top"
                    height={40}
                    iconType="circle"
                    wrapperStyle={{ fontSize: '14px', paddingBottom: '20px' }}
                  />
                  <Line
                    name="Actual Generation"
                    type="monotone"
                    dataKey="Actual"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 6, fill: "#3b82f6", stroke: "#000", strokeWidth: 2 }}
                    animationDuration={1500}
                    animationEasing="ease-out"
                  />
                  <Line
                    name="Forecasted Generation"
                    type="monotone"
                    dataKey="Forecast"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 6, fill: "#10b981", stroke: "#000", strokeWidth: 2 }}
                    connectNulls
                    animationDuration={1500}
                    animationEasing="ease-out"
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="absolute bottom-4 right-8 text-xs text-neutral-600 font-mono">
            Powered by Elexon BMRS API
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
