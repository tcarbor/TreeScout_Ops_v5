// services/priceCalculator.ts
import type { RecTemplate } from '../types';

interface PriceInputs {
  estHours?: number;
  dbhInches?: number;
  sqft?: number;
  heightFt?: number;
}

interface PriceResult {
  perVisitPrice: number;
}

// --- Pricing Constants ---
const LABOR_RATE = 250; // $/hr
const MIN_VISIT_FEE = 150; // $
const RATE_PER_FT = 20; // $/ft for height-based
const RATE_PER_SQFT = 0.5; // $/sqft for area-based
const COST_PER_ML_MECTINITE = 2.5; // $/ml

// --- Helper Functions ---

/**
 * Linearly interpolates a value from one range to another.
 */
function lerp(value: number, in_min: number, in_max: number, out_min: number, out_max: number): number {
  const boundedValue = Math.max(in_min, Math.min(in_max, value));
  const percentage = (boundedValue - in_min) / (in_max - in_min);
  return out_min + percentage * (out_max - out_min);
}

/**
 * Simulates Mectinite label dosage table for EAB treatment.
 * This is a simplified table lookup.
 */
function getMectiniteDose(dbh: number): number {
  if (dbh <= 5) return 2;
  if (dbh <= 10) return 4;
  if (dbh <= 15) return 6;
  if (dbh <= 20) return 8;
  if (dbh <= 25) return 10;
  return Math.ceil(dbh * 0.5); // Simplified rate for larger trees
}


export function priceCalculator(template: RecTemplate, inputs: PriceInputs): PriceResult {
  const finalInputs = { ...template.defaultInputs, ...inputs };
  let price = 0;

  switch (template.pricingRuleId) {
    case 'time_flat_per_visit':
      price = (finalInputs.estHours || 1) * LABOR_RATE;
      price = Math.max(price, MIN_VISIT_FEE);
      break;
    
    case 'height_min150':
      price = (finalInputs.heightFt || 0) * RATE_PER_FT;
      price = Math.max(price, 150);
      break;

    case 'sqft_min150':
      price = (finalInputs.sqft || 0) * RATE_PER_SQFT;
      price = Math.max(price, 150);
      break;

    case 'dbh_taper_8to6_min150':
      const dbhTaper = finalInputs.dbhInches || 20;
      const rate = lerp(dbhTaper, 10, 200, 8, 6);
      price = dbhTaper * rate;
      price = Math.max(price, 150);
      break;

    case 'dbh_label_dose_plus_time_min150':
      const dbhDose = finalInputs.dbhInches || 18;
      const doseMl = getMectiniteDose(dbhDose);
      const materialCost = doseMl * COST_PER_ML_MECTINITE;
      const laborCost = (finalInputs.estHours || 0.5) * LABOR_RATE;
      price = materialCost + laborCost;
      price = Math.max(price, 150);
      break;

    case 'time_plus_area_optional':
      const timeCost = (finalInputs.estHours || 0) * LABOR_RATE;
      const areaCost = (finalInputs.sqft || 0) * RATE_PER_SQFT;
      price = timeCost + areaCost;
      price = Math.max(price, MIN_VISIT_FEE);
      break;
      
    case 'time_plus_materials_note':
      // For this mock, we only calculate the labor portion. Materials would be added manually.
      price = (finalInputs.estHours || 1) * LABOR_RATE;
      price = Math.max(price, MIN_VISIT_FEE);
      break;

    default:
      price = MIN_VISIT_FEE; // Fallback to a minimum visit fee if rule is unknown
      break;
  }

  return { perVisitPrice: Math.round(price) };
}