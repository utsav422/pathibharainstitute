"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, FileText, Loader2, Paperclip, Send, X } from "lucide-react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { publicApi } from "@/lib/public-api";
import { getErrorMessage } from "@/lib/api-client";
import { useToast } from "@/providers/toast-provider";

const MAX_RESUME_MB = 8;
const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"];

const schema = z.object({
  full_name: z.string().min(2, "Please enter your full name").max(120),
  email: z.string().email("Please enter a valid email"),
  phone: z
    .string()
    .min(7, "Please enter a valid phone number")
    .max(24)
    .regex(/^[0-9+\-\s().]+$/, "Please enter a valid phone number"),
  current_location: z.string().max(255).optional(),
  highest_qualification: z.string().max(255).optional(),
  years_experience: z.string().max(64).optional(),
  cover_letter: z.string().max(10000, "Cover letter is too long").optional(),
  portfolio_url: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof schema>;

export function CareerApplicationForm({
  careerId,
  careerTitle,
}: {
  careerId: string;
  careerTitle: string;
}) {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [resume, setResume] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: "",
      email: "",
      phone: "",
      current_location: "",
      highest_qualification: "",
      years_experience: "",
      cover_letter: "",
      portfolio_url: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      const form = new FormData();
      form.append("career_id", careerId);
      form.append("full_name", values.full_name);
      form.append("email", values.email);
      form.append("phone", values.phone);
      if (values.current_location) form.append("current_location", values.current_location);
      if (values.highest_qualification) form.append("highest_qualification", values.highest_qualification);
      if (values.years_experience) form.append("years_experience", values.years_experience);
      if (values.cover_letter) form.append("cover_letter", values.cover_letter);
      if (values.portfolio_url) form.append("portfolio_url", values.portfolio_url);
      form.append("source", "careers");
      if (resume) form.append("resume", resume);
      return publicApi.applyToCareer(form);
    },
    onSuccess: (data) => {
      setSuccess(data.message);
      toast.success("Application submitted", "Thank you for applying.");
      reset();
      setResume(null);
      if (fileRef.current) fileRef.current.value = "";
    },
    onError: (error) => toast.error("Could not submit application", getErrorMessage(error)),
  });

  const onFileChange = (file: File | null) => {
    setFileError(null);
    if (!file) {
      setResume(null);
      return;
    }
    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setFileError("Resume must be a PDF, DOC or DOCX file.");
      return;
    }
    if (file.size > MAX_RESUME_MB * 1024 * 1024) {
      setFileError(`Resume must be smaller than ${MAX_RESUME_MB}MB.`);
      return;
    }
    setResume(file);
  };

  const onSubmit = (values: FormValues) => {
    if (!resume) {
      setFileError("Please attach your resume (PDF, DOC or DOCX).");
      return;
    }
    mutation.mutate(values);
  };

  if (success) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-success/20 bg-success-soft p-6 text-center sm:p-8">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-success shadow-sm">
          <CheckCircle2 size={28} />
        </span>
        <h3 className="mt-4 font-display text-xl font-bold text-ink">Application received</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{success}</p>
        <button type="button" onClick={() => setSuccess(null)} className="btn btn-secondary btn-sm mt-5">
          Submit another application
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <p className="rounded-[var(--radius-sm)] bg-canvas px-3 py-2 text-xs text-muted">
        Applying for <span className="font-semibold text-ink">{careerTitle}</span>
      </p>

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
          Email <span className="text-danger">*</span>
        </label>
        <input id="email" type="email" className="input" placeholder="you@example.com" {...register("email")} />
        {errors.email ? <p className="field-error">{errors.email.message}</p> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="current_location">
            Current location
          </label>
          <input id="current_location" className="input" placeholder="City, district" {...register("current_location")} />
        </div>
        <div>
          <label className="label" htmlFor="years_experience">
            Years of experience
          </label>
          <input id="years_experience" className="input" placeholder="e.g. 2 years" {...register("years_experience")} />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="highest_qualification">
          Highest qualification
        </label>
        <input
          id="highest_qualification"
          className="input"
          placeholder="e.g. Certificate in Caregiving"
          {...register("highest_qualification")}
        />
      </div>

      <div>
        <label className="label" htmlFor="resume">
          Resume / CV <span className="text-danger">*</span>
        </label>
        <input
          ref={fileRef}
          id="resume"
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
        />
        {resume ? (
          <div className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-line bg-surface px-3 py-2.5">
            <span className="flex min-w-0 items-center gap-2 text-sm text-body">
              <FileText size={16} className="shrink-0 text-primary" />
              <span className="truncate">{resume.name}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setResume(null);
                if (fileRef.current) fileRef.current.value = "";
              }}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted hover:bg-danger-soft hover:text-danger"
              aria-label="Remove resume"
            >
              <X size={13} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-dashed border-line bg-canvas/50 px-3 py-4 text-sm font-medium text-muted transition hover:border-primary hover:text-primary"
          >
            <Paperclip size={15} /> Attach resume (PDF, DOC, DOCX · max {MAX_RESUME_MB}MB)
          </button>
        )}
        {fileError ? <p className="field-error">{fileError}</p> : null}
      </div>

      <div>
        <label className="label" htmlFor="portfolio_url">
          Portfolio / LinkedIn <span className="font-normal text-muted">(optional)</span>
        </label>
        <input id="portfolio_url" className="input" placeholder="https://..." {...register("portfolio_url")} />
        {errors.portfolio_url ? <p className="field-error">{errors.portfolio_url.message}</p> : null}
      </div>

      <div>
        <label className="label" htmlFor="cover_letter">
          Cover letter <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="cover_letter"
          className="textarea"
          rows={5}
          placeholder="Tell us why you are a good fit for this role..."
          {...register("cover_letter")}
        />
        {errors.cover_letter ? <p className="field-error">{errors.cover_letter.message}</p> : null}
      </div>

      <button type="submit" className="btn btn-primary w-full" disabled={mutation.isPending}>
        {mutation.isPending ? <Loader2 size={17} className="animate-spin" /> : <Send size={16} />}
        {mutation.isPending ? "Submitting..." : "Submit Application"}
      </button>
      <p className="text-center text-[0.7rem] leading-relaxed text-muted">
        By applying you agree that the institute may store and review your details for recruitment purposes. Your
        information is not shared with third parties.
      </p>
    </form>
  );
}
