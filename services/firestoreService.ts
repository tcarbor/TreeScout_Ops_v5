// services/firestoreService.ts

/**
 * =============================================================================
 * Firestore Backend Specification for TreeScan Ops
 * =============================================================================
 *
 * This file outlines the data structure, required indexes, and storage layout
 * for the Firestore backend. It also includes a data adapter interface for
 * frontend-backend communication and a connection snippet.
 *
 *
 * -----------------------------------------------------------------------------
 * I. Firestore Schema Summary
 * -----------------------------------------------------------------------------
 *
 * - clients/{clientId}
 *   - name: string
 *   - contacts: array of { name, email, phone }
 *
 * - properties/{propertyId}
 *   - clientId: string (reference to clients)
 *   - name: string
 *   - address: string
 *   - location: GeoPoint
 *
 * - trees/{treeId}
 *   - propertyId: string (reference to properties)
 *   - species: string
 *   - dbh: number
 *   - condition: string
 *   - location: GeoPoint
 *   - tags: array of strings
 *
 * - scans/{scanId}
 *   - treeId: string (reference to trees)
 *   - propertyId: string (reference to properties)
 *   - potreeUrl: string (path in Firebase Storage)
 *   - createdAtISO: string
 *   - annotations: array of { id, type, data, notes, recId? }
 *     - type: 'point' | 'circle' | 'polygon'
 *     - data: depends on type (e.g., {x,y,z} for point)
 *
 * - recommendations/{recId}
 *   - propertyId: string
 *   - treeIds: array of strings
 *   - serviceCode: string (reference to services)
 *   - rsaProgramId: string (optional, reference to rsaPrograms)
 *   - status: 'recommended' | 'proposed' | 'approved' | ...
 *   - createdAtISO: string
 *   - linkedAnnotationId: string (optional)
 *
 * - jobs/{jobId}
 *   - propertyId: string
 *   - recId: string
 *   - status: 'pending' | 'in_progress' | 'completed'
 *   - scheduledDateISO: string
 *
 * - touchpoints/{touchpointId}
 *   - clientId: string
 *   - type: 'email' | 'call' | 'meeting'
 *   - notes: string
 *   - dateISO: string
 *
 * - services/{serviceCode}
 *   - The full catalog of recommendation templates.
 *
 * - rsaPrograms/{rsaProgramId}
 *   - The full catalog of RSA programs.
 *
 * - tagOptions/{tagId}
 *   - name: string
 *
 * -----------------------------------------------------------------------------
 * II. Index Suggestions (for firestore.indexes.json)
 * -----------------------------------------------------------------------------
 *
 * [
 *   {
 *     "collectionGroup": "recommendations",
 *     "queryScope": "COLLECTION",
 *     "fields": [
 *       { "fieldPath": "propertyId", "order": "ASCENDING" },
 *       { "fieldPath": "status", "order": "ASCENDING" }
 *     ]
 *   },
 *   {
 *     "collectionGroup": "recommendations",
 *     "queryScope": "COLLECTION",
 *     "fields": [
 *       { "fieldPath": "status", "order": "ASCENDING" },
 *       { "fieldPath": "createdAtISO", "order": "DESCENDING" }
 *     ]
 *   },
 *   {
 *     "collectionGroup": "jobs",
 *     "queryScope": "COLLECTION",
 *     "fields": [
 *       { "fieldPath": "status", "order": "ASCENDING" },
 *       { "fieldPath": "scheduledDateISO", "order": "ASCENDING" }
 *     ]
 *   },
 *   {
 *     "collectionGroup": "trees",
 *     "queryScope": "COLLECTION",
 *     "fields": [
 *       { "fieldPath": "propertyId", "order": "ASCENDING" },
 *       { "fieldPath": "tags", "arrayConfig": "CONTAINS" }
 *     ]
 *   }
 * ]
 *
 * -----------------------------------------------------------------------------
 * III. Firebase Storage Outline
 * -----------------------------------------------------------------------------
 *
 * /properties/{propertyId}/
 *   - /scans/
 *     - {scanId}/
 *       - potree_bundle/   // Potree point cloud files
 *       - source.laz       // Original uploaded file
 *   - /files/
 *     - {fileId}_report.pdf
 *   - /images/
 *     - {treeId}/
 *       - {imageId}.jpg
 *
 */

// -----------------------------------------------------------------------------
// IV. Sandbox Connection Snippet & Firestore Initialization
// -----------------------------------------------------------------------------
// NOTE: This is an example snippet. In a real application, you would use environment
// variables or a secure method to initialize Firebase. The AI Studio environment
// handles API keys automatically, but for a standalone app, this would be required.

/*
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// IMPORTANT: Replace with your actual Firebase project configuration.
const firebaseConfig = {
  apiKey: "AIza....",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "...",
  appId: "..."
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

console.log("Firebase connection initialized.");
*/

// -----------------------------------------------------------------------------
// V. Data Adapter Interfaces
// -----------------------------------------------------------------------------

// The existing types.ts may need to be updated with these for full integration.
export interface Annotation {
    id: string;
    type: 'point' | 'circle' | 'polygon';
    data: any; // e.g., {x,y,z} for point, {x,y,z, radius} for circle
    notes?: string;
    recId?: string; // Optional link to a recommendation
}

export interface Scan {
    id: string;
    treeId: string;
    propertyId: string;
    potreeUrl: string; // Path in Firebase Storage
    createdAtISO: string;
    annotations: Annotation[]; // Stored as an array in the document
}

// Using types from the existing application
import type { Tree, Recommendation } from '../types';

export interface IDataAdapter {
  // Annotation methods
  loadAnnotations(scanId: string): Promise<Annotation[]>;
  saveAnnotation(scanId: string, annotation: Annotation): Promise<void>;
  deleteAnnotation(scanId: string, annotationId: string): Promise<void>;

  // Recommendation methods
  fetchRecommendationsForTree(treeId: string): Promise<Recommendation[]>;
  linkRecommendationToAnnotation(recId: string, scanId: string, annotationId: string): Promise<void>;
  updateRecommendationStatus(recId: string, status: Recommendation['status']): Promise<void>;

  // Data retrieval
  resolvePotreeUrl(scanId: string): Promise<string | null>;
  getTree(treeId: string): Promise<Tree | null>;
  getScan(scanId: string): Promise<Scan | null>;
}
