// services/mockData.ts
import { create } from 'zustand';
import { produce } from 'immer';
import type {
  Client, Property, Tree, Recommendation, RecTemplate, TargetSet, Plan, PlanItem, WorkOrder, DndItem, ActiveDndItem, Section, RsaProgram, BulkAssigningToBudgetContext, ScoutReport, ScoutItem, PortalMessage, UserSettings, ProgramService
} from '../types';
import { priceCalculator } from './geminiService';

// --- HELPERS ---
const simpleId = () => `id_${Math.random().toString(36).substr(2, 9)}`;
const BUDGET_COLORS = ['orange', 'purple', 'red', 'gray'];

// Point-in-polygon check using the ray-casting algorithm
export function pointInPolygon(point: { lat: number, lng: number }, polygon: { lat: number, lng: number }[]): boolean {
    let isInside = false;
    const x = point.lng;
    const y = point.lat;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i].lng, yi = polygon[i].lat;
        const xj = polygon[j].lng, yj = polygon[j].lat;
        const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
        if (intersect) isInside = !isInside;
    }
    return isInside;
}


// --- MOCK DATA ---

const clients: Client[] = [
  { id: 'client_1', name: 'Oak Valley Estates HOA', contacts: [{ name: 'Jane Doe', email: 'jane@oakvalley.com' }] },
  { id: 'client_2', name: 'Maple Creek Golf Club', contacts: [{ name: 'John Smith', phone: '555-123-4567' }] },
];

const userSettings: UserSettings = {
    arboristName: 'Abel Yerba',
    companyName: 'Ace Tree Service',
    email: 'abyer@acetree.com',
    phone: '555-555-5555',
    digitalCardUrl: 'https://copy-of-scout-834324056961.us-west1.run.app/?card=abyer-ace-athens-uQ4n'
};

const properties: Property[] = [
  { id: 'prop_1', clientId: 'client_1', name: 'Oak Valley Common Areas', address: '123 Oak St, Greenville', location: { lat: 34.052235, lng: -118.243683 }, lidarUrl: 'https://potree.org/potree/resources/pointclouds/heidentor/cloud.js' },
  { id: 'prop_2', clientId: 'client_2', name: 'Maple Creek Course', address: '456 Maple Ave, Mapleton', location: { lat: 40.712776, lng: -74.005974 } },
  { id: 'prop_3', clientId: 'client_1', name: 'Oak Valley Park', address: '789 Park Way, Greenville', location: { lat: 34.055, lng: -118.246 } },
];

const sections: Section[] = [
    { id: 'sec_1', propertyId: 'prop_1', name: 'Clubhouse Lawn', coords: [ { lat: 34.0535, lng: -118.2455 }, { lat: 34.0535, lng: -118.2445 }, { lat: 34.0525, lng: -118.2445 }, { lat: 34.0525, lng: -118.2455 } ]},
    { id: 'sec_2', propertyId: 'prop_1', name: 'Specimen Trees' }, // A custom, non-geo section
];

const trees: Tree[] = [
  { id: 'tree_1', propertyId: 'prop_1', species: 'Quercus agrifolia (Coast Live Oak)', dbh: 24, height: 50, condition: 'Good', location: { lat: 34.053, lng: -118.244 }, images: [{url: 'https://images.pexels.com/photos/1579471/pexels-photo-1579471.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'}], tags: ['priority'], isLandmark: true, sectionId: 'sec_1', lidarScans: [{id: 'scan_1', url: 'https://storage.googleapis.com/kmz_overlays/potree_exports/auburn_roosevelt_oak_v7/auburn_roosevelt_oak_v7.html', date: '2023-10-26'}, {id: 'scan_2', url: 'https://potree.org/potree/resources/pointclouds/heidentor/cloud.js', date: '2024-05-15', notes: 'Post-pruning scan'}] },
  { id: 'tree_2', propertyId: 'prop_1', species: 'Platanus racemosa (California Sycamore)', dbh: 30, height: 65, condition: 'Excellent', location: { lat: 34.0528, lng: -118.245 }, images: [{url: 'https://images.pexels.com/photos/1484439/pexels-photo-1484439.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'}], sectionId: 'sec_1', isKeystone: true },
  { id: 'tree_3', propertyId: 'prop_1', species: 'Quercus agrifolia (Coast Live Oak)', dbh: 18, height: 40, condition: 'Fair', location: { lat: 34.054, lng: -118.243 }, images: [{url: 'https://images.pexels.com/photos/2647053/pexels-photo-2647053.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'}] },
  { id: 'tree_4', propertyId: 'prop_2', species: 'Acer rubrum (Red Maple)', dbh: 20, height: 45, condition: 'Good', location: { lat: 40.713, lng: -74.006 }, images: [{url: 'https://images.pexels.com/photos/1769357/pexels-photo-1769357.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'}] },
  { id: 'tree_5', propertyId: 'prop_2', species: 'Pinus strobus (Eastern White Pine)', dbh: 22, height: 55, condition: 'Poor', location: { lat: 40.712, lng: -74.005 }, images: [{url: 'https://images.pexels.com/photos/235659/pexels-photo-235659.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'}], tags: ['removal_candidate'] },
  // More trees for prop_1
  { id: 'tree_6', propertyId: 'prop_1', species: 'Liquidambar styraciflua (American Sweetgum)', dbh: 15, height: 35, condition: 'Good', location: { lat: 34.0532, lng: -118.2435 } },
  { id: 'tree_7', propertyId: 'prop_1', species: 'Magnolia grandiflora (Southern Magnolia)', dbh: 20, height: 40, condition: 'Excellent', location: { lat: 34.0538, lng: -118.2448 } },
  { id: 'tree_8', propertyId: 'prop_1', species: 'Liriodendron tulipifera (Tulip Tree)', dbh: 28, height: 70, condition: 'Good', location: { lat: 34.0525, lng: -118.243 } },
  { id: 'tree_9', propertyId: 'prop_1', species: 'Pinus radiata (Monterey Pine)', dbh: 35, height: 80, condition: 'Poor', location: { lat: 34.0542, lng: -118.2452 }, tags: ['removal_candidate'] },
  { id: 'tree_10', propertyId: 'prop_1', species: 'Acer palmatum (Japanese Maple)', dbh: 8, height: 15, condition: 'Good', location: { lat: 34.0531, lng: -118.2453 } },
];

const recTemplates: RecTemplate[] = [
    { id: 'rt_1', serviceCode: 'PHC-EAB-TREAT', name: 'EAB Treatment (Mectinite)', descriptionShort: 'Systemic insecticide trunk injection for Emerald Ash Borer.', category: 'PHC', pricingRuleId: 'dbh_label_dose_plus_time_min150', unitBasis: 'dbh', defaultInputs: { dbhInches: 18, estHours: 0.5 }, visitsPerYear: 1 },
    { id: 'rt_2', serviceCode: 'PHC-FERT-PROG', name: 'Deep Root Fertilization', descriptionShort: 'Sub-surface liquid injection of nutrients.', category: 'PHC', pricingRuleId: 'time_plus_materials_note', unitBasis: 'sqft', defaultInputs: { estHours: 2, sqft: 1000 }, visitsPerYear: 2 },
    { id: 'rt_3', serviceCode: 'PRUN-STRUCT', name: 'Structural Pruning (Young Tree)', descriptionShort: 'Pruning to establish good structure on a young tree.', category: 'Pruning', pricingRuleId: 'time_flat_per_visit', unitBasis: 'time', defaultInputs: { estHours: 1.5, maxCutInches: 2 } },
    { id: 'rt_4', serviceCode: 'PRUN-CLEAN', name: 'Crown Clean', descriptionShort: 'Removal of dead, dying, diseased, and crossing branches.', category: 'Pruning', pricingRuleId: 'time_flat_per_visit', unitBasis: 'time', defaultInputs: { estHours: 4, maxCutInches: 4 } },
    { id: 'rt_5', serviceCode: 'REMV-TREE', name: 'Tree Removal', descriptionShort: 'Complete removal of tree, stump grinding optional.', category: 'Removal', pricingRuleId: 'height_min150', unitBasis: 'height', defaultInputs: { heightFt: 40 } },
    { id: 'rt_6', serviceCode: 'PHC-ROOT-RCX', name: 'Root Collar Excavation', descriptionShort: 'Exposing the root flare using an air spade.', category: 'General', pricingRuleId: 'time_flat_per_visit', unitBasis: 'time', defaultInputs: { estHours: 2.5 } },
    { id: 'rt_7', serviceCode: 'TECH-CABLE', name: 'Cabling & Bracing', descriptionShort: 'Installation of support systems for weak limbs.', category: 'General', pricingRuleId: 'time_plus_materials_note', unitBasis: 'time', defaultInputs: { estHours: 3 } },
    { id: 'rt_8', serviceCode: 'REMV-STUMP', name: 'Stump Grinding', descriptionShort: 'Grinding of stump below grade.', category: 'Removal', pricingRuleId: 'dbh_taper_8to6_min150', unitBasis: 'dbh', defaultInputs: { dbhInches: 24 } },
    { id: 'rt_9', serviceCode: 'PHC-FOLIAR-PROG', name: 'Foliar Spray Program', descriptionShort: 'Application of materials to foliage for pest/disease control.', category: 'PHC', pricingRuleId: 'sqft_min150', unitBasis: 'sqft', defaultInputs: { sqft: 2000 }, visitsPerYear: 3 },
    { id: 'rt_10', serviceCode: 'PRUN-BUDGET-ANNUAL', name: 'Annual Pruning Budget', descriptionShort: 'Renewable budget for general pruning needs throughout the year.', category: 'Pruning', pricingRuleId: 'time_flat_per_visit', unitBasis: 'budget', defaultInputs: { estHours: 10 }, visitsPerYear: 1 },
    { id: 'rt_11', serviceCode: 'REMV-BUDGET-ANNUAL', name: 'Annual Removal Budget', descriptionShort: 'Renewable budget for anticipated tree removals.', category: 'Removal', pricingRuleId: 'time_flat_per_visit', unitBasis: 'budget', defaultInputs: { estHours: 8 }, visitsPerYear: 1 },
];

