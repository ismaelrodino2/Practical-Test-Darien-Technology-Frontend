// Admin dashboard page with real-time IoT telemetry (Bonus)

'use client';

import { useEffect, useMemo, useState } from 'react';
import { apiClient } from '@/lib/api';
import type { TelemetryData, Space, ApiError } from '@/types';
import ErrorAlert from '@/components/ErrorAlert';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Activity, Thermometer, Droplet, Eye, Volume2, Users, Wind, Zap } from 'lucide-react';

const WS_BASE_URL =
  process.env.NEXT_PUBLIC_WS_BASE_URL || 'ws://localhost:3009/telemetry';
const API_KEY = process.env.NEXT_PUBLIC_API_KEY || '';

export default function AdminDashboardPage() {
  const [telemetryMap, setTelemetryMap] = useState<Record<string, TelemetryData>>({});
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [loadingSpaces, setLoadingSpaces] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>('');
  const [connectionStatus, setConnectionStatus] =
    useState<'connecting' | 'open' | 'error'>('connecting');

  const fetchSpaces = async () => {
    try {
      setError(null);
      const spacesData = await apiClient.getSpaces();
      setSpaces(spacesData);
    } catch (err: any) {
      setError(err);
    } finally {
      setLoadingSpaces(false);
    }
  };

  useEffect(() => {
    fetchSpaces();
  }, []);

  useEffect(() => {
    setTelemetryMap({});
    setConnectionStatus('connecting');
    setError(null);

    const params = new URLSearchParams();
    if (selectedSpaceId) {
      params.set('spaceId', selectedSpaceId);
    }
    if (API_KEY) {
      params.set('x-api-key', API_KEY);
    }

    const wsUrl = `${WS_BASE_URL}${params.size ? `?${params.toString()}` : ''}`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      setConnectionStatus('open');
    };

    socket.onmessage = (event) => {
      try {
        const rawData = JSON.parse(event.data);
        console.log("aaaa", event.data);
        
        // Map the incoming data format to TelemetryData
        // If spaceId is not in payload, use selectedSpaceId, first available space, or 'unknown'
        const spaceId = rawData.spaceId || rawData.espacio_id || selectedSpaceId || (spaces.length > 0 ? spaces[0].id : 'unknown');
        
        const payload: TelemetryData = {
          spaceId: spaceId,
          timestamp: rawData.ts || rawData.timestamp || new Date().toISOString(),
          temperature: rawData.temp_c ? rawData.temp_c : rawData.temperature,
          humidity: rawData.humidity_pct ? rawData.humidity_pct : rawData.humidity,
          occupancy: rawData.occupancy ? (typeof rawData.occupancy === 'boolean' ? rawData.occupancy : rawData.occupancy) : rawData.ocupacion,
          luminosity: rawData.luminosidad ? rawData.luminosidad : rawData.luminosity,
          noise: rawData.ruido ? rawData.ruido : rawData.noise,
          co2: rawData.co2_ppm ? rawData.co2_ppm : rawData.co2,
          power: rawData.power_w ? rawData.power_w : rawData.power,
        };
        
        setTelemetryMap((prev) => ({
          ...prev,
          [payload.spaceId]: payload,
        }));
      } catch (parseError) {
        console.error('Error parsing telemetry payload', parseError);
      }
    };

    socket.onerror = () => {
      setConnectionStatus('error');
      setError({
        message: 'Conexión en tiempo real inestable. Intentando reconectar...',
      });
    };

    socket.onclose = () => {
      if (connectionStatus === 'connecting') {
        setConnectionStatus('error');
      }
    };

    return () => {
      socket.close();
    };
  }, [selectedSpaceId, spaces]);

  const telemetry = useMemo(
    () =>
      Object.values(telemetryMap).sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ),
    [telemetryMap]
  );

  const getSpaceName = (spaceId: string) => {
    const space = spaces.find((s) => s.id === spaceId);
    return space?.name || spaceId;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('es-ES');
  };

  if (loadingSpaces) {
    return (
      <div className="container mx-auto px-4 py-8">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard de Administración</h1>
        <p className="text-gray-600">
          Telemetría en tiempo real de los dispositivos IoT en los espacios
        </p>
      </div>

      <ErrorAlert error={error} />

      <div className="flex items-center justify-between mb-4 text-sm">
        <span className="text-gray-600">Estado de la conexión:</span>
        <span
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${
            connectionStatus === 'open'
              ? 'bg-green-100 text-green-700'
              : connectionStatus === 'connecting'
              ? 'bg-yellow-100 text-yellow-700'
              : 'bg-red-100 text-red-700'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              connectionStatus === 'open'
                ? 'bg-green-500'
                : connectionStatus === 'connecting'
                ? 'bg-yellow-500'
                : 'bg-red-500'
            }`}
          />
          {connectionStatus === 'open'
            ? 'Conectado'
            : connectionStatus === 'connecting'
            ? 'Conectando...'
            : 'Desconectado'}
        </span>
      </div>

      {/* Filter by space */}
      <div className="mb-6">
        <label htmlFor="space-filter" className="block text-sm font-medium text-gray-700 mb-2">
          Filtrar por espacio
        </label>
        <select
          id="space-filter"
          value={selectedSpaceId}
          onChange={(e) => setSelectedSpaceId(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Todos los espacios</option>
          {spaces.map((space) => (
            <option key={space.id} value={space.id}>
              {space.name}
            </option>
          ))}
        </select>
      </div>

      {telemetry.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {telemetry.map((data, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-md p-6 border border-gray-200"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {getSpaceName(data.spaceId)}
                </h3>
                <Activity className="w-5 h-5 text-green-500 animate-pulse" />
              </div>

              <p className="text-xs text-gray-500 mb-4">
                {formatDate(data.timestamp)}
              </p>

              <div className="space-y-3">
                {data.temperature && (
                  <div className="flex items-center gap-3">
                    <Thermometer className="w-5 h-5 text-red-500" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Temperatura</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {data.temperature}°C
                      </p>
                    </div>
                  </div>
                )}

                {data.humidity && (
                  <div className="flex items-center gap-3">
                    <Droplet className="w-5 h-5 text-blue-500" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Humedad</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {data.humidity}%
                      </p>
                    </div>
                  </div>
                )}

                {data.occupancy && (
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-purple-500" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Ocupación</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {typeof data.occupancy === 'number' ? (
                          <span>{data.occupancy} {data.occupancy === 1 ? 'persona' : 'personas'}</span>
                        ) : data.occupancy ? (
                          <span className="text-red-600">Ocupado</span>
                        ) : (
                          <span className="text-green-600">Disponible</span>
                        )}
                      </p>
                    </div>
                  </div>
                )}

                {data.co2 && (
                  <div className="flex items-center gap-3">
                    <Wind className="w-5 h-5 text-gray-500" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">CO₂</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {data.co2} ppm
                      </p>
                    </div>
                  </div>
                )}

                {data.power && (
                  <div className="flex items-center gap-3">
                    <Zap className="w-5 h-5 text-yellow-500" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Potencia</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {data.power} W
                      </p>
                    </div>
                  </div>
                )}

                {data.luminosity && (
                  <div className="flex items-center gap-3">
                    <Eye className="w-5 h-5 text-yellow-500" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Luminosidad</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {data.luminosity} lux
                      </p>
                    </div>
                  </div>
                )}

                {data.noise && (
                  <div className="flex items-center gap-3">
                    <Volume2 className="w-5 h-5 text-orange-500" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Nivel de Ruido</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {data.noise} dB
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">
            No hay datos de telemetría disponibles en este momento.
          </p>
        </div>
      )}

      <div className="mt-6 text-sm text-gray-500 text-center">
        Los datos se actualizan automáticamente cada 5 segundos
      </div>
    </div>
  );
}

