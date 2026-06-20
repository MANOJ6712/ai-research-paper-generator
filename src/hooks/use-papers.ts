import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function usePapers(orderAscending = false) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["papers", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("papers")
        .select("*")
        .order("created_at", { ascending: orderAscending });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}
