export enum VehicleStatusEnum {
  AVAILABLE = 'available',
  ASSIGNED = 'assigned',
  IN_SERVICE = 'in_service',
}

export type VehicleStatus = `${VehicleStatusEnum}`;
