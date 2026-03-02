'use client';

import { useState, useCallback } from 'react';

export interface DomainResult {
  domain: string;
  tld: string;
  available: boolean;
  price?: number;
  currency?: string;
  purchaseUrl?: string;
}

export interface DomainCheckResponse {
  name: string;
  domains: DomainResult[];
  bestOption?: DomainResult;
}

export function useDomainCheck() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<DomainCheckResponse[]>([]);

  const checkDomains = useCallback(async (names: string[]) => {
    if (!names || names.length === 0) return [];
    
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/domains/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ names }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to check domains');
      }

      const data = await response.json();
      setResults(data.data);
      return data.data as DomainCheckResponse[];
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred';
      setError(message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setResults([]);
  }, []);

  return {
    loading,
    error,
    results,
    checkDomains,
    reset,
  };
}
