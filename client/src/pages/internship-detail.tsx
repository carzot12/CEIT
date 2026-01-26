import { useRoute, Link } from "wouter";
import { useInternship } from "@/hooks/use-internships";
import { useCreateApplication, useApplications } from "@/hooks/use-applications";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Building, MapPin, Calendar, CheckCircle2, ArrowLeft, Share2, Briefcase } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";

export default function InternshipDetailPage() {
  const [, params] = useRoute("/internships/:id");
  const id = parseInt(params?.id || "0");
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const { data: internship, isLoading } = useInternship(id);
  const { data: applications } = useApplications();
  const { mutate: apply, isPending } = useCreateApplication();

  const existingApplication = applications?.find(a => a.internshipId === id);

  const handleApply = () => {
    apply({ internshipId: id }, {
      onSuccess: () => {
        setOpen(false);
        toast({
          title: "Application Submitted",
          description: `You have successfully applied to ${internship?.company}. Good luck!`,
        });
      },
      onError: (err) => {
        toast({
          title: "Error",
          description: err.message,
          variant: "destructive",
        });
      }
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-64 w-full rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-1/2" />
          </div>
        </div>
      </Layout>
    );
  }

  if (!internship) return <Layout><div>Not found</div></Layout>;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <Link href="/internships">
          <Button variant="ghost" className="mb-6 pl-0 hover:bg-transparent hover:text-blue-600 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Internships
          </Button>
        </Link>

        {/* Header Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Briefcase className="w-64 h-64 rotate-12" />
          </div>
          
          <div className="relative z-10">
            <div className="flex flex-wrap gap-3 mb-6">
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 px-3 py-1">Full Time Internship</Badge>
              {existingApplication && (
                <Badge className="bg-green-100 text-green-800 border-0 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Applied on {format(new Date(existingApplication.appliedAt!), 'MMM d, yyyy')}
                </Badge>
              )}
            </div>

            <h1 className="text-4xl font-display font-bold text-slate-900 mb-4">{internship.title}</h1>
            
            <div className="flex flex-wrap items-center gap-6 text-slate-600 mb-8">
              <div className="flex items-center gap-2 font-medium">
                <Building className="w-5 h-5 text-blue-600" />
                {internship.company}
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-slate-400" />
                {internship.location}
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-slate-400" />
                Posted {internship.postedAt && format(new Date(internship.postedAt), 'MMM d, yyyy')}
              </div>
            </div>

            <div className="flex gap-4">
              {existingApplication ? (
                <Button disabled className="bg-green-600 text-white opacity-100 px-8 h-12 text-lg">
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  Application Sent
                </Button>
              ) : (
                <Dialog open={open} onOpenChange={setOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20 px-8 h-12 text-lg">
                      Apply Now
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Apply to {internship.company}</DialogTitle>
                      <DialogDescription>
                        You are about to submit your application for the <strong>{internship.title}</strong> position.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 text-sm text-slate-600">
                      <p className="mb-2">Your profile information and resume will be shared with the employer.</p>
                      <p>Make sure your profile is up to date before proceeding.</p>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                      <Button onClick={handleApply} disabled={isPending} className="bg-blue-600 text-white">
                        {isPending ? "Submitting..." : "Confirm Application"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
              <Button variant="outline" className="h-12 w-12 p-0 border-slate-300">
                <Share2 className="w-5 h-5 text-slate-600" />
              </Button>
            </div>
          </div>
        </div>

        {/* Content Layout */}
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <section className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
              <h2 className="text-xl font-display font-bold text-slate-900 mb-4 flex items-center gap-2">
                <span className="w-1 h-6 bg-blue-600 rounded-full"></span>
                Job Description
              </h2>
              <div className="prose prose-slate max-w-none text-slate-600">
                <p className="whitespace-pre-wrap leading-relaxed">{internship.description}</p>
              </div>
            </section>

            <section className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
              <h2 className="text-xl font-display font-bold text-slate-900 mb-4 flex items-center gap-2">
                <span className="w-1 h-6 bg-orange-500 rounded-full"></span>
                Requirements
              </h2>
              <div className="prose prose-slate max-w-none text-slate-600">
                <p className="whitespace-pre-wrap leading-relaxed">{internship.requirements}</p>
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-900 text-white rounded-xl p-6 shadow-lg">
              <h3 className="font-bold font-display text-lg mb-4">About the Company</h3>
              <p className="text-slate-300 text-sm mb-4">
                {internship.company} is a leading firm in the civil engineering sector, known for innovative infrastructure projects and sustainable design solutions.
              </p>
              <div className="border-t border-slate-700 pt-4 mt-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Industry</span>
                  <span className="font-medium">Civil Engineering</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Size</span>
                  <span className="font-medium">500-1000 Employees</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
