
export type Language = 'en' | 'hi' | 'ta';
export type UserRole = 'Citizen' | 'Admin';

export interface UtilityBill {
  id: string;
  type: 'Electricity' | 'Gas' | 'Water';
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Unpaid';
  month: string;
  consumption: number;
  serialNumber?: string;
  previousReading?: number;
  currentReading?: number;
}

export interface GasBooking {
  id: string;
  agency: string;
  consumerNumber: string;
  status: 'Booked' | 'Out for Delivery' | 'Delivered';
  date: string;
  amount: number;
  type: 'Domestic' | 'Commercial';
}

export interface Complaint {
  id: string;
  category: string;
  description: string;
  status: 'Submitted' | 'In Progress' | 'Resolved' | 'Declined' | 'Rejected';
  date: string;
  imageUrl?: string;
  citizenName?: string;
  proofImage?: string; 
}

export interface MeterReading {
  id: string;
  serialNumber: string;
  units: number;
  date: string;
}

export interface PaymentReceipt {
  transactionId: string;
  billId: string;
  amount: number;
  date: string;
  method: string;
  serviceType: string;
}
