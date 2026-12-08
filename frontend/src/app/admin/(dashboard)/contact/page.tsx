"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { adminApi } from "@/lib/admin-api";
import { getErrorMessage } from "@/lib/api-client";
import { AdminPageHeader, AdminCard } from "@/components/admin/admin-ui";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/providers/toast-provider";
import type { ContactInformation } from "@/lib/types";

export default function AdminContactPage() {
  const query = useQuery({ queryKey: ["admin-contact"], queryFn: adminApi.contact.get });

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Contact information" description="These details appear across the website, footer and contact page." />
      {query.isLoading ? (
        <AdminCard>
          <div className="space-y-4 p-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="skeleton h-10" />
            ))}
          </div>
        </AdminCard>
      ) : query.data ? (
        <ContactForm key={query.data.id} contact={query.data} />
      ) : (
        <AdminCard>
          <EmptyState title="Contact details unavailable" description="Could not load contact information from the server." className="border-0" />
        </AdminCard>
      )}
    </div>
  );
}

type FormValues = {
  address: string;
  phone: string;
  alt_phone: string;
  telephone: string;
  email: string;
  website: string;
  map_embed_url: string;
  facebook_url: string;
  instagram_url: string;
  linkedin_url: string;
  youtube_url: string;
  tiktok_url: string;
  office_hours: string;
};

function ContactForm({ contact }: { contact: ContactInformation }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { register, handleSubmit } = useForm<FormValues>({
    defaultValues: {
      address: contact.address || "",
      phone: contact.phone || "",
      alt_phone: contact.alt_phone || "",
      telephone: contact.telephone || "",
      email: contact.email || "",
      website: contact.website || "",
      map_embed_url: contact.map_embed_url || "",
      facebook_url: contact.facebook_url || "",
      instagram_url: contact.instagram_url || "",
      linkedin_url: contact.linkedin_url || "",
      youtube_url: contact.youtube_url || "",
      tiktok_url: contact.tiktok_url || "",
      office_hours: contact.office_hours || "",
    },
  });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => adminApi.contact.update(payload),
    onSuccess: () => {
      toast.success("Contact information saved");
      queryClient.invalidateQueries({ queryKey: ["admin-contact"] });
    },
    onError: (error) => toast.error("Could not save", getErrorMessage(error)),
  });

  return (
    <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-6">
      <AdminCard title="Primary details" description="Core contact channels shown in the header and footer.">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Address</label>
            <input className="input" {...register("address")} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" {...register("phone")} />
          </div>
          <div>
            <label className="label">Alternate phone</label>
            <input className="input" {...register("alt_phone")} />
          </div>
          <div>
            <label className="label">Landline / telephone</label>
            <input className="input" {...register("telephone")} />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" {...register("email")} />
          </div>
          <div>
            <label className="label">Website</label>
            <input className="input" {...register("website")} />
          </div>
          <div>
            <label className="label">Office hours</label>
            <input className="input" {...register("office_hours")} placeholder="Sun – Fri, 9:00 AM – 5:00 PM" />
          </div>
        </div>
      </AdminCard>

      <AdminCard title="Map" description="Paste a Google Maps embed URL used on the contact page.">
        <div className="p-5">
          <label className="label">Map embed URL</label>
          <input className="input" {...register("map_embed_url")} placeholder="https://www.google.com/maps/embed?..." />
        </div>
      </AdminCard>

      <AdminCard title="Social profiles" description="Leave blank to hide a social link from the website.">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <div>
            <label className="label">Facebook URL</label>
            <input className="input" {...register("facebook_url")} />
          </div>
          <div>
            <label className="label">Instagram URL</label>
            <input className="input" {...register("instagram_url")} />
          </div>
          <div>
            <label className="label">LinkedIn URL</label>
            <input className="input" {...register("linkedin_url")} />
          </div>
          <div>
            <label className="label">YouTube URL</label>
            <input className="input" {...register("youtube_url")} />
          </div>
          <div>
            <label className="label">TikTok URL</label>
            <input className="input" {...register("tiktok_url")} />
          </div>
        </div>
      </AdminCard>

      <div className="flex justify-end">
        <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {mutation.isPending ? "Saving..." : "Save contact information"}
        </button>
      </div>
    </form>
  );
}
