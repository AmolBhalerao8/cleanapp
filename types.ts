export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

// Based on the JSON Schema provided in the prompt
export interface Quote {
  service_type: 'standard' | 'deep' | 'move' | 'office' | null;
  square_feet: number;
  estimated_hours: number;
  crew_size: number;
  base_rate_per_sqft: number;
  difficulty_multiplier: number;
  add_ons: Array<{ name: string; price: number }>;
  fees: Array<{ name: string; price: number }>;
  subtotal: number;
  total_price: number;
  price_currency: string;
  explanations: string[];
}

export interface Booking {
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  entry_notes: string;
  preferred_dates: string[];
  time_window: '9-12' | '1-4' | 'other' | string;
  flexible: boolean;
}

export interface CleanerProfile {
  name: string;
  email: string;
  phone: string;
  primary_city: string;
  primary_zip: string;
  has_car: boolean;
  max_travel_distance_miles: number;
  days_available: string[];
  time_preferences: string[];
  years_experience: number;
  comfortable_with_pets: boolean;
  comfortable_with_heavy_jobs: boolean;
  has_own_supplies: boolean;
  has_own_vacuum: boolean;
  min_pay_expectation: number;
  currency: string;
}

export interface CleanerAction {
  action_type: 'request_jobs' | 'claim_job' | null;
  location_address: string;
  radius_miles: number;
  date: string;
  time_window: string;
  job_id: string;
}

export interface CleanNestState {
  actor_type: 'customer' | 'cleaner' | 'admin';
  intent: string;
  quote?: Quote;
  booking?: Booking;
  cleaner_profile?: CleanerProfile;
  cleaner_actions?: CleanerAction;
}
