// Client component for admin dashboard

'use client';

import { useEffect, useMemo, useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateDesiredParametersAction, getSpacesAction } from '@/app/actions';
import type { TelemetryData, Space, ApiError, AlertMessage, Alert, DesiredParameters } from '@/types';
import ErrorAlert from '@/components/ErrorAlert';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Activity, Thermometer, Droplet, Eye, Volume2, Users, Wind, Zap, AlertTriangle, Settings } from 'lucide-react';
import {
  Form,
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Controller } from 'react-hook-form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const WS_BASE_URL =
  process.env.NEXT_PUBLIC_WS_BASE_URL || 'ws://localhost:3009/telemetry';

const desiredParametersSchema = z
  .object({
    siteId: z.string().min(1, 'Please select a Site'),
    officeId: z.string().min(1, 'Please select an Office'),
    samplingIntervalSec: z
      .string()
      .optional()
      .refine(
        (val) => !val || val.trim() === '' || (!isNaN(Number(val)) && Number(val) > 0),
        { message: 'Sampling interval must be a positive number' }
      )
      .transform((val) => (val && val.trim() !== '' ? Number(val) : undefined)),
    co2_alert_threshold: z
      .string()
      .optional()
      .refine(
        (val) => !val || val.trim() === '' || (!isNaN(Number(val)) && Number(val) > 0),
        { message: 'CO₂ threshold must be a positive number' }
      )
      .transform((val) => (val && val.trim() !== '' ? Number(val) : undefined)),
  })
  .refine(
    (data) => data.samplingIntervalSec !== undefined || data.co2_alert_threshold !== undefined,
    {
      message: 'Please fill at least one field (Sampling Interval or CO₂ Threshold)',
      path: ['samplingIntervalSec'],
    }
  );

type DesiredParametersFormValues = z.infer<typeof desiredParametersSchema>;

interface AdminDashboardClientProps {
  wsApiKey: string;
}

