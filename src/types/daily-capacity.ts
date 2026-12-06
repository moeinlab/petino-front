import type { Paginated } from "./common";

export interface DailyCapacity {
  id: number;
  service_id: number;
  date: string;
  capacity: number;
  reserved_count: number;
}

export interface DailyCapacityCreate {
  service_id: number;
  date: string;
  capacity: number;
}

export interface DailyCapacityPatch {
  capacity: number;
}

export interface DailyCapacityBulk {
  service_id: number;
  date_from: string;
  date_to: string;
  capacity: number;
  days_of_week?: number[] | null;
}

export interface DailyCapacityBulkResponse {
  created: number;
  updated: number;
}

export type DailyCapacityPage = Paginated<DailyCapacity>;
