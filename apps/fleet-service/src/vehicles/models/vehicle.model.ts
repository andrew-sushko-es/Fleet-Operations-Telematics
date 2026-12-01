export interface Vehicle {
  id: string;
  registrationNumber: string;
  make: string;
  model: string;
  year: number;
  status: 'available' | 'assigned' | 'in_service';
  isActive: boolean;
}
