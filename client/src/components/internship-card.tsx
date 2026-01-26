import { Link } from "wouter";
import { type Internship } from "@shared/schema";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Building, Calendar, ArrowRight, CheckCircle2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface InternshipCardProps {
  internship: Internship;
  isApplied?: boolean;
}

export function InternshipCard({ internship, isApplied = false }: InternshipCardProps) {
  // Extract keywords for badges based on description
  const keywords = ["Structural", "Geotechnical", "Transportation", "Environmental", "Construction"]
    .filter(k => internship.description.includes(k) || internship.title.includes(k))
    .slice(0, 2);

  return (
    <Card className="group h-full flex flex-col transition-all duration-300 hover:shadow-xl hover:shadow-blue-900/5 hover:-translate-y-1 border-slate-200">
      <CardHeader className="p-6 pb-4">
        <div className="flex justify-between items-start mb-2">
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 font-medium">
            Full Time
          </Badge>
          {isApplied && (
            <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Applied
            </Badge>
          )}
        </div>
        <h3 className="text-xl font-bold font-display text-slate-900 leading-tight group-hover:text-blue-700 transition-colors">
          {internship.title}
        </h3>
        <div className="flex items-center gap-2 mt-2 text-slate-500 font-medium text-sm">
          <Building className="w-4 h-4" />
          {internship.company}
        </div>
      </CardHeader>
      
      <CardContent className="px-6 flex-1">
        <div className="flex flex-col gap-2 text-sm text-slate-500 mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400" />
            {internship.location}
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            Posted {internship.postedAt ? formatDistanceToNow(new Date(internship.postedAt), { addSuffix: true }) : 'recently'}
          </div>
        </div>
        
        <p className="text-slate-600 line-clamp-3 text-sm leading-relaxed mb-4">
          {internship.description}
        </p>

        <div className="flex flex-wrap gap-2">
          {keywords.map(tag => (
            <span key={tag} className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded font-medium border border-slate-200">
              {tag}
            </span>
          ))}
        </div>
      </CardContent>

      <CardFooter className="p-6 pt-0 mt-4">
        <Link href={`/internships/${internship.id}`} className="w-full">
          <Button className="w-full bg-slate-900 hover:bg-blue-700 text-white group-hover:shadow-lg transition-all">
            View Details
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
