import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

export const fetchInteractions = createAsyncThunk(
  'crm/fetchInteractions',
  async () => {
    const response = await axios.get(`${API_BASE_URL}/interaction`);
    return response.data;
  }
);

export const fetchHCPs = createAsyncThunk(
  'crm/fetchHCPs',
  async () => {
    const response = await axios.get(`${API_BASE_URL}/hcp`);
    return response.data;
  }
);

export const logInteraction = createAsyncThunk(
  'crm/logInteraction',
  async (interactionData) => {
    const response = await axios.post(`${API_BASE_URL}/interaction`, interactionData);
    return response.data;
  }
);

export const sendChatMessage = createAsyncThunk(
  'crm/sendChatMessage',
  async ({ message, interaction_id }) => {
    const response = await axios.post(`${API_BASE_URL}/chat-log`, { message, interaction_id });
    return response.data.response;
  }
);

const crmSlice = createSlice({
  name: 'crm',
  initialState: {
    interactions: [],
    hcps: [],
    loading: false,
    error: null,
    chatHistory: [],
    activeTab: 'form', // 'form' or 'chat'
    draftInteraction: null, // AI extracted data for the form
  },
  reducers: {
    setActiveTab: (state, action) => {
      state.activeTab = action.payload;
    },
    addChatMessage: (state, action) => {
      state.chatHistory.push(action.payload);
    },
    setDraftInteraction: (state, action) => {
      state.draftInteraction = action.payload;
    },
    clearDraftInteraction: (state) => {
      state.draftInteraction = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInteractions.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.loading = false;
        state.interactions = action.payload;
      })
      .addCase(fetchHCPs.fulfilled, (state, action) => {
        state.hcps = action.payload;
      })
      .addCase(logInteraction.fulfilled, (state, action) => {
        state.interactions.unshift(action.payload);
        state.draftInteraction = null; // Clear draft after successful save
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        if (action.payload.extraction) {
          state.draftInteraction = action.payload.extraction;
        }
      });
  },
});

export const { setActiveTab, addChatMessage } = crmSlice.actions;
export default crmSlice.reducer;
