import { useSyncExternalStore } from "react";
import { seedData } from "./seed";

const STORAGE_KEY = "roaddocz_v1";

const loadInitialState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // fall through to seed
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seedData));
  return JSON.parse(JSON.stringify(seedData));
};

let state = loadInitialState();
const listeners = new Set();

const persist = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
};

const getState = () => state;
const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useStore = (selector = (s) => s) =>
  useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(state),
  );

const newId = (prefix) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// ---- Drivers ----
export const addDriver = (driver) => {
  state = { ...state, drivers: [...state.drivers, { ...driver, id: newId("drv") }] };
  persist();
};
export const updateDriver = (id, patch) => {
  state = {
    ...state,
    drivers: state.drivers.map((d) => (d.id === id ? { ...d, ...patch } : d)),
  };
  persist();
};
export const removeDriver = (id) => {
  state = {
    ...state,
    drivers: state.drivers.filter((d) => d.id !== id),
    documents: state.documents.filter((d) => !(d.ownerType === "Driver" && d.ownerId === id)),
  };
  persist();
};

// ---- Trucks ----
export const addTruck = (truck) => {
  state = { ...state, trucks: [...state.trucks, { ...truck, id: newId("trk") }] };
  persist();
};
export const updateTruck = (id, patch) => {
  state = {
    ...state,
    trucks: state.trucks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
  };
  persist();
};
export const removeTruck = (id) => {
  state = {
    ...state,
    trucks: state.trucks.filter((t) => t.id !== id),
    documents: state.documents.filter((d) => !(d.ownerType === "Vehicle" && d.ownerId === id)),
  };
  persist();
};

// ---- Trailers ----
export const addTrailer = (trailer) => {
  state = { ...state, trailers: [...state.trailers, { ...trailer, id: newId("trl") }] };
  persist();
};
export const updateTrailer = (id, patch) => {
  state = {
    ...state,
    trailers: state.trailers.map((t) => (t.id === id ? { ...t, ...patch } : t)),
  };
  persist();
};
export const removeTrailer = (id) => {
  state = {
    ...state,
    trailers: state.trailers.filter((t) => t.id !== id),
    documents: state.documents.filter((d) => !(d.ownerType === "Trailer" && d.ownerId === id)),
  };
  persist();
};

// ---- Documents ----
export const addDocument = (doc) => {
  state = {
    ...state,
    documents: [
      ...state.documents,
      { ...doc, id: newId("doc"), uploadedAt: new Date().toISOString().slice(0, 10) },
    ],
  };
  persist();
};
export const updateDocument = (id, patch) => {
  state = {
    ...state,
    documents: state.documents.map((d) => (d.id === id ? { ...d, ...patch } : d)),
  };
  persist();
};
export const removeDocument = (id) => {
  state = { ...state, documents: state.documents.filter((d) => d.id !== id) };
  persist();
};

// ---- Company ----
export const updateCompany = (patch) => {
  state = { ...state, company: { ...state.company, ...patch } };
  persist();
};

export const resetData = () => {
  state = JSON.parse(JSON.stringify(seedData));
  persist();
};

export { getState };
