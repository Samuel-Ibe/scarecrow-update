
import type { Node, Alert, Log } from './types';
import { subDays, subHours, subMinutes } from 'date-fns';

const now = new Date('2025-06-25T12:00:00.000Z');

// All mock data now refers to a single prototype node: FS-N001
export const mockNodes: Node[] = [
  {
    id: 'FS-N001',
    location: { x: 100, y: 150 },
    status: 'active',
    lastPing: subMinutes(now, 5).toISOString(),
    battery: 95,
    health: 'ok',
  },
];

export const mockAlerts: Alert[] = [
  { id: 'A001', nodeId: 'FS-N001', timestamp: subMinutes(now, 15).toISOString(), severity: 'low' },
  { id: 'A002', nodeId: 'FS-N001', timestamp: subHours(now, 1).toISOString(), severity: 'medium', photoUrl: 'https://picsum.photos/seed/farmland-drone/600/400' },
  { id: 'A003', nodeId: 'FS-N001', timestamp: subHours(now, 3).toISOString(), severity: 'high' },
  { id: 'A004', nodeId: 'FS-N001', timestamp: subDays(now, 1).toISOString(), severity: 'medium' },
  { id: 'A005', nodeId: 'FS-N001', timestamp: subDays(now, 1).toISOString(), severity: 'low' },
];

export const mockLogs: Log[] = [
    { id: 'L001', timestamp: subMinutes(now, 15).toISOString(), nodeId: 'FS-N001', eventType: 'alert', details: 'Low severity alert triggered.' },
    { id: 'L002', timestamp: subMinutes(now, 20).toISOString(), eventType: 'system', details: 'System check completed successfully.' },
    { id: 'L003', timestamp: subHours(now, 1).toISOString(), nodeId: 'FS-N001', eventType: 'alert', details: 'Medium severity alert triggered.' },
    { id: 'L004', timestamp: subHours(now, 7).toISOString(), nodeId: 'FS-N001', eventType: 'connection', details: 'Node re-established connection.' },
];

export const mockDetectionFrequency = [
  { time: '00:00', detections: 5 },
  { time: '02:00', detections: 8 },
  { time: '04:00', detections: 15 },
  { time: '06:00', detections: 40 },
  { time: '08:00', detections: 60 },
  { time: '10:00', detections: 45 },
  { time: '12:00', detections: 30 },
  { time: '14:00', detections: 35 },
  { time: '16:00', detections: 55 },
  { time: '18:00', detections: 70 },
  { time: '20:00', detections: 25 },
  { time: '22:00', detections: 10 },
];

export const mockNodeActivations = [
  { time: '00:00', 'FS-N001': 2 },
  { time: '04:00', 'FS-N001': 5 },
  { time: '08:00', 'FS-N001': 15 },
  { time: '12:00', 'FS-N001': 10 },
  { time: '16:00', 'FS-N001': 18 },
  { time: '20:00', 'FS-N001': 8 },
];

export const mockDeterrentResponses = [
  { day: 'Mon', speaker: 45 },
  { day: 'Tue', speaker: 50 },
  { day: 'Wed', speaker: 55 },
  { day: 'Thu', speaker: 48 },
  { day: 'Fri', speaker: 60 },
  { day: 'Sat', speaker: 70 },
  { day: 'Sun', speaker: 65 },
];

export const mockFalseAlertRate = [
    { date: '2025-06-19', rate: 15 },
    { date: '2025-06-20', rate: 14 },
    { date: '2025-06-21', rate: 12 },
    { date: '2025-06-22', rate: 10 },
    { date: '2025-06-23', rate: 11 },
    { date: '2025-06-24', rate: 9 },
    { date: '2025-06-25', rate: 7 },
];
