"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { publicApi } from "@/lib/public-api";
import { getErrorMessage } from "@/lib/api-client";
import { useToast } from "@/providers/toast-provider";

const schema = z.object({
  full_name: z.string().min(2, "Please enter your full name").max(120),
  phone: z
    .string()
    .min(7, "Please enter a valid phone number")
    .max(24)
    .regex(/^[0-9+\-\s().]+$/, "Please enter a valid phone number"),
  email: z.string().email("Please enter a valid email").optional().or(z.literal("")),
  course_id: z.string().optional(),
  service_id: z.string().optional(),
  message: z.string().max(2000, "Message is too long").optional(),
});

type FormValues = z.infer<typeof schema>;

export function InquiryForm({
  source = "website",
  showSelectors = true,
  defaultCourseId,
  defaultCourseTitle,
  defaultServiceId,
  defaultServiceTitle,
  compact = false,
}: {
  source?: string;
  showSelectors?: boolean;
  defaultCourseId?: string;
  defaultCourseTitle?: string;
  defaultServiceId?: string;
  defaultServiceTitle?: string;
  compact?: boolean;
}) {
  const courseId = defaultCourseId || "";
  const serviceId = defaultServiceId || "";
  const toast = useToast();
  const [success, setSuccess] = useState<string | null>(null);

  const coursesQuery = useQuery({
    queryKey: ["inquiry-courses"],
    queryFn: () => publicApi.courses({ page_size: 100, sort: "title" }),
    enabled: showSelectors,
  });
  const servicesQuery = useQuery({
    queryKey: ["inquiry-services"],
    queryFn: () => publicApi.services({ page_size: 100 }),
    enabled: showSelectors,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: "",
      phone: "",
      email: "",
      course_id: courseId,
      service_id: serviceId,
      message: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      publicApi.submitInquiry({
        full_name: values.full_name,
        phone: values.phone,
        email: values.email || undefined,
        course_id: values.course_id || undefined,
        service_id: values.service_id || undefined,
        message: values.message || undefined,
        source,
      }),
    onSuccess: (data) => {
      setSuccess(data.message);
      toast.success("Inquiry sent", "Our team will contact you shortly.");
      reset({ full_name: "", phone: "", email: "", course_id: courseId, service_id: serviceId, message: "" });
    },
    onError: (error) => {
      toast.error("Could not send inquiry", getErrorMessage(error));
    },
  });

  if (success) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-success/20 bg-success-soft p-6 text-center sm:p-8">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-success shadow-sm">
          <CheckCircle2 size={28} />
        </span>
        <h3 className="mt-4 font-display text-xl font-bold text-ink">Thank you for reaching out</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{success}</p>
        <button type="button" onClick={() => setSuccess(null)} className="btn btn-secondary btn-sm mt-5">
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="full_name">
            Full name <span className="text-danger">*</span>
          </label>
          <input id="full_name" className="input" placeholder="Your full name" {...register("full_name")} />
          {errors.full_name ? <p className="field-error">{errors.full_name.message}</p> : null}
        </div>
        <div>
          <label className="label" htmlFor="phone">
            Phone number <span className="text-danger">*</span>
          </label>
          <input id="phone" className="input" placeholder="98XXXXXXXX" inputMode="tel" {...register("phone")} />
          {errors.phone ? <p className="field-error">{errors.phone.message}</p> : null}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="email">
          Email <span className="text-muted font-normal">(optional)</span>
        </label>
        <input id="email" type="email" className="input" placeholder="you@example.com" {...register("email")} />
        {errors.email ? <p className="field-error">{errors.email.message}</p> : null}
      </div>

      {showSelectors ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="course_id">
              Course of interest
            </label>
            <select id="course_id" className="select" {...register("course_id")}>
              <option value="">Select a course</option>
              {defaultCourseId && defaultCourseTitle ? <option value={defaultCourseId}>{defaultCourseTitle}</option> : null}
              {coursesQuery.data?.items
                .filter((course) => course.id !== defaultCourseId)
                .map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="service_id">
              Service of interest
            </label>
            <select id="service_id" className="select" {...register("service_id")}>
              <option value="">Select a service</option>
              {defaultServiceId && defaultServiceTitle ? (
                <option value={defaultServiceId}>{defaultServiceTitle}</option>
              ) : null}
              {servicesQuery.data?.items
                .filter((service) => service.id !== defaultServiceId)
                .map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.title}
                  </option>
                ))}
            </select>
          </div>
        </div>
      ) : null}

      <div>
        <label className="label" htmlFor="message">
          Message
        </label>
        <textarea
          id="message"
          className="textarea"
          rows={compact ? 3 : 5}
          placeholder="Tell us how we can help you..."
          {...register("message")}
        />
        {errors.message ? <p className="field-error">{errors.message.message}</p> : null}
      </div>

      <button type="submit" className="btn btn-primary w-full" disabled={mutation.isPending}>
        {mutation.isPending ? <Loader2 size={17} className="animate-spin" /> : <Send size={16} />}
        {mutation.isPending ? "Sending..." : "Submit Inquiry"}
      </button>
      <p className="text-center text-[0.7rem] leading-relaxed text-muted">
        By submitting this form you agree to be contacted by the institute about your inquiry. Your details are not
        shared with third parties.
      </p>
    </form>
  );
}
