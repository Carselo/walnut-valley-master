import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const HACCPContext = createContext();

const initialState = {
  temperatureLogs: [],
  sanitationLogs: [],
  correctiveActions: [],
  trainingRecords: [],
  suppliers: [],
  supplierVerifications: [],
  equipment: [],
  haccpPlans: [],
  notifications: [],
  dashboardSummary: null,
  loading: false,
  error: null
};

function haccpReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'SET_TEMPERATURE_LOGS':
      return { ...state, temperatureLogs: action.payload, loading: false };
    case 'ADD_TEMPERATURE_LOG':
      return {
        ...state,
        temperatureLogs: [action.payload, ...state.temperatureLogs],
        loading: false
      };
    case 'SET_SANITATION_LOGS':
      return { ...state, sanitationLogs: action.payload, loading: false };
    case 'ADD_SANITATION_LOG':
      return {
        ...state,
        sanitationLogs: [action.payload, ...state.sanitationLogs],
        loading: false
      };
    case 'SET_CORRECTIVE_ACTIONS':
      return { ...state, correctiveActions: action.payload, loading: false };
    case 'ADD_CORRECTIVE_ACTION':
      return {
        ...state,
        correctiveActions: [action.payload, ...state.correctiveActions],
        loading: false
      };
    case 'UPDATE_CORRECTIVE_ACTION':
      return {
        ...state,
        correctiveActions: state.correctiveActions.map(ca =>
          ca.id === action.payload.id ? action.payload : ca
        ),
        loading: false
      };
    case 'SET_TRAINING_RECORDS':
      return { ...state, trainingRecords: action.payload, loading: false };
    case 'ADD_TRAINING_RECORD':
      return {
        ...state,
        trainingRecords: [action.payload, ...state.trainingRecords],
        loading: false
      };
    case 'SET_SUPPLIERS':
      return { ...state, suppliers: action.payload, loading: false };
    case 'SET_SUPPLIER_VERIFICATIONS':
      return { ...state, supplierVerifications: action.payload, loading: false };
    case 'SET_EQUIPMENT':
      return { ...state, equipment: action.payload, loading: false };
    case 'ADD_EQUIPMENT':
      return {
        ...state,
        equipment: [action.payload, ...state.equipment],
        loading: false
      };
    case 'SET_HACCP_PLANS':
      return { ...state, haccpPlans: action.payload, loading: false };
    case 'SET_NOTIFICATIONS':
      return { ...state, notifications: action.payload, loading: false };
    case 'UPDATE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.map(n =>
          n.id === action.payload.id ? action.payload : n
        )
      };
    case 'SET_DASHBOARD_SUMMARY':
      return { ...state, dashboardSummary: action.payload, loading: false };
    default:
      return state;
  }
}

