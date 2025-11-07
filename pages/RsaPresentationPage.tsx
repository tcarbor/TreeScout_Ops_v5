// pages/RsaPresentationPage.tsx
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useStore } from '../services/mockData';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { ChevronLeft, Package, Trees, DollarSign, ChevronDown, CheckSquare, Square, Calendar, LocateFixed, Globe, Map as MapIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Property, Plan, DisplayProgram, ProgramService, Tree, PlanItem } from '../types';

// --- ICONS ---
const createTreeIcon = (className = '') => {
    return new L.DivIcon({
        html: `<div class="custom-div-icon"><img src="https://cdn-icons-png.flaticon.com/512/484/484167.png" /></div>`,
        className: `custom-div-icon-wrapper ${className}`,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
    });
};
const defaultIcon = createTreeIcon();
const dimmedIcon = createTreeIcon('rsa-pres-dimmed');
const programIcon = createTreeIcon('rsa-pres-program-glow');
const serviceIcon = createTreeIcon('rsa-pres-service-glow');
const focusedIcon = createTreeIcon('rsa-pres-tree-focus');
const getCommonName = (species: string = '') => species.match(/\(([^)]+)\)/)?.[1] || species;

// --- MAP COMPONENTS ---

const MyLocationButton = () => {
    const map = useMap();
    const [isLoading, setIsLoading] = useState(false);

    const handleClick = () => {
        setIsLoading(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                map.flyTo([latitude, longitude], 18);
                setIsLoading(false);
            },
            (error) => {
                console.error("Error getting location", error);
                alert("Could not get your location. Please ensure location services are enabled.");
                setIsLoading(false);
            },
            { enableHighAccuracy: true }
        );
    };

    return (
        <button
            onClick={handleClick}
            disabled={isLoading}
            className="w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-100 disabled:cursor-not-allowed disabled:bg-gray-200"
            title="Go to my location"
        >
            {isLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900"></div>
            ) : (
                <LocateFixed className="w-5 h-5 text-gray-700" />
            )}
        </button>
    );
};

