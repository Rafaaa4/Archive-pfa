import React, { createContext, useContext, useState } from 'react';
import { getUserData } from '../utils/auth';

const DashboardContext = createContext();

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};

export const DashboardProvider = ({ children }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [triggerUpload, setTriggerUpload] = useState(false);
  const user = getUserData();

  const value = {
    searchQuery,
    setSearchQuery,
    triggerUpload,
    setTriggerUpload,
    user,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
};
