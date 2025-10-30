import React from 'react';

const ContactPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">Dire Dawa Police Contact Information</h1>
          <p className="text-blue-100">
            Emergency and Police Station Contact Numbers
          </p>
        </div>

        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Police Station Phone Numbers</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* General Police Stations */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-5">
              <div className="flex items-start mb-4">
                <span className="text-3xl mr-4">🚔</span>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-1">General Police Stations</h3>
                  <p className="text-gray-600 text-sm">Main police stations and headquarters</p>
                </div>
              </div>
              <ul className="space-y-2">
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">📞</span>
                  <span><strong>Diredawa Police General:</strong> 025-111-16-00</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">📞</span>
                  <span><strong>Short Code Direpolice:</strong> 620</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">📞</span>
                  <span><strong>Melka Jebdu Police Station:</strong> 025-116-01-76</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">📞</span>
                  <span><strong>Sapian Police Station:</strong> 025-111-39-59</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">📞</span>
                  <span><strong>Goro Police Station:</strong> 025-111-70-15</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">📞</span>
                  <span><strong>Halole Police Station:</strong> 025-211-23-24</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">📞</span>
                  <span><strong>Kezira Police Station:</strong> 025-111-17-13</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">📞</span>
                  <span><strong>Genda Qore Police Station:</strong> 025-111-15-36</span>
                </li>
              </ul>
            </div>

            {/* Additional Police Stations */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-5">
              <div className="flex items-start mb-4">
                <span className="text-3xl mr-4">👮</span>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-1">Additional Police Stations</h3>
                  <p className="text-gray-600 text-sm">More police station locations</p>
                </div>
              </div>
              <ul className="space-y-2">
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">📞</span>
                  <span><strong>Addis Ketema Police Station:</strong> 025-111-16-20</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">📞</span>
                  <span><strong>Megala Police Station:</strong> 025-111-05-97</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">📞</span>
                  <span><strong>Afeta Isa Police Station:</strong> 025-111-17-96</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">📞</span>
                  <span><strong>Lagaharre Police Station:</strong> 025-112-61-10</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">📞</span>
                  <span><strong>Police Meret Police Station:</strong> 025-112-60-35</span>
                </li>
              </ul>
            </div>

            {/* Traffic and Emergency Services */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-5">
              <div className="flex items-start mb-4">
                <span className="text-3xl mr-4">🚨</span>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-1">Traffic & Emergency Services</h3>
                  <p className="text-gray-600 text-sm">Traffic control and emergency response</p>
                </div>
              </div>
              <ul className="space-y-2">
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">🚦</span>
                  <span><strong>Traffic Control Police Station:</strong> 0254-11-70-93</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">🚗</span>
                  <span><strong>Traffic Accident Investigation:</strong> 0251-11-31-60</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">🔥</span>
                  <span><strong>Emergency Fire & Accident Control:</strong> 0251-12-13-71</span>
                </li>
              </ul>
            </div>

            {/* Emergency Information */}
            <div className="bg-red-50 border border-red-200 rounded-lg shadow-sm p-5">
              <div className="flex items-start mb-4">
                <span className="text-3xl mr-4">⚠️</span>
                <div>
                  <h3 className="text-lg font-semibold text-red-800 mb-1">Emergency Information</h3>
                  <p className="text-red-600 text-sm">Important emergency contacts and information</p>
                </div>
              </div>
              <ul className="space-y-2">
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">🚨</span>
                  <span><strong>Emergency Services:</strong> Call 911 or local emergency numbers</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">📞</span>
                  <span><strong>Police Emergency:</strong> Use short code 620 for immediate response</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">🏥</span>
                  <span><strong>Medical Emergency:</strong> Contact nearest hospital or emergency services</span>
                </li>
                <li className="text-gray-700 text-sm flex items-start">
                  <span className="mr-2">💡</span>
                  <span><strong>Tip:</strong> Keep these numbers saved in your phone for emergencies</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-100 p-5 text-center text-gray-600 text-sm mt-6 rounded-lg">
            <p>© 2024 Dire Dawa Police Clinic System. All rights reserved.</p>
            <p className="mt-1">For emergencies, please call the appropriate police station or use emergency services.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