export default function AdminDashboardClient({ wsApiKey }: AdminDashboardClientProps) {
  // Telemetry key: `${siteId}_${officeId}`
  const [telemetryMap, setTelemetryMap] = useState<Record<string, TelemetryData>>({});
  const [alertsMap, setAlertsMap] = useState<Record<string, Alert>>({});
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [loadingSpaces, setLoadingSpaces] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [selectedSiteId, setSelectedSiteId] = useState<string>('');
  const [selectedOfficeId, setSelectedOfficeId] = useState<string>('');
  const [connectionStatus, setConnectionStatus] =
    useState<'connecting' | 'open' | 'error'>('connecting');
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Desired parameters form state
  const [showDesiredForm, setShowDesiredForm] = useState(false);
  const [updatingDesired, setUpdatingDesired] = useState(false);

  const desiredForm = useForm<DesiredParametersFormValues>({
    resolver: zodResolver(desiredParametersSchema),
    defaultValues: {
      siteId: '',
      officeId: '',
      samplingIntervalSec: undefined,
      co2_alert_threshold: undefined,
    },
  });

  const fetchSpaces = async () => {
    try {
      setError(null);
      const result = await getSpacesAction();
      if (result.success) {
        setSpaces(result.spaces);
      } else {
        setError(result.error);
      }
    } catch (err: any) {
      setError(err);
    } finally {
      setLoadingSpaces(false);
    }
  };

  // Extract unique siteIds and officeIds from telemetry
  const { siteIds, officeIds } = useMemo(() => {
    const sites = new Set<string>();
    const offices = new Set<string>();
    
    Object.values(telemetryMap).forEach((data) => {
      if (data.siteId) sites.add(data.siteId);
      if (data.officeId) offices.add(data.officeId);
    });
    
    return {
      siteIds: Array.from(sites).sort(),
      officeIds: Array.from(offices).sort(),
    };
  }, [telemetryMap]);

  useEffect(() => {
    fetchSpaces();
  }, []);

  const handleUpdateDesired = async (data: DesiredParametersFormValues) => {
    setUpdatingDesired(true);
    setError(null);

    const params: DesiredParameters = {};
    if (data.samplingIntervalSec !== undefined) {
      params.samplingIntervalSec = data.samplingIntervalSec;
    }
    if (data.co2_alert_threshold !== undefined) {
      params.co2_alert_threshold = data.co2_alert_threshold;
    }

    const result = await updateDesiredParametersAction(data.officeId, data.siteId, params);
    
    if (result.success) {
      setShowDesiredForm(false);
      desiredForm.reset();
    } else {
      setError(result.error);
    }
    
    setUpdatingDesired(false);
  };

  useEffect(() => {
    // Don't connect WebSocket until API key is available
    if (!wsApiKey || wsApiKey.trim() === '') {
      setConnectionStatus('error');
      setError({
        message: 'API key not configured. Please check your environment variables.',
      });
      return;
    }

    // Clean up previous connection if exists
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }

    // Clear any pending reconnection
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    // Don't clear telemetryMap when filters change - keep existing data
    // Only clear alerts when reconnecting
    setAlertsMap({});
    setConnectionStatus('connecting');
    setError(null);

    const params = new URLSearchParams();
    if (selectedSiteId) {
      params.set('siteId', selectedSiteId);
    }
    if (selectedOfficeId) {
      params.set('officeId', selectedOfficeId);
    }
    params.set('x-api-key', wsApiKey);

    const wsUrl = `${WS_BASE_URL}${params.size ? `?${params.toString()}` : ''}`;
    
    // Use requestAnimationFrame to ensure DOM is ready during client-side navigation
    const connectSocket = () => {
      const socket = new WebSocket(wsUrl);
      socketRef.current = socket;
    
      // Track if connection was successfully opened
      let wasOpened = false;
      let wasClosedIntentionally = false;

    socket.onopen = () => {
      wasOpened = true;
      setConnectionStatus('open');
      setError(null); // Clear any previous errors
    };

    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        
        // Check if it's an alert message
        if (message.type === 'alert_opened' || message.type === 'alert_resolved') {
          const alertMsg = message as AlertMessage;
          const alertKey = `${alertMsg.officeId}_${alertMsg.alert.id}`;
          
          if (alertMsg.type === 'alert_opened') {
            setAlertsMap((prev) => ({
              ...prev,
              [alertKey]: alertMsg.alert,
            }));
          } else if (alertMsg.type === 'alert_resolved') {
            setAlertsMap((prev) => {
              const newMap = { ...prev };
              delete newMap[alertKey];
              return newMap;
            });
          }
          return;
        }
        
        // Otherwise, it's telemetry data
        if (message.topic || message.siteId) {
          const siteId = message.siteId || 'unknown';
          const officeId = message.officeId || 'unknown';
          const telemetryKey = `${siteId}_${officeId}`;
          
          const payload: TelemetryData = {
            siteId: siteId,
            officeId: officeId,
            timestamp: message.ts || message.timestamp || new Date().toISOString(),
            temperature: message.temp_c,
            humidity: message.humidity_pct,
            occupancy: message.occupancy,
            co2: message.co2_ppm,
            power: message.power_w,
          };
          
          setTelemetryMap((prev) => ({
            ...prev,
            [telemetryKey]: payload,
          }));
        }
      } catch (parseError) {
        console.error('Error parsing WebSocket message', parseError);
      }
    };

    socket.onerror = (error) => {
      // Only set error if connection was never opened
      if (!wasOpened) {
        setConnectionStatus('error');
        setError({
          message: 'Error connecting to WebSocket server. Please verify the backend is running and API key is configured.',
        });
      }
    };

      socket.onclose = (event) => {
        // Only show error if:
        // 1. Connection was never opened (failed to connect)
        // 2. Connection was closed unexpectedly (not intentional)
        if (!wasOpened && !wasClosedIntentionally) {
          setConnectionStatus('error');
          let errorMessage = 'Could not connect to server. ';
          if (event.code === 1006) {
            errorMessage += 'Connection refused. Please verify the backend WebSocket server is running.';
          } else if (event.code === 1002) {
            errorMessage += 'Protocol error. Please check the WebSocket URL.';
          } else {
            errorMessage += `Error code: ${event.code}. Please check your connection and backend configuration.`;
          }
          setError({
            message: errorMessage,
          });
        } else if (wasOpened && !wasClosedIntentionally && !event.wasClean) {
          // Connection was open but closed unexpectedly
          setConnectionStatus('error');
          setError({
            message: 'Connection lost. Attempting to reconnect...',
          });
        }
      };

      return () => {
        wasClosedIntentionally = true;
        if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
          socket.close();
        }
      };
    };

    // Use requestAnimationFrame to ensure DOM is ready during client-side navigation
    const rafId = requestAnimationFrame(() => {
      connectSocket();
    });

    return () => {
      cancelAnimationFrame(rafId);
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };
  }, [selectedSiteId, selectedOfficeId, wsApiKey]);

  const telemetry = useMemo(
    () => {
      let filtered = Object.values(telemetryMap);
      
      // Apply filters
      if (selectedSiteId) {
        filtered = filtered.filter((t) => t.siteId === selectedSiteId);
      }
      if (selectedOfficeId) {
        filtered = filtered.filter((t) => t.officeId === selectedOfficeId);
      }
      
      return filtered.sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
    },
    [telemetryMap, selectedSiteId, selectedOfficeId]
  );

  const activeAlerts = useMemo(
    () => Object.values(alertsMap).filter((alert) => alert.status === 'OPEN'),
    [alertsMap]
  );

  const getOfficeDisplayName = (siteId: string, officeId: string) => {
    return `${siteId} / ${officeId}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US');
  };

  const getAlertsForOffice = (siteId: string, officeId: string) => {
    return activeAlerts.filter((alert) => alert.officeId === officeId);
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">
          Real-time telemetry from IoT devices in the spaces
        </p>
      </div>

      <ErrorAlert error={error} />

      <div className="flex items-center justify-between mb-4 text-sm">
        <span className="text-gray-600">Connection status:</span>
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
            ? 'Connected'
            : connectionStatus === 'connecting'
            ? 'Connecting...'
            : 'Disconnected'}
        </span>
      </div>

      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="site-filter" className="block text-sm font-medium text-gray-700 mb-2">
            Filter by Site
          </label>
          <select
            id="site-filter"
            value={selectedSiteId}
            onChange={(e) => {
              setSelectedSiteId(e.target.value);
              setSelectedOfficeId(''); // Reset office when site changes
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All sites</option>
            {siteIds.map((siteId) => (
              <option key={siteId} value={siteId}>
                {siteId}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="office-filter" className="block text-sm font-medium text-gray-700 mb-2">
            Filter by Office
          </label>
          <select
            id="office-filter"
            value={selectedOfficeId}
            onChange={(e) => setSelectedOfficeId(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All offices</option>
            {officeIds
              .filter((officeId) => {
                // If no site selected, show all offices
                if (!selectedSiteId) return true;
                // If site selected, only show offices that belong to that site
                const telemetry = Object.values(telemetryMap).find(
                  (t) => t.officeId === officeId && t.siteId === selectedSiteId
                );
                return !!telemetry;
              })
              .map((officeId) => (
                <option key={officeId} value={officeId}>
                  {officeId}
                </option>
              ))}
          </select>
        </div>
        <div className="flex items-end">
          <Button
            onClick={() => setShowDesiredForm(!showDesiredForm)}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center justify-center gap-2"
          >
            <Settings className="w-4 h-4" />
            Configure Parameters
          </Button>
        </div>
      </div>

      {/* Desired Parameters Form */}
      {showDesiredForm && (
        <div className="mb-6 bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Configure Desired Parameters
          </h3>
          <Form {...desiredForm}>
            <form
              id="desired-parameters-form"
              onSubmit={desiredForm.handleSubmit(handleUpdateDesired)}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Controller
                  name="siteId"
                  control={desiredForm.control}
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel htmlFor="desired-parameters-form-siteId">Site *</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={(value) => {
                          field.onChange(value);
                          desiredForm.setValue('officeId', '');
                        }}
                      >
                        <FormControl>
                          <SelectTrigger
                            id="desired-parameters-form-siteId"
                            className="w-full"
                            aria-invalid={fieldState.invalid}
                          >
                            <SelectValue placeholder="Select..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {siteIds.map((siteId) => (
                            <SelectItem key={siteId} value={siteId}>
                              {siteId}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && <FormMessage />}
                    </FormItem>
                  )}
                />
                <Controller
                  name="officeId"
                  control={desiredForm.control}
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel htmlFor="desired-parameters-form-officeId">Office *</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                        disabled={!desiredForm.watch('siteId')}
                      >
                        <FormControl>
                          <SelectTrigger
                            id="desired-parameters-form-officeId"
                            className="w-full"
                            aria-invalid={fieldState.invalid}
                          >
                            <SelectValue placeholder="Select..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {officeIds
                            .filter((officeId) => {
                              const selectedSiteId = desiredForm.watch('siteId');
                              if (!selectedSiteId) return false;
                              const telemetry = Object.values(telemetryMap).find(
                                (t) => t.officeId === officeId && t.siteId === selectedSiteId
                              );
                              return !!telemetry;
                            })
                            .map((officeId) => (
                              <SelectItem key={officeId} value={officeId}>
                                {officeId}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && <FormMessage />}
                    </FormItem>
                  )}
                />
                <Controller
                  name="samplingIntervalSec"
                  control={desiredForm.control}
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel htmlFor="desired-parameters-form-samplingIntervalSec">
                        Sampling Interval (sec)
                      </FormLabel>
                      <FormControl>
                        <Input
                          id="desired-parameters-form-samplingIntervalSec"
                          type="number"
                          min="1"
                          placeholder="e.g., 10"
                          {...field}
                          value={field.value || ''}
                          aria-invalid={fieldState.invalid}
                        />
                      </FormControl>
                      {fieldState.invalid && <FormMessage />}
                    </FormItem>
                  )}
                />
                <Controller
                  name="co2_alert_threshold"
                  control={desiredForm.control}
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel htmlFor="desired-parameters-form-co2_alert_threshold">
                        Threshold CO₂ (ppm)
                      </FormLabel>
                      <FormControl>
                        <Input
                          id="desired-parameters-form-co2_alert_threshold"
                          type="number"
                          min="1"
                          placeholder="e.g., 1000"
                          {...field}
                          value={field.value || ''}
                          aria-invalid={fieldState.invalid}
                        />
                      </FormControl>
                      {fieldState.invalid && <FormMessage />}
                    </FormItem>
                  )}
                />
              </div>
              <div className="mt-4 flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowDesiredForm(false);
                    desiredForm.reset();
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  form="desired-parameters-form"
                  disabled={updatingDesired}
                  variant="default"
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  {updatingDesired ? 'Updating...' : 'Update'}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      )}

      {/* Active Alerts */}
      {activeAlerts.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            Active Alerts ({activeAlerts.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeAlerts.map((alert) => (
              <div
                key={alert.id}
                className="bg-red-50 border-2 border-red-200 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-red-900">{alert.officeId}</h3>
                  <span className="px-2 py-1 bg-red-600 text-white text-xs rounded-full">
                    {alert.kind}
                  </span>
                </div>
                <p className="text-sm text-red-700 mb-2">
                  Started: {formatDate(alert.startedAt)}
                </p>
                {alert.metaJson && (
                  <div className="text-sm text-red-600">
                    {alert.metaJson.co2_ppm && (
                      <p>CO₂: {alert.metaJson.co2_ppm} ppm (threshold: {alert.metaJson.threshold} ppm)</p>
                    )}
                    {alert.metaJson.occupancy !== undefined && (
                      <p>Occupancy: {alert.metaJson.occupancy}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {telemetry.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {telemetry.map((data) => {
            const telemetryKey = `${data.siteId}_${data.officeId}`;
            const officeAlerts = getAlertsForOffice(data.siteId, data.officeId);
            const hasAlerts = officeAlerts.length > 0;
            
            return (
              <div
                key={telemetryKey}
                className={`bg-white rounded-lg shadow-md p-6 border-2 ${
                  hasAlerts ? 'border-red-300' : 'border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {getOfficeDisplayName(data.siteId, data.officeId)}
                    </h3>
                    {hasAlerts && (
                      <div className="flex items-center gap-1 mt-1">
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                        <span className="text-xs text-red-600">
                          {officeAlerts.length} alert{officeAlerts.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    )}
                  </div>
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
                      <p className="text-sm text-gray-600">Temperature</p>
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
                      <p className="text-sm text-gray-600">Humidity</p>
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
                      <p className="text-sm text-gray-600">Occupancy</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {typeof data.occupancy === 'number' ? (
                          <span>{data.occupancy} {data.occupancy === 1 ? 'person' : 'people'}</span>
                        ) : data.occupancy ? (
                          <span className="text-red-600">Occupied</span>
                        ) : (
                          <span className="text-green-600">Available</span>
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
                      <p className="text-sm text-gray-600">Power</p>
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
                      <p className="text-sm text-gray-600">Luminosity</p>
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
                      <p className="text-sm text-gray-600">Noise Level</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {data.noise} dB
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">
            No telemetry data available at this time.
          </p>
        </div>
      )}

      <div className="mt-6 text-sm text-gray-500 text-center">
        Data updates automatically in real-time
      </div>
    </div>
  );
}

