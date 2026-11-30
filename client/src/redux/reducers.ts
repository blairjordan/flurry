import { combineReducers, createReducer } from "@reduxjs/toolkit"
import { Agent, Decision, Desk } from "../lib/office"
import { setDecisions, upsertAgent, upsertDesk } from "./actions"

export interface OfficeState {
  agents: Record<string, Agent>
  desks: Record<string, Desk>
  decisions: Decision[]
}

const initialState: OfficeState = {
  agents: {},
  desks: {},
  decisions: [],
}

const officeReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(upsertAgent, (state, action) => {
      state.agents[action.payload.id] = action.payload
    })
    .addCase(upsertDesk, (state, action) => {
      state.desks[action.payload.id] = action.payload
    })
    .addCase(setDecisions, (state, action) => {
      state.decisions = action.payload
    })
})

const rootReducer = combineReducers({
  office: officeReducer,
})

export { rootReducer }
