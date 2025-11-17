import type { TelemetryData } from '@/types';

const DEFAULT_SPACE_IDS = ['espacio-101', 'espacio-102', 'espacio-103'];

interface TelemetryGenerator {
  getSnapshot: () => TelemetryData[];
  next: () => TelemetryData[];
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const randomDelta = (maxDelta: number) =>
  (Math.random() * maxDelta * 2 - maxDelta);

function createInitialTelemetry(espacioId: string): TelemetryData {
  return {
    espacio_id: espacioId,
    timestamp: new Date().toISOString(),
    temperatura: 22 + randomDelta(2),
    humedad: clamp(50 + randomDelta(10), 30, 70),
    ocupacion: Math.random() > 0.5,
    luminosidad: clamp(400 + randomDelta(150), 100, 900),
    ruido: clamp(45 + randomDelta(15), 20, 80),
  };
}

function mutateTelemetry(previous: TelemetryData): TelemetryData {
  return {
    ...previous,
    timestamp: new Date().toISOString(),
    temperatura: clamp((previous.temperatura ?? 22) + randomDelta(0.4), 18, 28),
    humedad: clamp((previous.humedad ?? 55) + randomDelta(2), 30, 75),
    ocupacion: Math.random() > 0.9 ? !previous.ocupacion : previous.ocupacion,
    luminosidad: clamp((previous.luminosidad ?? 500) + randomDelta(60), 50, 1200),
    ruido: clamp((previous.ruido ?? 45) + randomDelta(3), 20, 90),
  };
}

export function createTelemetryGenerator(spaceIds: string[]): TelemetryGenerator {
  const targetIds = spaceIds.length > 0 ? spaceIds : DEFAULT_SPACE_IDS;
  const state = new Map<string, TelemetryData>(
    targetIds.map((id) => [id, createInitialTelemetry(id)])
  );

  const ensureState = (id: string) => {
    if (!state.has(id)) {
      state.set(id, createInitialTelemetry(id));
    }
    return state.get(id)!;
  };

  return {
    getSnapshot() {
      return targetIds.map((id) => ({ ...ensureState(id) }));
    },
    next() {
      return targetIds.map((id) => {
        const updated = mutateTelemetry(ensureState(id));
        state.set(id, updated);
        return { ...updated };
      });
    },
  };
}

export function resolveSpaceIds(requestedId?: string, availableIds: string[] = []): string[] {
  if (requestedId) {
    return [requestedId];
  }

  if (availableIds.length > 0) {
    return availableIds;
  }

  return DEFAULT_SPACE_IDS;
}