const TreePopupContent: React.FC<{tree: Tree, planId: string, year: number}> = ({tree, planId, year}) => {
    const { planItems, recTemplates, targetSets } = useStore.getState();

    const associatedServices = useMemo(() => {
        const services = new Set<string>();
        planItems.forEach(item => {
            if (item.planId === planId && item.schedule.year === year) {
                const targetSet = targetSets.find(ts => ts.id === item.targetSetId);
                if (targetSet?.treeIds.includes(tree.id)) {
                    const template = recTemplates.find(t => t.id === item.recTemplateId);
                    if (template) {
                        services.add(template.name);
                    }
                }
            }
        });
        return Array.from(services);
    }, [tree.id, planId, year, planItems, recTemplates, targetSets]);
    
    return (
        <div className="w-64">
            <h4 className="font-bold text-base mb-2 flex items-baseline">
                <span className="text-sm font-mono text-gray-500 mr-2">(#{tree.id.slice(-4)})</span>
                <span className="mr-1">{tree.dbh}"</span>
                <span>{getCommonName(tree.species)}</span>
            </h4>
             {tree.images && tree.images.length > 0 && (
                <div className="flex space-x-2 overflow-x-auto pb-2 mb-2 scroll-smooth" style={{scrollSnapType: 'x mandatory'}}>
                    {tree.images.map((img, idx) => (
                        <img key={idx} src={img.url} alt={img.caption || `Tree ${tree.id}`} className="w-40 h-32 object-cover rounded-md flex-shrink-0" style={{scrollSnapAlign: 'start'}} />
                    ))}
                </div>
            )}
            <p className="text-sm"><span className="font-semibold">Condition:</span> {tree.condition}</p>
            {associatedServices.length > 0 && (
                <div className="mt-3 pt-2 border-t">
                    <h5 className="font-semibold text-sm mb-1">Active {year} Services:</h5>
                    <ul className="list-disc list-inside space-y-1 text-xs">
                        {associatedServices.map(serviceName => <li key={serviceName}>{serviceName}</li>)}
                    </ul>
                </div>
            )}
        </div>
    );
};


const MapContents: React.FC<{
    trees: Tree[],
    selectedProgram: (DisplayProgram | PlanItem) | null,
    selectedService: ProgramService | PlanItem | null,
    selectedTreeId: string | null,
    planId: string,
    year: number,
    markerRefs: React.MutableRefObject<Map<string, any>>
}> = ({ trees, selectedProgram, selectedService, selectedTreeId, planId, year, markerRefs }) => {
    const map = useMap();

    const { targetSets, planItems } = useStore.getState();

    useEffect(() => {
        if (selectedTreeId) {
            const tree = trees.find(t => t.id === selectedTreeId);
            if (tree?.location) {
                map.flyTo(tree.location, 19, { duration: 1.2 });
            }
        } else if (selectedService) {
            let serviceTreeIds: Set<string>;
            if ('targetSet' in selectedService) { // RSA Service
                 serviceTreeIds = new Set(selectedService.targetSet.treeIds);
            } else { // Budgeted Item
                 const targetSet = targetSets.find(ts => ts.id === selectedService.targetSetId);
                 serviceTreeIds = new Set(targetSet?.treeIds || []);
            }
            const locations = trees
                .filter(t => serviceTreeIds.has(t.id) && t.location)
                .map(t => t.location!);
            if (locations.length > 0) {
                map.flyToBounds(L.latLngBounds(locations), { padding: [70, 70], duration: 1 });
            }
        } else if (selectedProgram) {
            let programTreeIds: Set<string>;
            if ('services' in selectedProgram) { // RSA Program
                programTreeIds = new Set(selectedProgram.services.flatMap(s => s.targetSet.treeIds));
            } else { // Budget Program
                 programTreeIds = new Set(planItems
                    .filter(pi => selectedProgram.containedItemIds?.includes(pi.id))
                    .flatMap(pi => targetSets.find(ts => ts.id === pi.targetSetId)?.treeIds || []));
            }
            const locations = trees
                .filter(t => programTreeIds.has(t.id) && t.location)
                .map(t => t.location!);
            if (locations.length > 0) {
                map.flyToBounds(L.latLngBounds(locations), { padding: [50, 50], duration: 1 });
            }
        }
    }, [selectedTreeId, selectedService, selectedProgram, trees, map, targetSets, planItems]);

    useEffect(() => {
        if (selectedTreeId) {
            const marker = markerRefs.current.get(selectedTreeId);
            if (marker) {
                marker.openPopup();
            }
        } else {
            map.closePopup();
        }
    }, [selectedTreeId, map, markerRefs]);
    
    const getTreeIcon = (tree: Tree) => {
        const isSelectedTree = tree.id === selectedTreeId;
        
        let isServiceTree = false;
        if(selectedService) {
            if ('targetSet' in selectedService) { // RSA Service
                isServiceTree = selectedService.targetSet.treeIds.includes(tree.id);
            } else { // Budgeted Item
                const ts = targetSets.find(ts => ts.id === selectedService.targetSetId);
                isServiceTree = !!ts?.treeIds.includes(tree.id);
            }
        }

        let isProgramTree = false;
        if(selectedProgram) {
            if ('services' in selectedProgram) { // RSA Program
                isProgramTree = selectedProgram.services.some(s => s.targetSet.treeIds.includes(tree.id));
            } else { // Budget Program
                const programTreeIds = new Set(planItems
                    .filter(pi => selectedProgram.containedItemIds?.includes(pi.id))
                    .flatMap(pi => targetSets.find(ts => ts.id === pi.targetSetId)?.treeIds || []));
                isProgramTree = programTreeIds.has(tree.id);
            }
        }
        
        if (selectedProgram || selectedService) {
            if(isSelectedTree) return focusedIcon;
            if(isServiceTree) return serviceIcon;
            if(isProgramTree) return programIcon;
            return dimmedIcon;
        }

        return defaultIcon;
    }


    return (
         <>
            {trees.map(tree => {
                if (!tree.location) return null;
                return (
                    <Marker 
                        key={tree.id} 
                        position={tree.location} 
                        icon={getTreeIcon(tree)}
                        ref={el => markerRefs.current.set(tree.id, el)}
                    >
                        <Popup>
                           <TreePopupContent tree={tree} planId={planId} year={year} />
                        </Popup>
                    </Marker>
                );
            })}
        </>
    );
};


// --- UI COMPONENTS ---

const RsaProgramCard: React.FC<{
    program: DisplayProgram;
    isSelected: boolean;
    onSelect: () => void;
}> = ({ program, isSelected, onSelect }) => {
    const totalTrees = useMemo(() => new Set(program.services.flatMap(s => s.targetSet.treeIds)).size, [program]);

    return (
        <div 
            className={`bg-white rounded-xl shadow-md border-2 transition-all duration-300 cursor-pointer ${isSelected ? 'border-green-500 ring-2 ring-green-500/30' : 'border-transparent hover:border-gray-300'}`}
            onClick={onSelect}
        >
            <div className="p-5">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="font-bold text-xl text-gray-800">{program.category} Program</p>
                        <p className="text-sm text-gray-500">{program.year}</p>
                    </div>
                    <ChevronDown className={`w-6 h-6 text-gray-400 transition-transform duration-300 ${isSelected ? 'rotate-180' : ''}`} />
                </div>
                <div className="mt-4 flex justify-between items-end">
                    <div>
                        <p className="text-sm font-medium text-gray-500 flex items-center"><Package className="w-4 h-4 mr-2" /> {program.services.length} Services</p>
                        <p className="text-sm font-medium text-gray-500 flex items-center mt-1"><Trees className="w-4 h-4 mr-2" /> {totalTrees} Trees</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-medium text-gray-500">Total Budget</p>
                        <p className="text-2xl font-bold text-green-700">${program.totalBudget.toLocaleString()}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const BudgetProgramCard: React.FC<{
    program: PlanItem;
    isSelected: boolean;
    onSelect: () => void;
}> = ({ program, isSelected, onSelect }) => {
    const { recTemplates } = useStore.getState();
    const template = recTemplates.find(t => t.id === program.recTemplateId);
    
    return (
        <div 
            className={`bg-white rounded-xl shadow-md border-2 transition-all duration-300 cursor-pointer ${isSelected ? 'border-blue-500 ring-2 ring-blue-500/30' : 'border-transparent hover:border-gray-300'}`}
            onClick={onSelect}
        >
            <div className="p-5">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="font-bold text-xl text-gray-800">{template?.name}</p>
                        <p className="text-sm text-gray-500">{program.schedule.year}</p>
                    </div>
                    <ChevronDown className={`w-6 h-6 text-gray-400 transition-transform duration-300 ${isSelected ? 'rotate-180' : ''}`} />
                </div>
                <div className="mt-4 flex justify-between items-end">
                    <div>
                        <p className="text-sm font-medium text-gray-500 flex items-center"><Package className="w-4 h-4 mr-2" /> {program.containedItemIds?.length || 0} Services</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-medium text-gray-500">Total Budget</p>
                        <p className="text-2xl font-bold text-blue-700">${(program.totalBudget || 0).toLocaleString()}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- MAIN PAGE COMPONENT ---

const RsaPresentationPage: React.FC = () => {
    const { propertyId, planId } = useParams<{ propertyId: string, planId: string }>();

    const { properties, plans, planItems, recTemplates, targetSets, trees } = useStore();
    
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedProgramKey, setSelectedProgramKey] = useState<string | null>(null);
    const [selectedServiceKey, setSelectedServiceKey] = useState<string | null>(null);
    const [selectedTreeId, setSelectedTreeId] = useState<string | null>(null);
    const [mapView, setMapView] = useState<'street' | 'satellite'>('street');
    const markerRefs = useRef(new Map());

    const property = useMemo(() => properties.find(p => p.id === propertyId), [properties, propertyId]);
    const plan = useMemo(() => plans.find(p => p.id === planId), [plans, planId]);
    const propertyTrees = useMemo(() => trees.filter(t => t.propertyId === propertyId), [trees, propertyId]);

    const { rsaProgramsByYear, budgetProgramsByYear } = useMemo(() => {
        if (!plan) return { rsaProgramsByYear: {}, budgetProgramsByYear: {} };
        
        // RSA Programs
        const programsByKey = new Map<string, Omit<DisplayProgram, 'totalBudget' | 'isOverridden'>>();
        const scheduledRsaItems = planItems.filter(item => 
            item.planId === plan.id && (item.schedule.type === 'rsa' || ((item.recTemplateId && recTemplates.find(t=>t.id===item.recTemplateId)?.visitsPerYear) ?? 0) > 1) && item.status !== 'draft'
        );
        scheduledRsaItems.forEach(item => {
            const template = recTemplates.find(t => t.id === item.recTemplateId);
            if (!template || template.unitBasis === 'budget') return;
            const key = `${item.schedule.year}-${template.category}`;
            if (!programsByKey.has(key)) {
                programsByKey.set(key, { key, year: item.schedule.year, category: template.category, recTemplateIds: [], services: [] });
            }
        });
        const finalRsaPrograms: DisplayProgram[] = Array.from(programsByKey.values()).map(p_base => {
            const relevantItems = scheduledRsaItems.filter(item => { const template = recTemplates.find(t => t.id === item.recTemplateId); return item.schedule.year === p_base.year && template?.category === p_base.category; });
            const serviceMap = new Map<string, ProgramService>();
            relevantItems.forEach(item => {
                const template = recTemplates.find(t => t.id === item.recTemplateId);
                const targetSet = targetSets.find(ts => ts.id === item.targetSetId);
                if (!template || !targetSet) return;
                const serviceKey = `${template.id}-${targetSet.id}`;
                if (!serviceMap.has(serviceKey)) {
                    const visits = template.visitsPerYear || 1;
                    const annualCost = (item.budget?.annualEstimate || 0);
                    serviceMap.set(serviceKey, { template, targetSet, visits, annualCost, perVisitPrice: annualCost / visits });
                }
            });
            const services = Array.from(serviceMap.values()).sort((a,b) => a.template.name.localeCompare(b.template.name));
            const recTemplateIds = services.map(s => s.template.id);
            const isOverridden = plan.budgetOverrides?.[p_base.key] !== undefined;
            const totalBudget = isOverridden ? plan.budgetOverrides![p_base.key] : services.reduce((sum, s) => sum + s.annualCost, 0);
            return { ...p_base, services, recTemplateIds, totalBudget, isOverridden };
        });
        const groupedRsaByYear: {[year: number]: DisplayProgram[]} = {};
        finalRsaPrograms.forEach(p => {
            if (!groupedRsaByYear[p.year]) groupedRsaByYear[p.year] = [];
            groupedRsaByYear[p.year].push(p);
            groupedRsaByYear[p.year].sort((a,b) => a.category.localeCompare(b.category));
        });

        // Budget Programs
        const budgetPrograms = planItems.filter(item => item.planId === plan.id && item.isBudgetProgram);
        const groupedBudgetsByYear: {[year: number]: PlanItem[]} = {};
        budgetPrograms.forEach(p => {
            if (!groupedBudgetsByYear[p.schedule.year]) groupedBudgetsByYear[p.schedule.year] = [];
            groupedBudgetsByYear[p.schedule.year].push(p);
        });

        return { rsaProgramsByYear: groupedRsaByYear, budgetProgramsByYear: groupedBudgetsByYear };
    }, [plan, planItems, recTemplates, targetSets]);


    const availableYears = useMemo(() => {
        const yearSet = new Set([...Object.keys(rsaProgramsByYear).map(Number), ...Object.keys(budgetProgramsByYear).map(Number)]);
        return Array.from(yearSet).sort((a,b) => a - b);
    }, [rsaProgramsByYear, budgetProgramsByYear]);

    useEffect(() => {
        if (availableYears.length > 0 && !availableYears.includes(selectedYear)) {
            setSelectedYear(availableYears[0]);
        }
    }, [availableYears, selectedYear]);
    
    useEffect(() => {
        setSelectedProgramKey(null);
        setSelectedServiceKey(null);
        setSelectedTreeId(null);
    }, [selectedYear]);

    const displayedRsaPrograms = rsaProgramsByYear[selectedYear] || [];
    const displayedBudgetPrograms = budgetProgramsByYear[selectedYear] || [];
    
    const selectedProgram = [...displayedRsaPrograms, ...displayedBudgetPrograms].find(p => ('key' in p ? p.key : p.id) === selectedProgramKey) || null;
    
    let selectedService: ProgramService | PlanItem | null = null;
    if (selectedProgram && 'services' in selectedProgram) {
        selectedService = selectedProgram.services.find(s => `${s.template.id}-${s.targetSet.id}` === selectedServiceKey) || null;
    } else if (selectedProgram && 'containedItemIds' in selectedProgram) {
        selectedService = planItems.find(pi => pi.id === selectedServiceKey) || null;
    }

    const serviceTrees = useMemo(() => {
        if (!selectedService) return [];
        let treeIds: string[] = [];
        if ('targetSet' in selectedService) { // RSA Service
            treeIds = selectedService.targetSet.treeIds;
        } else { // Budgeted Item
            const ts = targetSets.find(t => t.id === selectedService.targetSetId);
            treeIds = ts?.treeIds || [];
        }
        return propertyTrees.filter(t => treeIds.includes(t.id));
    }, [selectedService, propertyTrees, targetSets]);
    
    const budgetContainedItems = useMemo(() => {
        if (!selectedProgram || !('containedItemIds' in selectedProgram)) return [];
        return planItems.filter(pi => selectedProgram.containedItemIds?.includes(pi.id));
    }, [selectedProgram, planItems]);

    const handleProgramSelect = (programKey: string) => {
        setSelectedProgramKey(prev => (prev === programKey ? null : programKey));
        setSelectedServiceKey(null);
        setSelectedTreeId(null);
    };

    const handleServiceSelect = (serviceKey: string) => {
        setSelectedServiceKey(prev => (prev === serviceKey ? null : serviceKey));
        setSelectedTreeId(null);
    }
    
    if (!property || !plan) {
        return <div className="p-8 text-center">Loading presentation...</div>;
    }

    return (
        <div className="h-[calc(100vh-100px)] flex flex-col p-4 md:p-6 bg-gray-50">
            <header className="mb-4 flex-shrink-0">
                <Link to={`/properties/${propertyId}/rsa-builder`} className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-2 font-medium">
                    <ChevronLeft className="w-5 h-5 mr-1" />
                    Back to Builder
                </Link>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">{property.name}</h1>
                        <p className="text-lg text-gray-500 font-medium">{plan.name}</p>
                    </div>
                    <div className="flex items-center space-x-2 bg-gray-200 p-1 rounded-lg">
                        {availableYears.map(year => (
                            <button key={year} onClick={() => setSelectedYear(year)} className={`px-4 py-1.5 text-sm font-bold rounded-md transition-colors ${selectedYear === year ? 'bg-white text-green-700 shadow-sm' : 'text-gray-600 hover:bg-gray-300'}`}>
                                {year}
                            </button>
                        ))}
                    </div>
                </div>
            </header>
            
            <main className="flex-1 flex gap-6 min-h-0">
                {/* Left Panel */}
                <div className="w-full md:w-1/3 h-full flex flex-col space-y-4 overflow-y-auto pr-2">
                   {displayedRsaPrograms.map(program => (
                       <div key={program.key}>
                           <RsaProgramCard program={program} isSelected={selectedProgramKey === program.key} onSelect={() => handleProgramSelect(program.key)} />
                           <AnimatePresence>
                               {selectedProgramKey === program.key && (
                                   <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                       <div className="pl-4 pr-2 pt-3 space-y-2">
                                           {program.services.map(service => {
                                               const serviceKey = `${service.template.id}-${service.targetSet.id}`;
                                               const isSelected = selectedServiceKey === serviceKey;
                                               return (
                                                   <div key={serviceKey}>
                                                       <div onClick={() => handleServiceSelect(serviceKey)} className={`p-3 rounded-lg border cursor-pointer ${isSelected ? 'bg-orange-50 border-orange-300' : 'bg-white hover:bg-gray-50'}`}>
                                                           <div className="flex justify-between items-center">
                                                                <div>
                                                                    <p className="font-semibold">{service.template.name}</p>
                                                                    <p className="text-xs text-gray-500">{service.targetSet.treeIds.length} trees</p>
                                                                </div>
                                                                <p className="font-semibold text-gray-700">${service.annualCost.toLocaleString()}</p>
                                                           </div>
                                                       </div>
                                                       {isSelected && serviceTrees.length > 0 && (
                                                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-2 pl-4 max-h-48 overflow-y-auto">
                                                                <ul className="space-y-1">
                                                                    {serviceTrees.map(tree => (
                                                                        <li key={tree.id} onClick={() => setSelectedTreeId(prev => prev === tree.id ? null : tree.id)} className={`text-sm p-1.5 rounded-md cursor-pointer flex justify-between ${selectedTreeId === tree.id ? 'bg-green-100 font-bold text-green-800' : 'hover:bg-gray-100'}`}>
                                                                            <span className="truncate flex items-baseline">
                                                                                <span className="text-xs font-mono text-gray-500 mr-2">(#{tree.id.slice(-4)})</span>
                                                                                <span className="mr-1">{tree.dbh}"</span>
                                                                                <span className="truncate">{getCommonName(tree.species)}</span>
                                                                            </span>
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                           </motion.div>
                                                       )}
                                                   </div>
                                               )
                                           })}
                                       </div>
                                   </motion.div>
                               )}
                           </AnimatePresence>
                       </div>
                   ))}
                   {displayedBudgetPrograms.map(program => (
                       <div key={program.id}>
                           <BudgetProgramCard program={program} isSelected={selectedProgramKey === program.id} onSelect={() => handleProgramSelect(program.id)} />
                            <AnimatePresence>
                               {selectedProgramKey === program.id && (
                                   <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                       <div className="pl-4 pr-2 pt-3 space-y-2">
                                        {budgetContainedItems.map(item => {
                                            const isSelected = selectedServiceKey === item.id;
                                            const template = recTemplates.find(t=>t.id === item.recTemplateId);
                                            const targetSet = targetSets.find(ts => ts.id === item.targetSetId);
                                            return (
                                                <div key={item.id}>
                                                    <div onClick={() => handleServiceSelect(item.id)} className={`p-3 rounded-lg border cursor-pointer ${isSelected ? 'bg-orange-50 border-orange-300' : 'bg-white hover:bg-gray-50'}`}>
                                                        <div className="flex justify-between items-center">
                                                            <div>
                                                                <p className="font-semibold">{template?.name}</p>
                                                                <p className="text-xs text-gray-500">{targetSet?.treeIds.length || 0} trees</p>
                                                            </div>
                                                            <p className="font-semibold text-gray-700">${(item.budget?.annualEstimate || 0).toLocaleString()}</p>
                                                        </div>
                                                    </div>
                                                    {isSelected && serviceTrees.length > 0 && (
                                                         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-2 pl-4 max-h-48 overflow-y-auto">
                                                             <ul className="space-y-1">
                                                                {serviceTrees.map(tree => (
                                                                    <li key={tree.id} onClick={() => setSelectedTreeId(prev => prev === tree.id ? null : tree.id)} className={`text-sm p-1.5 rounded-md cursor-pointer flex justify-between ${selectedTreeId === tree.id ? 'bg-green-100 font-bold text-green-800' : 'hover:bg-gray-100'}`}>
                                                                        <span className="truncate flex items-baseline">
                                                                            <span className="text-xs font-mono text-gray-500 mr-2">(#{tree.id.slice(-4)})</span>
                                                                            <span className="mr-1">{tree.dbh}"</span>
                                                                            <span className="truncate">{getCommonName(tree.species)}</span>
                                                                        </span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </motion.div>
                                                    )}
                                                </div>
                                            )
                                        })}
                                       </div>
                                   </motion.div>
                               )}
                           </AnimatePresence>
                       </div>
                   ))}
                </div>

                {/* Right Panel (Map) */}
                <div className="w-full md:w-2/3 h-full rounded-xl overflow-hidden shadow-lg border relative">
                     <MapContainer center={property.location} zoom={16} maxZoom={22} scrollWheelZoom={true} className="h-full w-full">
                        {mapView === 'street' && <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" attribution='&copy; CARTO' maxZoom={22} />}
                        {mapView === 'satellite' && <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" attribution='&copy; Esri' maxZoom={22} />}
                        <MapContents 
                            trees={propertyTrees} 
                            selectedProgram={selectedProgram} 
                            selectedService={selectedService} 
                            selectedTreeId={selectedTreeId}
                            planId={plan.id}
                            year={selectedYear}
                            markerRefs={markerRefs}
                        />
                         <div className="absolute top-4 left-4 z-[1000] flex flex-col space-y-2">
                            <div className="bg-white rounded-full shadow-lg flex flex-col items-center">
                               <button onClick={() => setMapView('street')} className={`p-2.5 rounded-t-full w-10 h-10 flex items-center justify-center transition-colors ${mapView === 'street' ? 'bg-blue-500 text-white' : 'hover:bg-gray-100 text-gray-600'}`} title="Street View">
                                   <MapIcon className="w-5 h-5"/>
                               </button>
                               <button onClick={() => setMapView('satellite')} className={`p-2.5 rounded-b-full w-10 h-10 flex items-center justify-center transition-colors ${mapView === 'satellite' ? 'bg-blue-500 text-white' : 'hover:bg-gray-100 text-gray-600'}`} title="Satellite View">
                                   <Globe className="w-5 h-5"/>
                               </button>
                            </div>
                            <MyLocationButton />
                        </div>
                     </MapContainer>
                </div>
            </main>
        </div>
    );
};

export default RsaPresentationPage;