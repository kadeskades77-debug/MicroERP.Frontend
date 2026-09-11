import { useSyncExternalStore } from "react";

import {
  getCurrentUser,
  login as loginApi,
} from "../api/authApi";
import type {
  CurrentUser,
  LoginRequest,
} from "../types/auth.types";

interface AuthState {
  accessToken: string | null;
  currentUser: CurrentUser | null;
  isLoading: boolean;
}

let state: AuthState = {
  accessToken: sessionStorage.getItem("accessToken"),
  currentUser: null,
  isLoading: true,
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function setState(newState: Partial<AuthState>) {
  state = {
    ...state,
    ...newState,
  };

  emit();
}

async function initializeAuth() {
  const token = sessionStorage.getItem("accessToken");

  if (!token) {
    setState({
      accessToken: null,
      currentUser: null,
      isLoading: false,
    });

    return;
  }

  try {
    const result = await getCurrentUser();

    if (!result.success || !result.data) {
      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("user");

      setState({
        accessToken: null,
        currentUser: null,
        isLoading: false,
      });

      return;
    }

    sessionStorage.setItem(
      "user",
      JSON.stringify(result.data),
    );

    setState({
      accessToken: token,
      currentUser: result.data,
      isLoading: false,
    });
  } catch {
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("user");

    setState({
      accessToken: null,
      currentUser: null,
      isLoading: false,
    });
  }
}

async function login(request: LoginRequest) {
  const result = await loginApi(request);

  if (!result.success || !result.data) {
    return result;
  }

  sessionStorage.setItem(
    "accessToken",
    result.data.token,
  );

  setState({
    accessToken: result.data.token,
    isLoading: true,
  });

  const currentUserResult = await getCurrentUser();

  if (!currentUserResult.success || !currentUserResult.data) {
    sessionStorage.removeItem("accessToken");

    setState({
      accessToken: null,
      currentUser: null,
      isLoading: false,
    });

    return {
      success: false,
      message:
        currentUserResult.message ||
        "Unable to load current user.",
      data: null,
    };
  }

  sessionStorage.setItem(
    "user",
    JSON.stringify(currentUserResult.data),
  );

  setState({
    accessToken: result.data.token,
    currentUser: currentUserResult.data,
    isLoading: false,
  });

  return result;
}

function logout() {
  sessionStorage.removeItem("accessToken");
  sessionStorage.removeItem("user");

  setState({
    accessToken: null,
    currentUser: null,
    isLoading: false,
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return state;
}

export function useAuthStore() {
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    getSnapshot,
  );
}

export const authStore = {
  initializeAuth,
  login,
  logout,
};