export function HACCPProvider({ children }) {
  const [state, dispatch] = useReducer(haccpReducer, initialState);
  const { user, token } = useAuth();

  const api = axios.create({
    baseURL: '/api/haccp',
    headers: {
      Authorization: token ? `Bearer ${token}` : ''
    }
  });

  // Temperature Monitoring Functions
  const fetchTemperatureLogs = async (filters = {}) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.get('/temperature-logs', { params: filters });
      dispatch({ type: 'SET_TEMPERATURE_LOGS', payload: response.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to fetch temperature logs' });
    }
  };

  const addTemperatureLog = async (logData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.post('/temperature-logs', logData);
      dispatch({ type: 'ADD_TEMPERATURE_LOG', payload: response.data });
      return response.data;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to add temperature log' });
      throw error;
    }
  };

  // Equipment Functions
  const fetchEquipment = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.get('/equipment');
      dispatch({ type: 'SET_EQUIPMENT', payload: response.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to fetch equipment' });
    }
  };

  const addEquipment = async (equipmentData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.post('/equipment', equipmentData);
      dispatch({ type: 'ADD_EQUIPMENT', payload: response.data });
      return response.data;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to add equipment' });
      throw error;
    }
  };

  // Sanitation Functions
  const fetchSanitationLogs = async (filters = {}) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.get('/sanitation-logs', { params: filters });
      dispatch({ type: 'SET_SANITATION_LOGS', payload: response.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to fetch sanitation logs' });
    }
  };

  const addSanitationLog = async (logData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.post('/sanitation-logs', logData);
      dispatch({ type: 'ADD_SANITATION_LOG', payload: response.data });
      return response.data;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to add sanitation log' });
      throw error;
    }
  };

  // Corrective Actions Functions
  const fetchCorrectiveActions = async (filters = {}) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.get('/corrective-actions', { params: filters });
      dispatch({ type: 'SET_CORRECTIVE_ACTIONS', payload: response.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to fetch corrective actions' });
    }
  };

  const addCorrectiveAction = async (actionData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.post('/corrective-actions', actionData);
      dispatch({ type: 'ADD_CORRECTIVE_ACTION', payload: response.data });
      return response.data;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to add corrective action' });
      throw error;
    }
  };

  const updateCorrectiveAction = async (id, updateData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.put(`/corrective-actions/${id}`, updateData);
      dispatch({ type: 'UPDATE_CORRECTIVE_ACTION', payload: response.data });
      return response.data;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to update corrective action' });
      throw error;
    }
  };

  // Training Functions
  const fetchTrainingRecords = async (filters = {}) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.get('/training-records', { params: filters });
      dispatch({ type: 'SET_TRAINING_RECORDS', payload: response.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to fetch training records' });
    }
  };

  const addTrainingRecord = async (recordData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.post('/training-records', recordData);
      dispatch({ type: 'ADD_TRAINING_RECORD', payload: response.data });
      return response.data;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to add training record' });
      throw error;
    }
  };

  // Supplier Functions
  const fetchSuppliers = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.get('/suppliers');
      dispatch({ type: 'SET_SUPPLIERS', payload: response.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to fetch suppliers' });
    }
  };

  const fetchSupplierVerifications = async (filters = {}) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.get('/supplier-verifications', { params: filters });
      dispatch({ type: 'SET_SUPPLIER_VERIFICATIONS', payload: response.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to fetch supplier verifications' });
    }
  };

  // HACCP Plans Functions
  const fetchHACCPPlans = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.get('/haccp-plans');
      dispatch({ type: 'SET_HACCP_PLANS', payload: response.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to fetch HACCP plans' });
    }
  };

  // Notifications Functions
  const fetchNotifications = async (filters = {}) => {
    try {
      const response = await api.get('/notifications', { params: filters });
      dispatch({ type: 'SET_NOTIFICATIONS', payload: response.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to fetch notifications' });
    }
  };

  const markNotificationAsRead = async (id) => {
    try {
      const response = await api.put(`/notifications/${id}/mark-read`);
      dispatch({ type: 'UPDATE_NOTIFICATION', payload: response.data });
      return response.data;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to mark notification as read' });
      throw error;
    }
  };

  // Dashboard Functions
  const fetchDashboardSummary = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.get('/dashboard-summary');
      dispatch({ type: 'SET_DASHBOARD_SUMMARY', payload: response.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.error || 'Failed to fetch dashboard summary' });
    }
  };

  // Clear error function
  const clearError = () => {
    dispatch({ type: 'SET_ERROR', payload: null });
  };

  // Auto-refresh notifications every 30 seconds
  useEffect(() => {
    if (user && token) {
      fetchNotifications({ read_status: false });
      const interval = setInterval(() => {
        fetchNotifications({ read_status: false });
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [user, token]);

  const value = {
    ...state,

    // Temperature monitoring
    fetchTemperatureLogs,
    addTemperatureLog,

    // Equipment
    fetchEquipment,
    addEquipment,

    // Sanitation
    fetchSanitationLogs,
    addSanitationLog,

    // Corrective actions
    fetchCorrectiveActions,
    addCorrectiveAction,
    updateCorrectiveAction,

    // Training
    fetchTrainingRecords,
    addTrainingRecord,

    // Suppliers
    fetchSuppliers,
    fetchSupplierVerifications,

    // HACCP Plans
    fetchHACCPPlans,

    // Notifications
    fetchNotifications,
    markNotificationAsRead,

    // Dashboard
    fetchDashboardSummary,

    // Utility
    clearError
  };

  return (
    <HACCPContext.Provider value={value}>
      {children}
    </HACCPContext.Provider>
  );
}

export function useHACCP() {
  const context = useContext(HACCPContext);
  if (!context) {
    throw new Error('useHACCP must be used within a HACCPProvider');
  }
  return context;
}