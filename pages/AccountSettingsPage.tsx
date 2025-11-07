// pages/AccountSettingsPage.tsx
import React, { useState, useEffect } from 'react';
import { useStore } from '../services/mockData';
import { Save, UserCircle, ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const AccountSettingsPage: React.FC = () => {
    const { userSettings, updateUserSettings } = useStore();
    const [formData, setFormData] = useState(userSettings);
    const [toast, setToast] = useState('');

    useEffect(() => {
        setFormData(userSettings);
    }, [userSettings]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        updateUserSettings(formData);
        setToast('Settings saved successfully!');
        setTimeout(() => setToast(''), 3000);
    };

    return (
        <div className="max-w-2xl mx-auto p-4 md:p-6">
            <Link to="/clients" className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6 font-medium">
                <ChevronLeft className="w-5 h-5 mr-1" />
                Back to Dashboard
            </Link>
            <div className="bg-white rounded-lg shadow-md">
                <div className="p-6 border-b">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center">
                        <UserCircle className="w-8 h-8 mr-3 text-gray-500" />
                        Account Settings
                    </h1>
                    <p className="text-gray-500 mt-1">Update your personal and company information.</p>
                </div>
                <form onSubmit={handleSave}>
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Your Name</label>
                                <input type="text" name="arboristName" value={formData.arboristName} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Company Name</label>
                                <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Email Address</label>
                            <input type="email" name="email" value={formData.email} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900" />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700">Digital Business Card URL</label>
                            <input type="url" name="digitalCardUrl" value={formData.digitalCardUrl} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900" placeholder="https://..." />
                        </div>
                    </div>
                    <div className="p-4 bg-gray-50 border-t flex justify-end items-center">
                        {toast && <p className="text-sm text-green-600 mr-4">{toast}</p>}
                        <button type="submit" className="flex items-center bg-green-600 text-white font-semibold px-4 py-2 rounded-lg shadow-sm hover:bg-green-700 transition-colors">
                            <Save className="w-5 h-5 mr-2" />
                            Save Settings
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AccountSettingsPage;