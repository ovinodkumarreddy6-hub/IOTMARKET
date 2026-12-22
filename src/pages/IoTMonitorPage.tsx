import { useEffect, useState } from 'react';
import { Activity, Plus, RefreshCw, Trash2 } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ActivityLog, IoTAlert, IoTDevice } from '../types';

export function IoTMonitorPage() {
  const [devices, setDevices] = useState<IoTDevice[]>([]);
  const [alerts, setAlerts] = useState<IoTAlert[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [ticking, setTicking] = useState(false);
  const [error, setError] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newId, setNewId] = useState('');
  const [newName, setNewName] = useState('');
  const [newBoard, setNewBoard] = useState<'ESP32' | 'ESP8266' | 'Arduino'>('ESP32');
  const [newLocation, setNewLocation] = useState('');
  const [newTempLimit, setNewTempLimit] = useState(30);
  const [newHumLimit, setNewHumLimit] = useState(70);
  const [newAirLimit, setNewAirLimit] = useState(750);

  const loadDevices = async () => {
    try {
      const res = await fetch('/api/iot/devices');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load IoT devices.');
      const list = Array.isArray(data.devices) ? data.devices : [];
      setDevices(list);
      setAlerts(Array.isArray(data.alerts) ? data.alerts : []);
      setActivityLogs(Array.isArray(data.activityLogs) ? data.activityLogs : []);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].deviceId);
      }
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach IoT hub.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDevices();
    const interval = setInterval(loadDevices, 8000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSimulateTick = async () => {
    setTicking(true);
    try {
      const res = await fetch('/api/iot/simulate-tick', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setDevices(data.devices || []);
        setAlerts(data.alerts || []);
        if (Array.isArray(data.activityLogs)) setActivityLogs(data.activityLogs);
      }
    } finally {
      setTicking(false);
    }
  };

  const handleAddDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/iot/devices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId: newId.trim(),
        name: newName.trim(),
        boardType: newBoard,
        location: newLocation.trim() || 'Remote Zone',
        tempLimitHigh: Number(newTempLimit),
        humidityLimitHigh: Number(newHumLimit),
        airQualityLimitHigh: Number(newAirLimit),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not add device.');
      return;
    }
    setShowAdd(false);
    setNewId('');
    setNewName('');
    setNewLocation('');
    await loadDevices();
    setSelectedId(data.device.deviceId);
  };

  const handleToggleOnline = async (device: IoTDevice) => {
    const nextStatus = device.status === 'offline' ? 'online' : 'offline';
    const res = await fetch(`/api/iot/devices/${device.deviceId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) await loadDevices();
  };

  const handleUpdateLimits = async (
    device: IoTDevice,
    tempLimitHigh: number,
    humidityLimitHigh: number,
    airQualityLimitHigh: number
  ) => {
    const res = await fetch(`/api/iot/devices/${device.deviceId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tempLimitHigh, humidityLimitHigh, airQualityLimitHigh }),
    });
    if (res.ok) await loadDevices();
  };

  const handleDeleteDevice = async (deviceId: string) => {
    const res = await fetch(`/api/iot/devices/${deviceId}`, { method: 'DELETE' });
    if (res.ok) {
      if (selectedId === deviceId) setSelectedId('');
      await loadDevices();
    }
  };

  const selected = devices.find((d) => d.deviceId === selectedId) || devices[0] || null;
  const onlineCount = devices.filter((d) => d.status !== 'offline').length;
  const warningCount = devices.filter((d) => d.status === 'warning').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#071124] tracking-tight mb-1">
            NEXORA IoT Monitoring Lab
          </h1>
          <p className="text-sm text-[#64748B]">
            Real-time ESP32, ESP8266, and Arduino multi-sensor telemetry: temperature, humidity, air quality PPM, ultrasonic distance, gas, and motion.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleSimulateTick}
            disabled={ticking}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#071124] border border-[#CBD5E1] bg-white rounded-lg hover:bg-[#F8FAFC] whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${ticking ? 'animate-spin' : ''}`} aria-hidden="true" />
            Sample Reading
          </button>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Connect Device
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
          {error}
        </div>
      )}

      {showAdd && (
        <form onSubmit={handleAddDevice} className="bg-white border border-[#DCE4F0] rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">Device ID</label>
            <input
              type="text"
              value={newId}
              onChange={(e) => setNewId(e.target.value)}
              placeholder="esp32-lab-05"
              className="w-full px-3 py-2 text-xs font-mono border border-[#CBD5E1] rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">Name</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Cleanroom Air Node"
              className="w-full px-3 py-2 text-xs border border-[#CBD5E1] rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">Controller</label>
            <select
              value={newBoard}
              onChange={(e) => setNewBoard(e.target.value as typeof newBoard)}
              className="w-full px-3 py-2 text-xs border border-[#CBD5E1] rounded-lg bg-white"
            >
              <option value="ESP32">ESP32</option>
              <option value="ESP8266">ESP8266</option>
              <option value="Arduino">Arduino</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">Location</label>
            <input
              type="text"
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              placeholder="Lab Bench 3"
              className="w-full px-3 py-2 text-xs border border-[#CBD5E1] rounded-lg"
            />
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <div>
              <label className="block text-[10px] font-medium text-[#334155] mb-1">°C Max</label>
              <input type="number" value={newTempLimit} onChange={(e) => setNewTempLimit(Number(e.target.value))} className="w-full px-2 py-2 text-xs font-mono border border-[#CBD5E1] rounded-lg" />
            </div>
            <div>
              <label className="block text-[10px] font-medium text-[#334155] mb-1">RH %</label>
              <input type="number" value={newHumLimit} onChange={(e) => setNewHumLimit(Number(e.target.value))} className="w-full px-2 py-2 text-xs font-mono border border-[#CBD5E1] rounded-lg" />
            </div>
            <div>
              <label className="block text-[10px] font-medium text-[#334155] mb-1">PPM</label>
              <input type="number" value={newAirLimit} onChange={(e) => setNewAirLimit(Number(e.target.value))} className="w-full px-2 py-2 text-xs font-mono border border-[#CBD5E1] rounded-lg" />
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-white bg-[#071124] rounded-lg hover:bg-[#2563EB] h-[34px]"
          >
            Register
          </button>
        </form>
      )}

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DCE4F0] rounded-xl p-5">
          <p className="text-xs text-[#64748B] mb-1">Connected Nodes</p>
          <p className="font-mono text-2xl font-bold text-[#071124] tabular-nums">{devices.length}</p>
        </div>
        <div className="bg-white border border-[#DCE4F0] rounded-xl p-5">
          <p className="text-xs text-[#64748B] mb-1">Online</p>
          <p className="font-mono text-2xl font-bold text-[#16A34A] tabular-nums">{onlineCount}</p>
        </div>
        <div className="bg-white border border-[#DCE4F0] rounded-xl p-5">
          <p className="text-xs text-[#64748B] mb-1">Threshold Alerts</p>
          <p className="font-mono text-2xl font-bold text-[#D97706] tabular-nums">{warningCount}</p>
        </div>
        <div className="bg-white border border-[#DCE4F0] rounded-xl p-5">
          <p className="text-xs text-[#64748B] mb-1">Ingest Endpoint</p>
          <p className="font-mono text-xs font-semibold text-[#071124] mt-2 truncate">POST /api/iot/ingest</p>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-[#DCE4F0] rounded-xl p-10 text-sm text-[#64748B]">
          Loading connected devices...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Device List */}
          <div className="lg:col-span-4 space-y-3">
            {devices.map((device) => {
              const active = selected?.deviceId === device.deviceId;
              const statusColor =
                device.status === 'warning'
                  ? 'text-[#D97706]'
                  : device.status === 'offline'
                  ? 'text-[#DC2626]'
                  : 'text-[#16A34A]';
              return (
                <button
                  key={device.deviceId}
                  type="button"
                  onClick={() => setSelectedId(device.deviceId)}
                  className={`w-full text-left p-5 rounded-xl border transition-colors ${
                    active
                      ? 'bg-white border-[#2563EB] shadow-sm'
                      : 'bg-white border-[#DCE4F0] hover:border-[#CBD5E1]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-semibold text-[#071124] truncate">{device.name}</span>
                    <span className={`text-xs font-semibold capitalize ${statusColor}`}>
                      {device.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] mb-3">
                    {device.boardType} · {device.location}
                  </p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-xs tabular-nums text-[#334155]">
                    <span>{device.temperature.toFixed(1)}°C</span>
                    <span>{device.humidity.toFixed(1)}% RH</span>
                    <span>{Math.round(device.airQualityPpm ?? 0)} PPM</span>
                    <span>{Math.round(device.distanceCm ?? 0)} cm</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Device Charts & Controls */}
          <div className="lg:col-span-8 space-y-6">
            {selected && (
              <div className="bg-white border border-[#DCE4F0] rounded-xl p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F1F5F9]">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#071124]">{selected.name}</h2>
                    <p className="text-xs text-[#64748B] font-mono">
                      {selected.deviceId} · {selected.boardType} · {selected.voltage.toFixed(2)}V · {selected.signalRssi} dBm
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleOnline(selected)}
                      className="px-3 py-1.5 text-xs font-medium border border-[#CBD5E1] rounded-lg hover:bg-[#F8FAFC]"
                    >
                      Set {selected.status === 'offline' ? 'Online' : 'Offline'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteDevice(selected.deviceId)}
                      aria-label="Remove device"
                      className="p-1.5 text-[#94A3B8] hover:text-[#DC2626] rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Live Multi-Sensor Snapshots */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-[#F4F7FB] rounded-lg">
                    <p className="text-[#64748B] mb-0.5">Air Quality</p>
                    <p className="font-mono text-sm font-bold text-[#071124] tabular-nums">
                      {Math.round(selected.airQualityPpm ?? 0)} PPM
                    </p>
                  </div>
                  <div className="p-3 bg-[#F4F7FB] rounded-lg">
                    <p className="text-[#64748B] mb-0.5">Ultrasonic Dist.</p>
                    <p className="font-mono text-sm font-bold text-[#071124] tabular-nums">
                      {(selected.distanceCm ?? 0).toFixed(1)} cm
                    </p>
                  </div>
                  <div className="p-3 bg-[#F4F7FB] rounded-lg">
                    <p className="text-[#64748B] mb-0.5">Gas Level</p>
                    <p className="font-mono text-sm font-bold text-[#071124] tabular-nums">
                      {Math.round(selected.gasPpm ?? 0)} PPM
                    </p>
                  </div>
                  <div className="p-3 bg-[#F4F7FB] rounded-lg">
                    <p className="text-[#64748B] mb-0.5">PIR Motion</p>
                    <p className={`font-mono text-sm font-bold ${selected.motionDetected ? 'text-[#D97706]' : 'text-[#16A34A]'}`}>
                      {selected.motionDetected ? 'Detected' : 'Clear'}
                    </p>
                  </div>
                </div>

                {/* Live Temperature Chart */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-semibold text-[#334155]">Temperature (°C) vs limit ({selected.tempLimitHigh}°C)</h3>
                    <span className="font-mono text-sm font-bold text-[#071124] tabular-nums">
                      {selected.temperature.toFixed(1)}°C
                    </span>
                  </div>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={selected.history}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748B' }} />
                        <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#64748B' }} />
                        <Tooltip />
                        <ReferenceLine y={selected.tempLimitHigh} stroke="#DC2626" strokeDasharray="4 4" />
                        <Line type="monotone" dataKey="temperature" stroke="#2563EB" strokeWidth={2} dot={{ r: 2 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Live Humidity Chart */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-semibold text-[#334155]">Relative Humidity (%) vs limit ({selected.humidityLimitHigh}%)</h3>
                    <span className="font-mono text-sm font-bold text-[#071124] tabular-nums">
                      {selected.humidity.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-40 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={selected.history}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748B' }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                        <Tooltip />
                        <ReferenceLine y={selected.humidityLimitHigh} stroke="#D97706" strokeDasharray="4 4" />
                        <Line type="monotone" dataKey="humidity" stroke="#16A34A" strokeWidth={2} dot={{ r: 2 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Live Air Quality PPM Chart */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-semibold text-[#334155]">
                      Air Quality (PPM) vs limit ({selected.airQualityLimitHigh ?? 750} PPM)
                    </h3>
                    <span className="font-mono text-sm font-bold text-[#071124] tabular-nums">
                      {Math.round(selected.airQualityPpm ?? 0)} PPM
                    </span>
                  </div>
                  <div className="h-40 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={selected.history}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748B' }} />
                        <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#64748B' }} />
                        <Tooltip />
                        <ReferenceLine y={selected.airQualityLimitHigh ?? 750} stroke="#0891B2" strokeDasharray="4 4" />
                        <Line type="monotone" dataKey="airQualityPpm" stroke="#06B6D4" strokeWidth={2} dot={{ r: 2 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Threshold Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#F1F5F9]">
                  <label className="text-xs text-[#475569] space-y-1">
                    <span>Temp limit ({selected.tempLimitHigh}°C)</span>
                    <input
                      type="range"
                      min={18}
                      max={45}
                      value={selected.tempLimitHigh}
                      onChange={(e) =>
                        handleUpdateLimits(
                          selected,
                          Number(e.target.value),
                          selected.humidityLimitHigh,
                          selected.airQualityLimitHigh ?? 750
                        )
                      }
                      className="w-full accent-[#2563EB]"
                    />
                  </label>
                  <label className="text-xs text-[#475569] space-y-1">
                    <span>Humidity limit ({selected.humidityLimitHigh}%)</span>
                    <input
                      type="range"
                      min={35}
                      max={95}
                      value={selected.humidityLimitHigh}
                      onChange={(e) =>
                        handleUpdateLimits(
                          selected,
                          selected.tempLimitHigh,
                          Number(e.target.value),
                          selected.airQualityLimitHigh ?? 750
                        )
                      }
                      className="w-full accent-[#16A34A]"
                    />
                  </label>
                  <label className="text-xs text-[#475569] space-y-1">
                    <span>Air Quality ({selected.airQualityLimitHigh ?? 750} PPM)</span>
                    <input
                      type="range"
                      min={300}
                      max={1500}
                      step={25}
                      value={selected.airQualityLimitHigh ?? 750}
                      onChange={(e) =>
                        handleUpdateLimits(
                          selected,
                          selected.tempLimitHigh,
                          selected.humidityLimitHigh,
                          Number(e.target.value)
                        )
                      }
                      className="w-full accent-[#06B6D4]"
                    />
                  </label>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Alerts Feed */}
              <div className="bg-white border border-[#DCE4F0] rounded-xl p-6">
                <h2 className="font-display text-base font-bold text-[#071124] mb-4">Active sensor alerts</h2>
                {alerts.length === 0 ? (
                  <p className="text-xs text-[#64748B]">All sensors operating within configured limits.</p>
                ) : (
                  <ul className="divide-y divide-[#F1F5F9]">
                    {alerts.slice(0, 6).map((alert) => (
                      <li key={alert.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                        <div>
                          <span className={`font-semibold uppercase mr-1.5 ${alert.severity === 'critical' ? 'text-[#DC2626]' : 'text-[#D97706]'}`}>
                            {alert.severity}
                          </span>
                          <span className="font-semibold text-[#071124]">{alert.deviceName}</span>
                          <p className="text-[#475569] mt-0.5">{alert.message}</p>
                        </div>
                        <span className="font-mono text-[10px] text-[#94A3B8] whitespace-nowrap">
                          {new Date(alert.timestamp).toLocaleTimeString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Activity Logs Feed */}
              <div className="bg-white border border-[#DCE4F0] rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold text-[#071124]">Device Activity Logs</h2>
                </div>
                {activityLogs.length === 0 ? (
                  <p className="text-xs text-[#64748B]">No recent telemetry events logged yet.</p>
                ) : (
                  <ul className="divide-y divide-[#F1F5F9]">
                    {activityLogs.slice(0, 6).map((log) => (
                      <li key={log.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                        <div>
                          <span className="font-mono font-semibold text-[#071124] mr-1.5">{log.source}</span>
                          <span className="text-[#475569]">{log.message}</span>
                        </div>
                        <span className="font-mono text-[10px] text-[#94A3B8] whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Firmware Payload Reference */}
            <div className="bg-[#060D1F] text-[#E2E8F0] rounded-xl p-5 border border-[#172544]">
              <h3 className="text-xs font-semibold text-white mb-2">ESP32 / ESP8266 / Arduino HTTP Ingestion Payload</h3>
              <pre className="font-mono text-xs overflow-x-auto leading-relaxed text-[#CBD5E1]">
{`POST /api/iot/ingest
Content-Type: application/json

{
  "deviceId": "esp32-devkit-01",
  "temperature": 24.8,
  "humidity": 51.2,
  "airQualityPpm": 412,
  "distanceCm": 38.4,
  "gasPpm": 185,
  "motionDetected": false,
  "voltage": 3.31,
  "signalRssi": -57
}`}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