const targetSets: TargetSet[] = [
    { id: 'ts_1', propertyId: 'prop_1', name: 'All Oaks', treeIds: ['tree_1', 'tree_3'] },
    { id: 'ts_2', propertyId: 'prop_2', name: 'Ailing Pine', treeIds: ['tree_5'] },
];

const plans: Plan[] = [
    { id: 'plan_1', propertyId: 'prop_1', name: '2025-2027 Care Plan', horizonYears: 3, budgetOverrides: { '2025-PHC': 750 } },
    { id: 'plan_2', propertyId: 'prop_2', name: '2025 Golf Course Plan', horizonYears: 2 },
];

const planItems: PlanItem[] = [
    { id: 'pi_1', planId: 'plan_1', propertyId: 'prop_1', serviceCode: 'PHC-FERT-PROG', targetSetId: 'ts_1', schedule: { type: 'rsa', year: 2025, quarter: 2 }, status: 'approved', budget: { perVisitPrice: 350, visits: 2, annualEstimate: 700, isOverridden: true }, groupId: 'pi_1_group', visitNumber: 1 },
    { id: 'pi_2', planId: 'plan_1', propertyId: 'prop_1', serviceCode: 'PHC-FERT-PROG', targetSetId: 'ts_1', schedule: { type: 'rsa', year: 2025, quarter: 4 }, status: 'approved', budget: { perVisitPrice: 350, visits: 2, annualEstimate: 700, isOverridden: true }, groupId: 'pi_1_group', visitNumber: 2 },
    { id: 'pi_3', planId: 'plan_1', propertyId: 'prop_1', serviceCode: 'PRUN-CLEAN', targetSetId: 'ts_1', schedule: { type: 'oneOff', year: 2026, quarter: 1 }, status: 'proposed', budget: { perVisitPrice: 800, visits: 1, annualEstimate: 800 } },
    { id: 'pi_4', planId: 'plan_2', propertyId: 'prop_2', serviceCode: 'REMV-TREE', targetSetId: 'ts_2', schedule: { type: 'oneOff', year: 2025, quarter: 3 }, status: 'draft', budget: { perVisitPrice: 1200, visits: 1, annualEstimate: 1200 } },
    { id: 'pi_budget_1', planId: 'plan_1', propertyId: 'prop_1', serviceCode: 'PRUN-BUDGET-ANNUAL', schedule: { type: 'oneOff', year: 2025 }, status: 'proposed', isBudgetProgram: true, totalBudget: 10000, containedItemIds: [], color: 'orange' },
    { id: 'pi_budget_2', planId: 'plan_1', propertyId: 'prop_1', serviceCode: 'REMV-BUDGET-ANNUAL', schedule: { type: 'oneOff', year: 2025 }, status: 'proposed', isBudgetProgram: true, totalBudget: 7500, containedItemIds: [], color: 'purple' },
];

const recommendations: Recommendation[] = [
    // --- Already scheduled recs (status: 'proposed' or higher) ---
    { id: 'rec_init_1', propertyId: 'prop_1', treeIds: ['tree_2'], programId: 'Crown Clean', kind: 'Pruning', perVisitPrice: 600, status: 'proposed', serviceCode: 'PRUN-CLEAN', proposedYear: 2026, proposedQuarter: 2 }, // Corresponds to pi_3 after scheduling
    { id: 'rsa_rec_1', propertyId: 'prop_1', treeIds: ['tree_1', 'tree_3'], programId: 'Deep Root Fertilization', kind: 'PHC', perVisitPrice: 350, status: 'proposed', serviceCode: 'PHC-FERT-PROG' }, // Corresponds to pi_1 & pi_2
    
    // --- Unscheduled recs for the palette ---
    { id: 'rec_2', propertyId: 'prop_1', treeIds: ['tree_7'], programId: 'Deep Root Fertilization', kind: 'PHC', perVisitPrice: 400, status: 'recommended', serviceCode: 'PHC-FERT-PROG', proposedYear: 2025, proposedQuarter: 2 },
    { id: 'rec_3', propertyId: 'prop_1', treeIds: ['tree_6'], programId: 'Structural Pruning (Young Tree)', kind: 'Pruning', perVisitPrice: 350, status: 'recommended', serviceCode: 'PRUN-STRUCT', proposedYear: 2025, proposedQuarter: 3 },
    { id: 'rec_4', propertyId: 'prop_1', treeIds: ['tree_9'], programId: 'Tree Removal', kind: 'Removal', perVisitPrice: 2500, status: 'recommended', serviceCode: 'REMV-TREE' },
    { id: 'rec_5', propertyId: 'prop_1', treeIds: ['tree_8'], programId: 'Stump Grinding', kind: 'Removal', perVisitPrice: 450, status: 'recommended', serviceCode: 'REMV-STUMP', proposedYear: 2025, proposedQuarter: 1 },
    { id: 'rec_6', propertyId: 'prop_1', treeIds: ['tree_10'], programId: 'Crown Clean', kind: 'Pruning', perVisitPrice: 250, status: 'recommended', serviceCode: 'PRUN-CLEAN', proposedYear: 2026, proposedQuarter: 2 },
    { id: 'rec_7', propertyId: 'prop_1', treeIds: ['tree_1'], programId: 'Root Collar Excavation', kind: 'General', perVisitPrice: 600, status: 'recommended', serviceCode: 'PHC-ROOT-RCX' },
    // A bundled rec example
    { id: 'rec_8', propertyId: 'prop_1', treeIds: ['tree_1'], programId: 'Crown Clean', kind: 'Pruning', perVisitPrice: 550, status: 'recommended', serviceCode: 'PRUN-CLEAN', proposedYear: 2025, proposedQuarter: 3 },
    { id: 'rec_9', propertyId: 'prop_1', treeIds: ['tree_3'], programId: 'Crown Clean', kind: 'Pruning', perVisitPrice: 400, status: 'recommended', serviceCode: 'PRUN-CLEAN', proposedYear: 2025, proposedQuarter: 3 },
    // Another PHC program
    { id: 'rec_10', propertyId: 'prop_1', treeIds: ['tree_6', 'tree_7', 'tree_8'], programId: 'Foliar Spray Program', kind: 'PHC', perVisitPrice: 700, status: 'recommended', serviceCode: 'PHC-FOLIAR-PROG' },
];
const workOrders: WorkOrder[] = [];

const scoutReports: ScoutReport[] = [
  { id: 'sr_1', propertyId: 'prop_1', name: '2025 Budget Walk', year: 2025, status: 'published', executiveSummary: 'Based on a high-level walkthrough, the property\'s tree population is in generally good health. Key budget considerations for 2025 should focus on structural pruning for mature oaks in the Clubhouse Lawn area to mitigate risk and proactive health treatments for the notable specimen trees. A total preliminary budget of $8,500 is recommended to address these priority needs.', showGranularPricing: true },
  { id: 'sr_2', propertyId: 'prop_1', name: '2026 Preliminary Outlook', year: 2026, status: 'draft', showGranularPricing: false },
];

