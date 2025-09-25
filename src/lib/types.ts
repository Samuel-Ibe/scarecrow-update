import type { Timestamp } from 'firebase/firestore';

export type User = {
  uid: string;
  name: string | null;
  email: string | null;
  role: 'admin' | 'farmer' | 'device';
  phone?: string;
  farmId?: string;
  farmInfo?: {
    name: string;
    size: string;
    latitude: string;
    longitude: string;
  };
};

export type Node = {
  id: string;
  location: {
    x: number;
    y: number;
  };
  status: 'active' | 'inactive';
  lastPing: string | Timestamp | null;
  battery: number;
  health: 'ok' | 'warning' | 'error';
};

export type Alert = {
  id: string;
  nodeId: string;
  timestamp: string | Timestamp;
  photoUrl?: string;
  severity: 'low' | 'medium' | 'high';
};

export type Log = {
  id: string;
  timestamp: string | Timestamp;
  nodeId?: string;
  eventType: 'alert' | 'connection' | 'disconnection' | 'system';
  details: string;
};

export interface WeatherData {
  date: string;
  tempHigh: number;
  tempLow: number;
  precipitation: number;
  windSpeed: number;
  condition: 'Sunny' | 'Cloudy' | 'Rain' | 'Thunderstorm' | 'Snow';
}
