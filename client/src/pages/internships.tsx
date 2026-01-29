import { useState } from "react";
import { useInternships } from "@/hooks/use-internships";
import { useApplications } from "@/hooks/use-applications";
import { Layout } from "@/components/layout";
import { InternshipCard } from "@/components/internship-card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, MapPin, Filter } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function InternshipsPage() {
  const { data: internships, isLoading } = useInternships();
  const { data: applications } = useApplications();
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState<string>("all");

  const appliedIds = new Set(applications?.map(app => app.internshipId));

  const filteredInternships = internships?.filter(internship => {
    const matchesSearch = internship.title.toLowerCase().includes(search.toLowerCase()) || 
                          internship.company.toLowerCase().includes(search.toLowerCase());
    const matchesLocation = locationFilter === "all" || internship.location.includes(locationFilter);
    return matchesSearch && matchesLocation;
  });

  // Extract unique locations for filter
  const locations = Array.from(new Set(internships?.map(i => i.location.split(',')[0].trim())));

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">Internship Opportunities</h1>
          <p className="text-slate-500">Find your next role in civil engineering, construction, and infrastructure.</p>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Search by role or company..." 
              className="pl-10 bg-slate-50 border-slate-200 focus-visible:ring-blue-600"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-full md:w-64">
            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger className="bg-slate-50 border-slate-200">
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="w-4 h-4" />
                  <SelectValue placeholder="Filter by Location" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {locations.map(loc => (
                  <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-10 w-full mt-auto" />
              </div>
            ))}
          </div>
        ) : filteredInternships && filteredInternships.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInternships.map(internship => (
              <InternshipCard 
                key={internship.id} 
                internship={internship} 
                isApplied={appliedIds.has(internship.id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
            <Filter className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900">No internships found</h3>
            <p className="text-slate-500">Try adjusting your search criteria.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
