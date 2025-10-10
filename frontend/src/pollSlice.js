import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  role: 'student', // or 'teacher'
  poll: null,
  pollHistory: [],
  chat: [],
  participants: [],
  buffer: false,
};

const pollSlice = createSlice({
  name: 'poll',
  initialState,
  reducers: {
    setRole(state, action) {
      state.role = action.payload;
    },
    setPoll(state, action) {
      state.poll = action.payload;
    },
    addPollHistory(state, action) {
      // Only add if not duplicate question
      if (!state.pollHistory.some(p => p.question === action.payload.question)) {
        state.pollHistory.push(action.payload);
      }
    },
    addChat(state, action) {
      state.chat.push(action.payload);
    },
    setParticipants(state, action) {
      state.participants = action.payload;
    },
    setBuffer(state, action) {
      state.buffer = action.payload;
    },
  },
});

export const { setRole, setPoll, addPollHistory, addChat, setParticipants, setBuffer } = pollSlice.actions;
export default pollSlice.reducer;
