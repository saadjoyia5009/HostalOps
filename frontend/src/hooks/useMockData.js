import { useEffect, useState } from "react";
export function useMockData(value, delay = 800) {
  const [state, setState] = useState({ loading: true, data: null, error: null });
  useEffect(() => {
    const id = setTimeout(() => setState({ loading: false, data: value, error: null }), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return state;
}
