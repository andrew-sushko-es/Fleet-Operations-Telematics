export enum VehicleStatusEnum {
  AVAILABLE = 'available',
  ASSIGNED = 'assigned',
  IN_SERVICE = 'in_service',
}

export type VehicleStatus = `${VehicleStatusEnum}`;

export interface Vehicle {
  id: string;
  registrationNumber: string;
  make: string;
  model: string;
  year: number;
  status: VehicleStatus;
  isActive: boolean;
}
