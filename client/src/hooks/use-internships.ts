import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

export function useInternships() {
  return useQuery({
    queryKey: [api.internships.list.path],
    queryFn: async () => {
      const res = await fetch(api.internships.list.path);
      if (!res.ok) throw new Error("Failed to fetch internships");
      const data = await res.json();
      return api.internships.list.responses[200].parse(data);
    },
  });
}

export function useInternship(id: number) {
  return useQuery({
    queryKey: [api.internships.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.internships.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch internship");
      const data = await res.json();
      return api.internships.get.responses[200].parse(data);
    },
  });
}
