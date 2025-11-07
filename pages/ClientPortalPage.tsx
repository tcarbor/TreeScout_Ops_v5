// pages/PropertyPage.tsx
import React, { useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useStore } from '../services/mockData';
import { ChevronLeft, MapPin } from 'lucide-react';

import Tabs from '../components/TreeMapping';
import TreesTab from '../components/TreesTab';
import PlanTab from '../components/PlanTab';
import RsaBuilderTab from '../components/RsaBuilderTab';
import ScoutTab from '../components/ScoutTab';
import LidarTab from '../components/LidarTab';
import type { Property } from '../types';


// Moved tab components to the top level to avoid re-defining on every render.
const RecommendationsTab: React.FC<{property: Property}> = ({ property }) => {
    const allRecommendations = useStore(s => s.recommendations);
    const recommendations = useMemo(() => allRecommendations.filter(r => r.propertyId === property.id), [allRecommendations, property.id]);

    return <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4">Recommendations</h2>
        {recommendations.length > 0 ? (
            <ul className="space-y-2">
                {recommendations.map(rec => <li key={rec.id} className="p-2 border rounded">{rec.programId} - {rec.kind} - ${rec.perVisitPrice} ({rec.status})</li>)}
            </ul>
        ) : <p className="text-gray-500">No recommendations found.</p>}
    </div>;
};

const WorkOrdersTab: React.FC<{property: Property}> = ({ property }) => {
    const allWorkOrders = useStore(s => s.workOrders);
    const workOrders = useMemo(() => allWorkOrders.filter(wo => wo.propertyId === property.id), [allWorkOrders, property.id]);
    
    return <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4">Work Orders</h2>
        {workOrders.length > 0 ? (
            <ul className="space-y-2">
                {workOrders.map(wo => <li key={wo.id} className="p-2 border rounded">{wo.programId} - {wo.status}</li>)}
            </ul>
        ) : <p className="text-gray-500">No work orders found.</p>}
    </div>;
};


const PropertyPage: React.FC = () => {
  const { propertyId, tab = 'trees' } = useParams<{ propertyId: string; tab?: string }>();
  const navigate = useNavigate();

  const property = useStore(state => state.properties.find(p => p.id === propertyId));
  const client = useStore(state => state.clients.find(c => c.id === property?.clientId));
  
  if (!property || !client) {
    return <div className="p-8 text-center text-red-600 font-bold">Property not found.</div>;
  }

  const tabItems = [
    { id: 'trees', label: 'Trees' },
    { id: 'plan', label: 'Plan' },
    { id: 'scout', label: 'Scout' },
    { id: 'rsa-builder', label: 'RSA Builder' },
    { id: 'recommendations', label: 'All Recs' },
    { id: 'work-orders', label: 'Work Orders' },
  ];
  
  const handleTabChange = (tabId: string) => {
    navigate(`/properties/${propertyId}/${tabId}`);
  };

  return (
    <div className="p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <Link to={`/clients/${client.id}`} className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4 font-medium">
          <ChevronLeft className="w-5 h-5 mr-1" />
          Back to {client.name}
        </Link>
        <h1 className="text-3xl font-bold text-gray-800">{property.name}</h1>
        <p className="text-gray-500 flex items-center mt-1"><MapPin className="w-4 h-4 mr-2" />{property.address}</p>
      </div>
      
      {/* Tabs */}
      <Tabs items={tabItems} activeTab={tab} onTabChange={handleTabChange} />
      
      {/* Tab Content */}
      <div className="mt-6">
        {tab === 'trees' && <TreesTab property={property} />}
        {tab === 'plan' && <PlanTab property={property} />}
        {tab === 'scout' && <ScoutTab property={property} />}
        {tab === 'rsa-builder' && <RsaBuilderTab property={property} />}
        {tab === 'recommendations' && <RecommendationsTab property={property} />}
        {tab === 'work-orders' && <WorkOrdersTab property={property} />}
      </div>
    </div>
  );
};

export default PropertyPage;