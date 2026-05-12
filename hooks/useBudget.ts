"use client";

import { useEffect, useState, useCallback } from "react";

interface BudgetState {
  remaining: number;
  total: number;
  loading: boolean;
}

export function useBudget(refreshTrigger?: number) {
  const [state, setState] = useState<BudgetState>({
    remaining: 20000,
    total: 20000,
    loading: true,
  });

  const fetch_budget = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true }));
    try {
      const res = await fetch("/api/budget");
      const data = await res.json();
      setState({
        remaining: data.remaining,
        total: data.total,
        loading: false,
      });
    } catch {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  useEffect(() => {
    fetch_budget();
  }, [fetch_budget, refreshTrigger]);

  return state;
}