const scoutItems: ScoutItem[] = [
    { id: 'si_1', scoutReportId: 'sr_1', sectionId: 'sec_1', title: 'Structural Pruning for Over-Extended Limbs', category: 'Pruning', notes: 'Several mature oaks have heavy, over-extended limbs that pose a risk to walkways and the clubhouse structure. Recommend reduction pruning to improve structure and safety.', estimatedBudget: 4500, images: [{id: simpleId(), url: 'https://images.pexels.com/photos/1579471/pexels-photo-1579471.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', notes: 'Heavy limb over walkway.'}], priority: 'Critical' },
    { id: 'si_2', scoutReportId: 'sr_1', sectionId: 'sec_1', title: 'Deep Root Fertilization Program', category: 'PHC', notes: 'Provide essential nutrients to the high-value oaks on the lawn to improve vigor and stress tolerance.', estimatedBudget: 1500, images: [], priority: 'Maintenance' },
    { id: 'si_3', scoutReportId: 'sr_1', sectionId: 'sec_2', title: 'PHC for Specimen Trees', category: 'PHC', notes: 'Ailing Sycamore and Magnolia require targeted Plant Health Care interventions, including pest management and soil amendments.', estimatedBudget: 2500, images: [{id: simpleId(), url: 'https://images.pexels.com/photos/1484439/pexels-photo-1484439.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', notes: 'Signs of chlorosis.'}], priority: 'Lower Priority' },
    { id: 'si_4_photo', scoutReportId: 'sr_1', sectionId: 'sec_1', title: 'Photo Note: Crack in limb', category: 'Pruning', notes: 'Observed a significant crack in a primary limb of the large oak near the path. Recommend closer inspection.', estimatedBudget: 0, images: [{id: simpleId(), url: 'https://images.pexels.com/photos/3613236/pexels-photo-3613236.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', notes: 'Crack detail.'}], location: { lat: 34.0531, lng: -118.2442 }, priority: 'Critical' },
    { id: 'si_5_photo', scoutReportId: 'sr_1', sectionId: 'sec_2', title: 'Photo Note: Fungal growth', category: 'PHC', notes: 'Fungal conks noted at the base of the sycamore.', estimatedBudget: 0, images: [{id: simpleId(), url: 'https://images.pexels.com/photos/1110079/pexels-photo-1110079.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', notes: 'Base of tree.'}], location: { lat: 34.0529, lng: -118.2452 }, priority: 'Maintenance' }
];

const portalMessages: PortalMessage[] = [
  { id: 'pmsg_1', reportId: 'sr_1', author: 'Client', text: 'Could we get a price for this area? The shrubs seem overgrown.', location: { lat: 34.0532, lng: -118.2458 }, createdAt: '2024-07-15T10:00:00Z' },
  { id: 'pmsg_2', reportId: 'sr_1', author: 'Arborist', text: 'Absolutely. We can add a proposal for shrub pruning to the plan.', createdAt: '2024-07-15T11:30:00Z' },
];


// --- FILTERS ---
export interface TreeFilters {
  species?: string;
  rsaProgramId?: string;
  recTemplateId?: string;
  year?: number;
  quarter?: 1 | 2 | 3 | 4;
  dbhMin?: number;
  dbhMax?: number;
}


// --- ZUSTAND STORE ---
interface AppState {
  // Data
  clients: Client[];
  properties: Property[];
  sections: Section[];
  trees: Tree[];
  recommendations: Recommendation[];
  recTemplates: RecTemplate[];
  targetSets: TargetSet[];
  plans: Plan[];
  planItems: PlanItem[];
  workOrders: WorkOrder[];
  scoutReports: ScoutReport[];
  scoutItems: ScoutItem[];
  portalMessages: PortalMessage[];
  userSettings: UserSettings;

  // UI State
  cartTreeIds: string[];
  activeDndItem: ActiveDndItem | null;
  hoveredGroupId: string | null;
  hoveredDndId: string | null;
  editingTree: Partial<Tree> | null;
  treeFilters: TreeFilters;
  isBulkEditing: boolean;
  isBulkAssigningRsa: boolean;
  bulkRsaWorkingTreeIds: string[];
  bulkAddTemplate: RecTemplate | null;
  bulkAssigningToBudgetContext: BulkAssigningToBudgetContext | null;


  // Actions
  addClient: (client: Omit<Client, 'id'>) => void;
  updateClient: (client: Client) => void;
  addProperty: (property: Omit<Property, 'id'>) => void;
  setCartTreeIds: (ids: string[]) => void;
  toggleTreeInCart: (id: string) => void;
  setActiveDndItem: (item: ActiveDndItem | null) => void;
  setHoveredGroupId: (id: string | null) => void;
  setHoveredDndId: (id: string | null) => void;
  updatePlanItemSchedule: (itemId: string, year: number, quarter?: 1 | 2 | 3 | 4) => void;
  updatePlanItemStatus: (itemId: string, status: PlanItem['status']) => void;
  updatePlanItemDetails: (itemId: string, details: Partial<Pick<PlanItem, 'budget' | 'totalBudget'>>) => void;
  scheduleMultiVisitRsa: (itemId: string, startYear: number, startQuarter: 1 | 2 | 3 | 4) => void;
  createPlanItemFromRecommendation: (rec: Recommendation, year: number, quarter: 1 | 2 | 3 | 4, budgetContainerId?: string) => void;
  unschedulePlanItems: (itemId: string) => void;
  saveCartAsTargetSet: (name: string, propertyId: string, newId?: string) => void;
  loadTargetSetIntoCart: (targetSetId: string) => void;
  addPlanItem: (item: Omit<PlanItem, 'id'>) => void;
  createRsaDraft: (serviceCode: string, targetSetId: string, propertyId: string, planId: string) => void;
  createBudgetProgram: (details: { propertyId: string, planId: string, serviceCode: string, year: number, totalBudget: number }) => void;
  createCustomBudgetProgram: (details: { propertyId: string, planId: string, year: number, totalBudget: number, name: string, category: 'PHC' | 'Pruning' | 'Removal' | 'General' }) => void;
  createAnnualProgram: (details: { propertyId: string, planId: string, year: number, name: string }) => void;
  scheduleRecommendationInProgram: (rec: Recommendation, programId: string) => void;
  copyBudgetProgram: (programId: string, targetYear: number, newBudget: number, itemActions: { [itemId: string]: 'move' | 'copy' }) => void;
  addPlanItemFromTemplate: (serviceCode: string, propertyId: string, year: number) => void;
  setEditingTree: (tree: Partial<Tree> | null) => void;
  saveTree: (treeData: Partial<Tree>) => void;
  deleteTree: (treeId: string) => void;
  addRecommendation: (serviceCode: string, treeId: string) => void;
  addTreeToRecommendation: (recId: string, treeId: string) => void;
  createBudgetRecommendation: (serviceCode: string, propertyId: string) => void;
  addRecommendationToTrees: (serviceCode: string, treeIds: string[], priceOverrides?: {[treeId: string]: number}, schedule?: { year?: number, quarter?: 1|2|3|4 }) => void;
  addRecommendationToEditingTree: (serviceCode: string) => void;
  removeRecommendationFromEditingTree: (recId: string) => void;
  updateRecommendationDetails: (recId: string, details: Partial<Pick<Recommendation, 'notes' | 'inputs' | 'proposedYear' | 'proposedQuarter' | 'perVisitPrice' | 'tags'>>) => void;
  deleteRecommendation: (recId: string) => void;
  renewRsaServices: (details: { propertyId: string, planId: string, targetYear: number, services: ProgramService[] }) => void;
  updateRsaProgramBudget: (planId: string, programKey: string, budget: number) => void;
  addSection: (section: Omit<Section, 'id'>) => void;
  updateSection: (sectionId: string, details: Partial<Omit<Section, 'id' | 'propertyId'>>) => void;
  deleteSection: (sectionId: string) => void;
  setTreeFilters: (filters: TreeFilters) => void;
  clearTreeFilters: () => void;
  toggleTreeInRsaProgram: (treeId: string, program: RsaProgram) => { confirmation: string };
  toggleTreesInRsaProgram: (treeIds: string[], program: RsaProgram, action: 'add' | 'remove') => { confirmation: string };
  setIsBulkEditing: (isEditing: boolean) => void;
  setIsBulkAssigningRsa: (isAssigning: boolean) => void;
  toggleTreeInBulkRsaWorkingSet: (treeId: string) => void;
  setBulkAddTemplate: (template: RecTemplate | null) => void;
  movePlanItemToBudget: (itemId: string, budgetId: string) => void;
  startBulkAssignToBudget: (recommendations: Recommendation[], year: number, category: string) => void;
  confirmBulkAssignToBudget: (quarter: 1 | 2 | 3 | 4) => void;
  cancelBulkAssignToBudget: () => void;
  addScoutReport: (report: Omit<ScoutReport, 'id'>) => ScoutReport;
  updateScoutReport: (reportId: string, details: Partial<Omit<ScoutReport, 'id'>>) => void;
  deleteScoutReport: (reportId: string) => void;
  addScoutItem: (item: Omit<ScoutItem, 'id'>) => ScoutItem;
  addScoutItems: (items: Omit<ScoutItem, 'id'>[]) => void;
  updateScoutItem: (itemId: string, details: Partial<Omit<ScoutItem, 'id'>>) => void;
  deleteScoutItem: (itemId: string) => void;
  setScoutReportPricingView: (reportId: string, showGranular: boolean) => void;
  addPortalMessage: (message: Omit<PortalMessage, 'id' | 'author' | 'createdAt'>) => void;
  updateUserSettings: (settings: Partial<UserSettings>) => void;
}

