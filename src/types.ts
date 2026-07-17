/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ActionItem {
  id: string;
  text: string;
  completed: boolean;
  category: 'Evangelize' | 'Bespoke Journey' | 'Demonstration' | 'Community' | 'Mastery' | 'Systems';
  timeline: '30' | '60' | '90';
  custom?: boolean;
}

export interface ProspectPersona {
  id: string;
  name: string;
  role: string;
  description: string;
  typicalVehicles: string[];
  keyTriggers: string[];
  preferredChannel: string;
  avatarColor: string;
}

export interface CarModel {
  id: string;
  name: string;
  slogan: string;
  description: string;
  type: 'Sports Car' | 'Electric' | 'SUV' | 'Heritage';
  priceRange: string;
  highlights: string[];
  colors: string[];
}

export interface KPI {
  id: string;
  label: string;
  target: number;
  current: number;
  unit: string;
  description: string;
}

export interface BrainstormResponse {
  title: string;
  executiveSummary: string;
  tactics: {
    title: string;
    description: string;
    metric: string;
  }[];
  outreachScript: string;
}
