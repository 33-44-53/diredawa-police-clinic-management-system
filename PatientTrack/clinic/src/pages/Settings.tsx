import React, { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';

const Settings = () => {
  const { theme, setTheme } = useTheme();

  const [settings, setSettings] = useState({
    clinicName: 'Diredawa Police Clinic',
    clinicAddress: 'Diredawa, Ethiopia',
    clinicPhone: '+251 11 123 4567',
    clinicEmail: 'uselahadin@gmail.com',
    workingHours: '24/7',
    emergencyContact: '+251 91 234 5678',
    language: 'en',
    notifications: true,
    autoSave: true
  });

  const handleSettingChange = (key: string, value: string | boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };



  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme as 'light' | 'dark' | 'auto');
  };

  const handleSaveSettings = () => {
    // Save settings to localStorage or backend
    localStorage.setItem('clinicSettings', JSON.stringify(settings));
    alert('Settings saved successfully!');
  };

  useEffect(() => {
    // Load saved settings from localStorage
    const savedSettings = localStorage.getItem('clinicSettings');
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings(prev => ({ ...prev, ...parsedSettings }));
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    }
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Settings</h1>
      
      {/* Clinic Information */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold mb-4">Clinic Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Clinic Name</label>
            <input
              type="text"
              value={settings.clinicName}
              onChange={(e) => handleSettingChange('clinicName', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <input
              type="text"
              value={settings.clinicAddress}
              onChange={(e) => handleSettingChange('clinicAddress', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input
              type="tel"
              value={settings.clinicPhone}
              onChange={(e) => handleSettingChange('clinicPhone', e.target.value)}
              pattern="[0-9+\-\s()]*"
              onKeyPress={(e) => {
                if (!/[0-9+\-\s()]/.test(e.key)) {
                  e.preventDefault();
                }
              }}
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={settings.clinicEmail}
              onChange={(e) => handleSettingChange('clinicEmail', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Working Hours</label>
            <input
              type="text"
              value={settings.workingHours}
              onChange={(e) => handleSettingChange('workingHours', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact</label>
            <input
              type="tel"
              value={settings.emergencyContact}
              onChange={(e) => handleSettingChange('emergencyContact', e.target.value)}
              pattern="[0-9+\-\s()]*"
              onKeyPress={(e) => {
                if (!/[0-9+\-\s()]/.test(e.key)) {
                  e.preventDefault();
                }
              }}
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
        </div>
      </div>

      {/* Application Settings */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold mb-4">Application Settings</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Theme</label>
            <select
              value={theme}
              onChange={(e) => handleThemeChange(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="auto">Auto</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
            <select
              value={settings.language}
              onChange={(e) => handleSettingChange('language', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="en">English</option>
              <option value="am">Amharic</option>
              <option value="or">Oromo</option>
            </select>
          </div>

        </div>
        
        <div className="space-y-3">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="notifications"
              checked={settings.notifications}
              onChange={(e) => handleSettingChange('notifications', e.target.checked)}
              className="mr-2"
            />
            <label htmlFor="notifications" className="text-sm font-medium text-gray-700">
              Enable Notifications
            </label>
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              id="autoSave"
              checked={settings.autoSave}
              onChange={(e) => handleSettingChange('autoSave', e.target.checked)}
              className="mr-2"
            />
            <label htmlFor="autoSave" className="text-sm font-medium text-gray-700">
              Auto Save Changes
            </label>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex space-x-4">
        <button
          onClick={handleSaveSettings}
          className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
        >
          Save Settings
        </button>
        <button
          onClick={() => {
            const defaultSettings = {
              clinicName: 'Diredawa Police Clinic',
              clinicAddress: 'Diredawa, Ethiopia',
              clinicPhone: '+251 11 123 4567',
              clinicEmail: 'uselahadin@gmail.com',
              workingHours: '24/7',
              emergencyContact: '+251 91 234 5678',
              theme: 'light',
              language: 'en',
              notifications: true,
              autoSave: true
            };
            setSettings(defaultSettings);
          }}
          className="bg-gray-600 text-white px-6 py-2 rounded-md hover:bg-gray-700"
        >
          Reset to Default
        </button>
      </div>
    </div>
  );
};

export default Settings;