export const useStore = create<AppState>((set, get) => ({
  // --- INITIAL STATE ---
  clients, properties, sections, trees, recommendations, recTemplates, targetSets, plans, planItems, workOrders, scoutReports, scoutItems,
  portalMessages, userSettings,
  cartTreeIds: [],
  activeDndItem: null,
  hoveredGroupId: null,
  hoveredDndId: null,
  editingTree: null,
  treeFilters: {},
  isBulkEditing: false,
  isBulkAssigningRsa: false,
  bulkRsaWorkingTreeIds: [],
  bulkAddTemplate: null,
  bulkAssigningToBudgetContext: null,

  // --- ACTIONS ---
  addClient: (client) => set(produce(state => {
      state.clients.push({ ...client, id: `client_${simpleId()}` });
  })),
  updateClient: (client) => set(produce(state => {
      const index = state.clients.findIndex(c => c.id === client.id);
      if (index !== -1) {
          state.clients[index] = client;
      }
  })),
  addProperty: (property) => set(produce(state => {
      state.properties.push({ ...property, id: `prop_${simpleId()}` });
  })),
  setCartTreeIds: (ids) => set({ cartTreeIds: ids }),
  toggleTreeInCart: (treeId) => set(produce(state => {
      const cartSet = new Set(state.cartTreeIds);
      if (cartSet.has(treeId)) {
          cartSet.delete(treeId);
      } else {
          cartSet.add(treeId);
      }
      state.cartTreeIds = Array.from(cartSet);
  })),
  setActiveDndItem: (item) => set({ activeDndItem: item }),
  setHoveredGroupId: (id) => set({ hoveredGroupId: id }),
  setHoveredDndId: (id) => set({ hoveredDndId: id }),
  setEditingTree: (tree) => set({ editingTree: tree }),
  
  updatePlanItemSchedule: (itemId, year, quarter) => set(produce(state => {
      const item = state.planItems.find(i => i.id === itemId);
      if (item) {
          item.schedule.year = year;
          if (item.isBudgetProgram || item.isRsaProgram) {
            item.schedule.quarter = undefined;
            // Also update contained items
            if(item.containedItemIds) {
                item.containedItemIds.forEach(id => {
                    const contained = state.planItems.find(p => p.id === id);
                    if(contained) contained.schedule.year = year;
                });
            }
          } else {
             item.schedule.quarter = quarter;
          }
          if (item.status === 'draft') item.status = 'proposed';
      }
  })),

  updatePlanItemStatus: (itemId, status) => set(produce(state => {
      const item = state.planItems.find(i => i.id === itemId);
      if (item) item.status = status;
  })),
  
  updatePlanItemDetails: (itemId, details) => set(produce(state => {
      const item = state.planItems.find(i => i.id === itemId);
      if(item) {
          if (details.budget) {
            item.budget = { ...item.budget, ...details.budget };
          }
          if (details.totalBudget !== undefined) {
              item.totalBudget = details.totalBudget;
          }
      }
  })),

  scheduleMultiVisitRsa: (itemId, startYear, startQuarter) => set(produce(state => {
      const draftItem = state.planItems.find(pi => pi.id === itemId);
      if (!draftItem || draftItem.status !== 'draft') return;

      const template = state.recTemplates.find(t => t.serviceCode === draftItem.serviceCode);
      if (!template || !template.visitsPerYear || template.visitsPerYear <= 1) {
        draftItem.schedule = { ...draftItem.schedule, year: startYear, quarter: startQuarter };
        draftItem.status = 'proposed';
        return;
      }
      
      const visits = template.visitsPerYear;
      const spacing = Math.floor(4 / visits);
      const newGroupId = `group_${simpleId()}`;

      state.planItems = state.planItems.filter(pi => pi.id !== itemId);
      
      let currentYear = startYear;
      let currentQuarter = startQuarter;

      for (let i = 0; i < visits; i++) {
          const newId = `pi_${simpleId()}`;
          const newItem: PlanItem = {
              ...draftItem,
              id: newId,
              groupId: newGroupId,
              visitNumber: i + 1,
              status: 'proposed',
              schedule: { type: 'rsa', year: currentYear, quarter: currentQuarter as 1|2|3|4 }
          };
          state.planItems.push(newItem);
          
          currentQuarter += spacing;
          if (currentQuarter > 4) {
              currentQuarter -= 4;
              currentYear++;
          }
      }
  })),

  createPlanItemFromRecommendation: (rec, year, quarter, budgetContainerId) => set(produce(state => {
    const plan = state.plans.find(p => p.propertyId === rec.propertyId);
    const template = state.recTemplates.find(t => t.serviceCode === rec.serviceCode);
    if (!plan || !template) return;

    const originalRec = state.recommendations.find(r => r.id === rec.id);
    if (originalRec) originalRec.status = 'proposed';

    if (template.unitBasis === 'budget') {
        const existingBudgets = state.planItems.filter(p => p.isBudgetProgram && p.schedule.year === year);
        const newBudgetProgram: PlanItem = {
            id: `pi_${simpleId()}`, planId: plan.id, propertyId: rec.propertyId, serviceCode: rec.serviceCode,
            recommendationId: rec.id, schedule: { type: 'oneOff', year: year }, status: 'proposed',
            isBudgetProgram: true, totalBudget: 5000, containedItemIds: [],
            color: BUDGET_COLORS[existingBudgets.length % BUDGET_COLORS.length],
        };
        state.planItems.push(newBudgetProgram);
        return;
    }

    let targetSetId = state.targetSets.find(ts => {
        if (!rec.treeIds || ts.treeIds.length !== rec.treeIds.length) return false;
        return [...ts.treeIds].sort().join(',') === [...rec.treeIds].sort().join(',');
    })?.id;

    if (!targetSetId && rec.treeIds?.length) {
        const tree = state.trees.find(t => t.id === rec.treeIds?.[0]);
        const speciesName = tree?.species?.split('(')[0].trim() || 'Unknown Tree';
        const targetSetName = `${speciesName} (#${tree?.id.slice(-4)})`;
        targetSetId = `ts_${simpleId()}`;
        state.targetSets.push({ id: targetSetId, propertyId: rec.propertyId, name: targetSetName, treeIds: rec.treeIds || [] });
    }

    const budgetContainer = budgetContainerId ? state.planItems.find(p => p.id === budgetContainerId) : null;
    const finalYear = budgetContainer ? budgetContainer.schedule.year : year;
    const visits = template.visitsPerYear || 1;
    const isRsa = visits > 1;

    const baseItem: Omit<PlanItem, 'id' | 'schedule' | 'groupId' | 'visitNumber'> = {
      planId: plan.id,
      propertyId: rec.propertyId,
      targetSetId: targetSetId,
      serviceCode: rec.serviceCode,
      recommendationId: rec.id,
      status: 'proposed',
      containerId: budgetContainer?.id,
      color: budgetContainer?.color,
      budget: { perVisitPrice: rec.perVisitPrice, visits: visits, annualEstimate: rec.perVisitPrice * visits }
    };

    const newItems: PlanItem[] = [];
    if (isRsa) {
        const spacing = Math.floor(4 / visits);
        const newGroupId = `group_${simpleId()}`;
        let currentYear = finalYear;
        let currentQuarter = quarter;

        for (let i = 0; i < visits; i++) {
            newItems.push({
                ...baseItem,
                id: `pi_${simpleId()}`,
                groupId: newGroupId,
                visitNumber: i + 1,
                schedule: { type: 'rsa', year: currentYear, quarter: currentQuarter as 1 | 2 | 3 | 4 }
            });
            currentQuarter += spacing;
            if (currentQuarter > 4) { currentQuarter -= 4; currentYear++; }
        }
    } else {
        newItems.push({
            ...baseItem,
            id: `pi_${simpleId()}`,
            schedule: { type: 'oneOff', year: finalYear, quarter: quarter as 1 | 2 | 3 | 4 }
        });
    }

    state.planItems.push(...newItems);
    
    if (budgetContainerId) {
        const containerIndex = state.planItems.findIndex(p => p.id === budgetContainerId);
        if (containerIndex > -1) {
            const container = state.planItems[containerIndex];
            const currentIds = container.containedItemIds || [];
            const newItemIds = newItems.map(item => item.id);
            container.containedItemIds = [...currentIds, ...newItemIds.filter(id => !currentIds.includes(id))];
        }
    }
  })),

  unschedulePlanItems: (itemId) => set(produce(state => {
      const item = state.planItems.find(i => i.id === itemId);
      if (!item) return;

      const itemsToRemove = item.groupId 
          ? state.planItems.filter(i => i.groupId === item.groupId)
          : [item];
      
      const itemIdsToRemove = new Set(itemsToRemove.map(i => i.id));
      const recIdsToReset = new Set(itemsToRemove.map(i => i.recommendationId).filter(Boolean));

      state.recommendations.forEach(rec => {
          if (recIdsToReset.has(rec.id)) {
              rec.status = 'recommended';
          }
      });

      state.planItems = state.planItems.filter(pi => !itemIdsToRemove.has(pi.id));

      state.planItems.forEach(p => {
          if (p.isBudgetProgram && p.containedItemIds) {
              p.containedItemIds = p.containedItemIds.filter(id => !itemIdsToRemove.has(id));
          }
      });
  })),

  saveCartAsTargetSet: (name, propertyId, newId) => set(produce(state => {
      const id = newId || `ts_${simpleId()}`;
      state.targetSets.push({ id, propertyId, name, treeIds: state.cartTreeIds });
  })),

  loadTargetSetIntoCart: (targetSetId) => {
      const targetSet = get().targetSets.find(ts => ts.id === targetSetId);
      if (targetSet) set({ cartTreeIds: [...targetSet.treeIds] });
  },
  
  addPlanItem: (item) => set(produce(state => {
      const newId = `pi_${simpleId()}`;
      const template = state.recTemplates.find(t => t.serviceCode === item.serviceCode);
      
      let finalItem: PlanItem = { id: newId, ...item };
      
      if (template?.unitBasis === 'budget') {
          const existingBudgets = state.planItems.filter(p => p.isBudgetProgram);
          finalItem.isBudgetProgram = true;
          finalItem.containedItemIds = [];
          finalItem.totalBudget = 5000;
          finalItem.schedule.quarter = undefined;
          finalItem.color = BUDGET_COLORS[existingBudgets.length % BUDGET_COLORS.length];
      }
      
      state.planItems.push(finalItem);
  })),

  createRsaDraft: (serviceCode, targetSetId, propertyId, planId) => set(produce(state => {
    const template = state.recTemplates.find(t => t.serviceCode === serviceCode);
    const targetSet = state.targetSets.find(ts => ts.id === targetSetId);
    if (!template || !targetSet) return;
    
    let perVisitPrice = 0;
    targetSet.treeIds.forEach(treeId => {
        const tree = state.trees.find(t => t.id === treeId);
        if (tree) {
            perVisitPrice += priceCalculator(template, { dbhInches: tree.dbh }).perVisitPrice;
        }
    });

    const newItem: Omit<PlanItem, 'id'> = {
        planId,
        propertyId,
        targetSetId,
        serviceCode,
        schedule: {
            type: 'rsa',
            year: new Date().getFullYear(),
        },
        status: 'draft',
        budget: {
            perVisitPrice: perVisitPrice,
            visits: template.visitsPerYear || 1,
            annualEstimate: perVisitPrice * (template.visitsPerYear || 1),
        }
    };
    state.planItems.push({ ...newItem, id: `pi_${simpleId()}` });
  })),
  
  createBudgetProgram: (details) => set(produce(state => {
      const { propertyId, planId, serviceCode, year, totalBudget } = details;
      const existingBudgets = state.planItems.filter(p => p.isBudgetProgram && p.schedule.year === year);
      const newProgram: PlanItem = {
          id: `pi_${simpleId()}`,
          planId,
          propertyId,
          serviceCode,
          schedule: { type: 'oneOff', year },
          status: 'proposed',
          isBudgetProgram: true,
          totalBudget,
          containedItemIds: [],
          color: BUDGET_COLORS[existingBudgets.length % BUDGET_COLORS.length],
      };
      state.planItems.push(newProgram);
  })),

  createCustomBudgetProgram: (details) => set(produce(state => {
    const { propertyId, planId, year, totalBudget, name, category } = details;

    const newServiceCode = `CUST-${category.toUpperCase()}-${simpleId()}`;
    const newTemplate: RecTemplate = {
        id: `rt_${simpleId()}`,
        serviceCode: newServiceCode,
        name: name,
        descriptionShort: `Custom budget for ${category} services.`,
        category: category,
        pricingRuleId: 'time_flat_per_visit', // a generic one is fine for budgets
        unitBasis: 'budget',
        visitsPerYear: 1,
        defaultInputs: { estHours: 10 }
    };
    state.recTemplates.push(newTemplate);

    const existingBudgets = state.planItems.filter(p => p.isBudgetProgram && p.schedule.year === year);
    const newProgram: PlanItem = {
        id: `pi_${simpleId()}`,
        planId,
        propertyId,
        serviceCode: newServiceCode, // using the new one
        schedule: { type: 'oneOff', year },
        status: 'proposed',
        isBudgetProgram: true,
        totalBudget,
        containedItemIds: [],
        color: BUDGET_COLORS[existingBudgets.length % BUDGET_COLORS.length],
    };
    state.planItems.push(newProgram);
  })),

  createAnnualProgram: (details) => set(produce(state => {
    const { propertyId, planId, year, name } = details;

    const newServiceCode = `CUST-ANNUAL-${simpleId()}`;
    const newTemplate: RecTemplate = {
        id: `rt_${simpleId()}`,
        serviceCode: newServiceCode,
        name: name,
        descriptionShort: `Custom annual program container for ${year}.`,
        category: 'General',
        pricingRuleId: 'time_flat_per_visit',
        unitBasis: 'budget',
        visitsPerYear: 1,
    };
    state.recTemplates.push(newTemplate);

    const newProgram: PlanItem = {
        id: `pi_${simpleId()}`,
        planId,
        propertyId,
        serviceCode: newServiceCode,
        schedule: { type: 'oneOff', year },
        status: 'proposed',
        isRsaProgram: true,
        containedItemIds: [],
        color: 'green',
    };
    state.planItems.push(newProgram);
  })),

  scheduleRecommendationInProgram: (rec, programId) => set(produce(state => {
      const program = state.planItems.find(p => p.id === programId);
      const template = state.recTemplates.find(t => t.serviceCode === rec.serviceCode);
      if (!program || !template) return;

      const originalRec = state.recommendations.find(r => r.id === rec.id);
      if (originalRec) originalRec.status = 'proposed';
      
      let targetSetId = state.targetSets.find(ts => {
        if (!rec.treeIds || ts.treeIds.length !== rec.treeIds.length) return false;
        return [...ts.treeIds].sort().join(',') === [...rec.treeIds].sort().join(',');
      })?.id;

      if (!targetSetId && rec.treeIds?.length) {
          const targetSetName = `${rec.programId} on ${rec.treeIds.length} tree(s)`;
          targetSetId = `ts_${simpleId()}`;
          state.targetSets.push({ id: targetSetId, propertyId: rec.propertyId, name: targetSetName, treeIds: rec.treeIds || [] });
      }

      const visits = template.visitsPerYear || 1;
      const isRsa = visits > 1;
      const year = program.schedule.year;

      const baseItem: Omit<PlanItem, 'id' | 'schedule' | 'groupId' | 'visitNumber'> = {
          planId: program.planId,
          propertyId: rec.propertyId,
          targetSetId: targetSetId,
          serviceCode: rec.serviceCode,
          recommendationId: rec.id,
          status: 'proposed',
          containerId: program.id,
          color: program.color,
          budget: { perVisitPrice: rec.perVisitPrice, visits: visits, annualEstimate: rec.perVisitPrice * visits }
      };

      const newItems: PlanItem[] = [];
      if (isRsa) {
          const spacing = Math.floor(4 / visits);
          let startQuarter: 1 | 2 | 3 | 4 = 2;
          if (visits === 4) startQuarter = 1;
          if (visits === 3) startQuarter = 2;
          if (visits === 2) startQuarter = 2;
          if (visits === 1) startQuarter = 2;

          const newGroupId = `group_${simpleId()}`;
          let currentQuarter = startQuarter;

          for (let i = 0; i < visits; i++) {
              newItems.push({
                  ...baseItem,
                  id: `pi_${simpleId()}`,
                  groupId: newGroupId,
                  visitNumber: i + 1,
                  schedule: { type: 'rsa', year: year, quarter: currentQuarter as 1 | 2 | 3 | 4 }
              });
              currentQuarter += spacing;
              if (currentQuarter > 4) { currentQuarter -= 4; }
          }
      } else {
          newItems.push({
              ...baseItem,
              id: `pi_${simpleId()}`,
              schedule: { type: 'oneOff', year: year, quarter: rec.proposedQuarter || 2 }
          });
      }

      state.planItems.push(...newItems);
      
      const containerIndex = state.planItems.findIndex(p => p.id === programId);
      if (containerIndex > -1) {
          const container = state.planItems[containerIndex];
          const currentIds = container.containedItemIds || [];
          const newItemIds = newItems.map(item => item.id);
          container.containedItemIds = [...currentIds, ...newItemIds.filter(id => !currentIds.includes(id))];
      }
  })),

  copyBudgetProgram: (programId, targetYear, newBudget, itemActions) => set(produce(state => {
    const programToCopy = state.planItems.find(p => p.id === programId);
    if (!programToCopy || !programToCopy.isBudgetProgram) return;

    // 1. Create the new budget program shell
    const newProgram: PlanItem = {
      ...programToCopy,
      id: `pi_${simpleId()}`,
      schedule: { ...programToCopy.schedule, year: targetYear },
      totalBudget: newBudget,
      containedItemIds: [],
    };
    state.planItems.push(newProgram);

    // This is needed to modify the original program's contained items list
    const originalProgramIndex = state.planItems.findIndex(p => p.id === programId);
    if(originalProgramIndex === -1) return;

    // 2. Process item actions
    Object.entries(itemActions).forEach(([itemId, action]) => {
      const itemIndex = state.planItems.findIndex(p => p.id === itemId);
      if (itemIndex === -1) return;

      if (action === 'move') {
        const itemToMove = state.planItems[itemIndex];
        itemToMove.containerId = newProgram.id;
        itemToMove.schedule.year = targetYear;
        itemToMove.color = newProgram.color;

        // Add to new program's list
        if(newProgram.containedItemIds) newProgram.containedItemIds.push(itemId);

        // Remove from old program's list
        const oldProgram = state.planItems[originalProgramIndex];
        if (oldProgram.containedItemIds) {
          oldProgram.containedItemIds = oldProgram.containedItemIds.filter(id => id !== itemId);
        }
      } else if (action === 'copy') {
        const itemToCopy = state.planItems[itemIndex];
        const newItem: PlanItem = {
          ...itemToCopy,
          id: `pi_${simpleId()}`,
          containerId: newProgram.id,
          schedule: { ...itemToCopy.schedule, year: targetYear },
          color: newProgram.color,
          // Reset status if needed, or keep it
          // status: 'proposed', 
        };
        state.planItems.push(newItem);
        if(newProgram.containedItemIds) newProgram.containedItemIds.push(newItem.id);
      }
    });

  })),

  addPlanItemFromTemplate: (serviceCode, propertyId, year) => set(produce(state => {
    const template = state.recTemplates.find(t => t.serviceCode === serviceCode);
    const plan = state.plans.find(p => p.propertyId === propertyId);
    if (!template || !plan || template.unitBasis !== 'budget') return;

    const existingBudgets = state.planItems.filter(p => p.isBudgetProgram);
    const newItem: PlanItem = {
      id: `pi_${simpleId()}`,
      planId: plan.id,
      propertyId,
      serviceCode: template.serviceCode,
      schedule: { type: 'oneOff', year },
      status: 'proposed',
      isBudgetProgram: true,
      totalBudget: 5000,
      containedItemIds: [],
      color: BUDGET_COLORS[existingBudgets.length % BUDGET_COLORS.length],
    };
    state.planItems.push(newItem);
  })),

  saveTree: (treeData) => set(produce(state => {
      const processSectionFromText = (tree: Partial<Tree>) => {
        if (tree.sectionId && !tree.sectionId.startsWith('sec_')) {
          const sectionName = tree.sectionId;
          const existingSection = state.sections.find(s => s.propertyId === tree.propertyId && s.name.toLowerCase() === sectionName.toLowerCase());
          if (existingSection) {
            tree.sectionId = existingSection.id;
          } else {
            const newSection: Section = { id: `sec_${simpleId()}`, propertyId: tree.propertyId!, name: sectionName };
            state.sections.push(newSection);
            tree.sectionId = newSection.id;
          }
        }
      };

      const autoAssignSectionByLocation = (tree: Partial<Tree>) => {
        if (tree.location && tree.propertyId) {
            const propertySections = state.sections.filter(s => s.propertyId === tree.propertyId && s.coords);
            let assigned = false;
            for (const section of propertySections) {
                if (section.coords && pointInPolygon(tree.location, section.coords)) {
                    tree.sectionId = section.id;
                    assigned = true;
                    break;
                }
            }
            if (!assigned && tree.sectionId?.startsWith('sec_')) {
              tree.sectionId = undefined;
            }
        }
      };
      
      if (treeData.id) {
          const index = state.trees.findIndex(t => t.id === treeData.id);
          if (index !== -1) {
              const updatedTree = { ...state.trees[index], ...treeData };
              processSectionFromText(updatedTree);
              autoAssignSectionByLocation(updatedTree);
              state.trees[index] = updatedTree as Tree;
          }
      } else {
          const newId = `tree_${simpleId()}`;
          let newTree: Partial<Tree> = { ...treeData, id: newId };
          
          processSectionFromText(newTree);
          autoAssignSectionByLocation(newTree);
          
          if (newTree.recommendations) {
              newTree.recommendations.forEach(rec => {
                  const newRec = { ...rec, treeIds: [newId], propertyId: newTree.propertyId! };
                  state.recommendations.push(newRec);
              });
              delete newTree.recommendations;
          }
          state.trees.push(newTree as Tree);
      }
  })),

  deleteTree: (treeId) => set(produce(state => {
      state.trees = state.trees.filter(t => t.id !== treeId);
      state.targetSets.forEach(ts => {
        ts.treeIds = ts.treeIds.filter(id => id !== treeId);
      });
  })),

  addRecommendation: (serviceCode, treeId) => set(produce(state => {
      const template = state.recTemplates.find(t => t.serviceCode === serviceCode);
      const tree = state.trees.find(t => t.id === treeId);
      if (!template || !tree) return;
      
      const newRec: Recommendation = {
        id: `rec_${simpleId()}`,
        propertyId: tree.propertyId,
        treeIds: [treeId],
        programId: template.name,
        kind: template.category,
        perVisitPrice: priceCalculator(template, { ...template.defaultInputs, dbhInches: tree.dbh }).perVisitPrice,
        status: 'recommended',
        serviceCode: template.serviceCode,
        notes: '',
        inputs: { ...template.defaultInputs, dbhInches: tree.dbh },
      };
      state.recommendations.push(newRec);
  })),

  addTreeToRecommendation: (recId, treeId) => set(produce(state => {
    const rec = state.recommendations.find(r => r.id === recId);
    const tree = state.trees.find(t => t.id === treeId);
    if (!rec || !tree || rec.treeIds?.includes(treeId)) return;
    
    const template = state.recTemplates.find(t => t.serviceCode === rec.serviceCode);
    if (!template) return;
    
    if (!rec.treeIds) rec.treeIds = [];
    rec.treeIds.push(treeId);
    
    // Recalculate price: Add new tree's price to existing total
    const newTreePrice = priceCalculator(template, { ...template.defaultInputs, dbhInches: tree.dbh }).perVisitPrice;
    rec.perVisitPrice += newTreePrice;
  })),

  createBudgetRecommendation: (serviceCode, propertyId) => set(produce(state => {
      const template = state.recTemplates.find(t => t.serviceCode === serviceCode);
      if (!template || template.unitBasis !== 'budget') return;
      
      const newRec: Recommendation = {
        id: `rec_${simpleId()}`,
        propertyId: propertyId,
        programId: template.name,
        kind: template.category,
        perVisitPrice: priceCalculator(template, { ...template.defaultInputs }).perVisitPrice,
        status: 'recommended',
        serviceCode: template.serviceCode,
        notes: '',
        inputs: { ...template.defaultInputs },
      };
      state.recommendations.push(newRec);
  })),

  addRecommendationToTrees: (serviceCode, treeIds, priceOverrides, schedule) => set(produce(state => {
      const template = state.recTemplates.find(t => t.serviceCode === serviceCode);
      if (!template) return;

      treeIds.forEach(treeId => {
          const tree = state.trees.find(t => t.id === treeId);
          if (!tree) return;

          const existingRec = state.recommendations.find(r => 
              r.treeIds?.includes(treeId) &&
              r.serviceCode === serviceCode &&
              r.proposedYear === schedule?.year &&
              r.proposedQuarter === schedule?.quarter
          );

          const perVisitPrice = priceOverrides?.[treeId] ?? priceCalculator(template, { ...template.defaultInputs, dbhInches: tree.dbh }).perVisitPrice;

          if (existingRec) {
              existingRec.perVisitPrice = perVisitPrice;
          } else {
              const newRec: Recommendation = {
                id: `rec_${simpleId()}`,
                propertyId: tree.propertyId,
                treeIds: [treeId],
                programId: template.name,
                kind: template.category,
                perVisitPrice,
                status: 'recommended',
                serviceCode: template.serviceCode,
                notes: '',
                inputs: { ...template.defaultInputs, dbhInches: tree.dbh },
                proposedYear: schedule?.year,
                proposedQuarter: schedule?.quarter,
              };
              state.recommendations.push(newRec);
          }
      });
  })),

  addRecommendationToEditingTree: (serviceCode) => set(produce(state => {
    const template = state.recTemplates.find(t => t.serviceCode === serviceCode);
    const tree = state.editingTree;
    if (!template || !tree) return;

    const newRec: Recommendation = {
      id: `rec_${simpleId()}`,
      propertyId: tree.propertyId!,
      programId: template.name,
      kind: template.category,
      perVisitPrice: priceCalculator(template, { ...template.defaultInputs, dbhInches: tree.dbh }).perVisitPrice,
      status: 'recommended',
      serviceCode: template.serviceCode,
      notes: '',
      inputs: { ...template.defaultInputs, dbhInches: tree.dbh },
    };
    if (!tree.recommendations) tree.recommendations = [];
    tree.recommendations.push(newRec);
  })),

  removeRecommendationFromEditingTree: (recId) => set(produce(state => {
      if (state.editingTree && state.editingTree.recommendations) {
          state.editingTree.recommendations = state.editingTree.recommendations.filter(r => r.id !== recId);
      }
  })),

  updateRecommendationDetails: (recId, details) => set(produce(state => {
      let rec = state.recommendations.find(r => r.id === recId) || state.editingTree?.recommendations?.find(r => r.id === recId);
      if (rec) {
          Object.assign(rec, details);
          if (details.inputs && !details.perVisitPrice) {
              const template = state.recTemplates.find(t => t.serviceCode === rec.serviceCode);
              if (template) {
                  const treeDbh = state.trees.find(t => t.id === rec.treeIds?.[0])?.dbh ?? state.editingTree?.dbh;
                  const finalInputs = { ...rec.inputs, dbhInches: rec.inputs?.dbhInches ?? treeDbh };
                  rec.perVisitPrice = priceCalculator(template, finalInputs).perVisitPrice;
              }
          }
      }
  })),
  
  deleteRecommendation: (recId) => set(produce(state => {
      state.recommendations = state.recommendations.filter(r => r.id !== recId);
  })),

  renewRsaServices: (details) => set(produce(state => {
    const { propertyId, planId, targetYear, services } = details;
    services.forEach(service => {
      const newItem: Omit<PlanItem, 'id'> = {
        planId,
        propertyId,
        targetSetId: service.targetSet.id,
        serviceCode: service.template.serviceCode,
        schedule: {
          type: 'rsa',
          year: targetYear,
        },
        status: 'draft',
        budget: {
          perVisitPrice: service.perVisitPrice,
          visits: service.visits,
          annualEstimate: service.annualCost,
        },
        isRenewal: true,
      };
      state.planItems.push({ ...newItem, id: `pi_${simpleId()}` });
    });
  })),

  updateRsaProgramBudget: (planId, programKey, budget) => set(produce(state => {
      const plan = state.plans.find(p => p.id === planId);
      if (plan) {
          if (!plan.budgetOverrides) plan.budgetOverrides = {};
          plan.budgetOverrides[programKey] = budget;

          const [year, category] = programKey.split('-');
          state.planItems.forEach(item => {
              const template = state.recTemplates.find(t => t.serviceCode === item.serviceCode);
              if (item.planId === planId && item.schedule.year === parseInt(year) && template?.category === category) {
                  if (item.budget) item.budget.isOverridden = true;
              }
          });
      }
  })),

  addSection: (section) => set(produce(state => {
      state.sections.push({ ...section, id: `sec_${simpleId()}` });
  })),

  updateSection: (sectionId, details) => set(produce(state => {
    const section = state.sections.find(s => s.id === sectionId);
    if (section) {
        if(details.name) section.name = details.name;
        if(details.coords) section.coords = details.coords;
    }
  })),

  deleteSection: (sectionId) => set(produce(state => {
      state.sections = state.sections.filter(s => s.id !== sectionId);
      state.trees.forEach(tree => {
        if (tree.sectionId === sectionId) {
            tree.sectionId = undefined;
        }
      });
  })),

  setTreeFilters: (filters) => set(state => ({
      treeFilters: { ...state.treeFilters, ...filters }
  })),

  clearTreeFilters: () => set({ treeFilters: {} }),
  
  toggleTreeInRsaProgram: (treeId, program) => {
      let confirmation = '';
      set(produce(state => {
        const targetSet = state.targetSets.find(ts => ts.id === program.targetSetId);
        if (!targetSet) return;
        
        const treeIdsSet = new Set(targetSet.treeIds);
        const tree = state.trees.find(t => t.id === treeId);
        const template = state.recTemplates.find(t => t.serviceCode === program.serviceCode);
        if (!tree || !template) return;

        const treeCost = priceCalculator(template, {dbhInches: tree.dbh}).perVisitPrice * (template.visitsPerYear || 1);

        if (treeIdsSet.has(treeId)) {
            treeIdsSet.delete(treeId);
            confirmation = `Removed from ${program.name}. Annual budget - $${treeCost.toLocaleString()}.`;
            
            const recIndex = state.recommendations.findIndex(rec => 
                rec.serviceCode === program.serviceCode && 
                rec.treeIds?.includes(treeId) &&
                !rec.proposedYear &&
                rec.status === 'recommended'
            );
            if (recIndex > -1) {
                state.recommendations.splice(recIndex, 1);
            }
        } else {
            treeIdsSet.add(treeId);
            confirmation = `Added to ${program.name}. Annual budget + $${treeCost.toLocaleString()}.`;
            
            const newRec: Recommendation = {
                id: `rec_${simpleId()}`,
                propertyId: tree.propertyId,
                treeIds: [treeId],
                programId: template.name,
                kind: template.category,
                perVisitPrice: priceCalculator(template, { dbhInches: tree.dbh }).perVisitPrice,
                status: 'recommended',
                serviceCode: template.serviceCode,
            };
            state.recommendations.push(newRec);
        }
        targetSet.treeIds = Array.from(treeIdsSet);

        program.planItemIds.forEach(planItemId => {
            const planItem = state.planItems.find(pi => pi.id === planItemId);
            if (planItem && template && planItem.budget && !planItem.budget.isOverridden) {
                const newAnnualEstimate = targetSet.treeIds.reduce((sum, tId) => {
                    const currentTree = state.trees.find(t => t.id === tId);
                    if (!currentTree) return sum;
                    const perVisitPrice = planItem.budget?.priceOverrides?.[tId] ?? priceCalculator(template, {dbhInches: currentTree.dbh}).perVisitPrice;
                    return sum + perVisitPrice;
                }, 0) * (template.visitsPerYear || 1);
                
                planItem.budget.annualEstimate = Math.round(newAnnualEstimate);
                planItem.budget.perVisitPrice = Math.round(newAnnualEstimate / (template.visitsPerYear || 1));
            }
        });
      }));
      return { confirmation };
  },

  toggleTreesInRsaProgram: (treeIds, program, action) => {
      let confirmation = '';
      let treesChanged = 0;
      let costChange = 0;

      set(produce(state => {
        const targetSet = state.targetSets.find(ts => ts.id === program.targetSetId);
        if (!targetSet) return;
        const template = state.recTemplates.find(t => t.serviceCode === program.serviceCode);
        if (!template) return;

        const currentTreeIds = new Set(targetSet.treeIds);

        treeIds.forEach(treeId => {
            const tree = state.trees.find(t => t.id === treeId);
            if (!tree) return;
            
            const treeCost = priceCalculator(template, {dbhInches: tree.dbh}).perVisitPrice * (template.visitsPerYear || 1);
            const isMember = currentTreeIds.has(treeId);

            if (action === 'add' && !isMember) {
                currentTreeIds.add(treeId);
                treesChanged++;
                costChange += treeCost;

                const newRec: Recommendation = {
                    id: `rec_${simpleId()}`,
                    propertyId: tree.propertyId,
                    treeIds: [treeId],
                    programId: template.name,
                    kind: template.category,
                    perVisitPrice: priceCalculator(template, { dbhInches: tree.dbh }).perVisitPrice,
                    status: 'recommended',
                    serviceCode: template.serviceCode,
                };
                state.recommendations.push(newRec);
            } else if (action === 'remove' && isMember) {
                currentTreeIds.delete(treeId);
                treesChanged++;
                costChange -= treeCost;
                
                const recIndex = state.recommendations.findIndex(rec => 
                    rec.serviceCode === program.serviceCode && 
                    rec.treeIds?.includes(treeId) &&
                    !rec.proposedYear &&
                    rec.status === 'recommended'
                );
                if (recIndex > -1) {
                    state.recommendations.splice(recIndex, 1);
                }
            }
        });

        targetSet.treeIds = Array.from(currentTreeIds);
        
         program.planItemIds.forEach(planItemId => {
            const planItem = state.planItems.find(pi => pi.id === planItemId);
            if (planItem && template && planItem.budget && !planItem.budget.isOverridden) {
                const newAnnualEstimate = targetSet.treeIds.reduce((sum, tId) => {
                    const currentTree = state.trees.find(t => t.id === tId);
                    if (!currentTree) return sum;
                    const perVisitPrice = planItem.budget?.priceOverrides?.[tId] ?? priceCalculator(template, {dbhInches: currentTree.dbh}).perVisitPrice;
                    return sum + perVisitPrice;
                }, 0) * (template.visitsPerYear || 1);
                
                planItem.budget.annualEstimate = Math.round(newAnnualEstimate);
                planItem.budget.perVisitPrice = Math.round(newAnnualEstimate / (template.visitsPerYear || 1));
            }
        });
      }));

      if (treesChanged > 0) {
          const verb = action === 'add' ? 'added' : 'removed';
          const preposition = action === 'add' ? 'to' : 'from';
          const costSign = costChange >= 0 ? '+' : '-';
          confirmation = `${treesChanged} trees ${verb} ${preposition} ${program.name}. Budget change: ${costSign} $${Math.abs(costChange).toLocaleString()}.`;
      } else {
          confirmation = `No changes made to ${program.name}.`;
      }
      return { confirmation };
  },

  setIsBulkEditing: (isEditing) => set({ isBulkEditing: isEditing, bulkAddTemplate: null }),
  setIsBulkAssigningRsa: (isAssigning) => set(state => {
      if (isAssigning) {
          return { isBulkAssigningRsa: true, bulkRsaWorkingTreeIds: state.cartTreeIds };
      }
      return { isBulkAssigningRsa: false, bulkRsaWorkingTreeIds: [] };
  }),
  toggleTreeInBulkRsaWorkingSet: (treeId) => set(produce(state => {
      const workingSet = new Set(state.bulkRsaWorkingTreeIds);
      if (workingSet.has(treeId)) {
          workingSet.delete(treeId);
      } else {
          workingSet.add(treeId);
      }
      state.bulkRsaWorkingTreeIds = Array.from(workingSet);
  })),
  setBulkAddTemplate: (template) => set({ bulkAddTemplate: template }),
  
  movePlanItemToBudget: (itemId, budgetId) => set(produce(state => {
    const item = state.planItems.find(i => i.id === itemId);
    const budgetProgram = state.planItems.find(p => p.id === budgetId);
    if (!item || !budgetProgram || !budgetProgram.isBudgetProgram) return;

    if (item.containerId) {
        const oldContainer = state.planItems.find(p => p.id === item.containerId);
        if (oldContainer && oldContainer.containedItemIds) {
            oldContainer.containedItemIds = oldContainer.containedItemIds.filter(id => id !== itemId);
        }
    }

    item.containerId = budgetProgram.id;
    item.schedule.year = budgetProgram.schedule.year;
    item.color = budgetProgram.color;
    
    if (!item.schedule.quarter) {
        item.schedule.quarter = 1;
    }
    
    if (!budgetProgram.containedItemIds) {
        budgetProgram.containedItemIds = [];
    }
    if (!budgetProgram.containedItemIds.includes(item.id)) {
        budgetProgram.containedItemIds.push(item.id);
    }
    
    if (item.status === 'draft') {
        item.status = 'proposed';
    }
  })),
  
  startBulkAssignToBudget: (recommendations, year, category) => set(produce(state => {
      const propertyId = recommendations[0]?.propertyId;
      if (!propertyId) return;
      
      const plan = state.plans.find(p => p.propertyId === propertyId);
      const budgetTemplate = state.recTemplates.find(t => t.unitBasis === 'budget' && t.category === category);
      if (!plan || !budgetTemplate) {
          console.error("No plan or budget template found for this operation.");
          return;
      }
      
      let budgetProgram = state.planItems.find(p => 
          p.planId === plan.id &&
          p.isBudgetProgram &&
          p.serviceCode === budgetTemplate.serviceCode &&
          p.schedule.year === year
      );

      if (!budgetProgram) {
          const existingBudgets = state.planItems.filter(p => p.isBudgetProgram);
          const newBudgetProgram: PlanItem = {
              id: `pi_${simpleId()}`,
              planId: plan.id,
              propertyId: propertyId,
              serviceCode: budgetTemplate.serviceCode,
              schedule: { type: 'oneOff', year },
              status: 'proposed',
              isBudgetProgram: true,
              totalBudget: 5000,
              containedItemIds: [],
              color: BUDGET_COLORS[existingBudgets.length % BUDGET_COLORS.length],
          };
          state.planItems.push(newBudgetProgram);
          budgetProgram = newBudgetProgram;
      }

      state.bulkAssigningToBudgetContext = { recommendations, year, category };
  })),

  confirmBulkAssignToBudget: (quarter) => set(produce(state => {
      const context = state.bulkAssigningToBudgetContext;
      if (!context) return;
      
      const { recommendations, year, category } = context;
      const propertyId = recommendations[0]?.propertyId;
      if (!propertyId) return;

      const plan = state.plans.find(p => p.propertyId === propertyId);
      const budgetTemplate = state.recTemplates.find(t => t.unitBasis === 'budget' && t.category === category);
      if (!plan || !budgetTemplate) return;

      const budgetProgram = state.planItems.find(p => 
          p.planId === plan.id &&
          p.isBudgetProgram &&
          p.serviceCode === budgetTemplate.serviceCode &&
          p.schedule.year === year
      );
      if (!budgetProgram) return;

      recommendations.forEach(rec => {
          get().createPlanItemFromRecommendation(rec, year, quarter, budgetProgram.id);
      });
      
      state.bulkAssigningToBudgetContext = null;
  })),
  
  cancelBulkAssignToBudget: () => set({ bulkAssigningToBudgetContext: null }),

  // Scout Actions
  addScoutReport: (report) => {
    const newReport = { ...report, id: `sr_${simpleId()}` };
    set(produce(state => {
        state.scoutReports.push(newReport);
    }));
    return newReport;
  },
  updateScoutReport: (reportId, details) => set(produce(state => {
      const report = state.scoutReports.find(r => r.id === reportId);
      if (report) {
          Object.assign(report, details);
      }
  })),
  deleteScoutReport: (reportId) => set(produce(state => {
      state.scoutReports = state.scoutReports.filter(r => r.id !== reportId);
      state.scoutItems = state.scoutItems.filter(i => i.scoutReportId !== reportId);
  })),
  addScoutItem: (item) => {
    const newItem = { ...item, id: `si_${simpleId()}` };
    set(produce(state => {
        state.scoutItems.push(newItem);
    }));
    return newItem;
  },
  addScoutItems: (items) => {
    const newItems = items.map(item => ({...item, id: `si_${simpleId()}`}));
    set(produce(state => {
        state.scoutItems.push(...newItems);
    }));
  },
  updateScoutItem: (itemId, details) => set(produce(state => {
      const item = state.scoutItems.find(i => i.id === itemId);
      if (item) {
          Object.assign(item, details);
      }
  })),
  deleteScoutItem: (itemId) => set(produce(state => {
      state.scoutItems = state.scoutItems.filter(i => i.id !== itemId);
  })),
  setScoutReportPricingView: (reportId, showGranular) => set(produce(state => {
      const report = state.scoutReports.find(r => r.id === reportId);
      if (report) {
          report.showGranularPricing = showGranular;
      }
  })),
  addPortalMessage: (message) => set(produce(state => {
    const newMsg: PortalMessage = { ...message, id: `pmsg_${simpleId()}`, createdAt: new Date().toISOString(), author: 'Client' };
    state.portalMessages.push(newMsg);
  })),
  updateUserSettings: (settings) => set(produce(state => {
      state.userSettings = { ...state.userSettings, ...settings };
  })),

}));

export const getServiceByCode = (code: string) => useStore.getState().recTemplates.find(t => t.serviceCode === code);
export const getServiceById = (id: string) => useStore.getState().recTemplates.find(t => t.id === id);
