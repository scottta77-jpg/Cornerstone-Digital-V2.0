"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import RollText from "@/components/RollText";

const COUNTRIES = [
  "Afghanistan","Albania","Algeria","Andorra","Angola","Antigua and Barbuda","Argentina","Armenia","Australia","Austria","Azerbaijan","Bahamas","Bahrain","Bangladesh","Barbados","Belarus","Belgium","Belize","Benin","Bhutan","Bolivia","Bosnia and Herzegovina","Botswana","Brazil","Brunei","Bulgaria","Burkina Faso","Burundi","Cambodia","Cameroon","Canada","Cape Verde","Central African Republic","Chad","Chile","China","Colombia","Comoros","Congo","Costa Rica","Croatia","Cuba","Cyprus","Czechia","Democratic Republic of the Congo","Denmark","Djibouti","Dominica","Dominican Republic","Ecuador","Egypt","El Salvador","Equatorial Guinea","Eritrea","Estonia","Eswatini","Ethiopia","Fiji","Finland","France","Gabon","Gambia","Georgia","Germany","Ghana","Greece","Grenada","Guatemala","Guinea","Guinea-Bissau","Guyana","Haiti","Honduras","Hong Kong","Hungary","Iceland","India","Indonesia","Iran","Iraq","Ireland","Israel","Italy","Ivory Coast","Jamaica","Japan","Jordan","Kazakhstan","Kenya","Kiribati","Kosovo","Kuwait","Kyrgyzstan","Laos","Latvia","Lebanon","Lesotho","Liberia","Libya","Liechtenstein","Lithuania","Luxembourg","Macau","Madagascar","Malawi","Malaysia","Maldives","Mali","Malta","Marshall Islands","Mauritania","Mauritius","Mexico","Micronesia","Moldova","Monaco","Mongolia","Montenegro","Morocco","Mozambique","Myanmar","Namibia","Nauru","Nepal","Netherlands","New Zealand","Nicaragua","Niger","Nigeria","North Korea","North Macedonia","Norway","Oman","Pakistan","Palau","Palestine","Panama","Papua New Guinea","Paraguay","Peru","Philippines","Poland","Portugal","Puerto Rico","Qatar","Romania","Russia","Rwanda","Saint Kitts and Nevis","Saint Lucia","Saint Vincent and the Grenadines","Samoa","San Marino","Sao Tome and Principe","Saudi Arabia","Senegal","Serbia","Seychelles","Sierra Leone","Singapore","Slovakia","Slovenia","Solomon Islands","Somalia","South Africa","South Korea","South Sudan","Spain","Sri Lanka","Sudan","Suriname","Sweden","Switzerland","Syria","Taiwan","Tajikistan","Tanzania","Thailand","Timor-Leste","Togo","Tonga","Trinidad and Tobago","Tunisia","Turkey","Turkmenistan","Tuvalu","Uganda","Ukraine","United Arab Emirates","United Kingdom","United States","Uruguay","Uzbekistan","Vanuatu","Vatican City","Venezuela","Vietnam","Yemen","Zambia","Zimbabwe",
];

const TZ_COUNTRY: Record<string, string> = {
  "America/New_York": "United States",
  "America/Chicago": "United States",
  "America/Denver": "United States",
  "America/Los_Angeles": "United States",
  "America/Phoenix": "United States",
  "America/Anchorage": "United States",
  "Pacific/Honolulu": "United States",
  "America/Toronto": "Canada",
  "America/Vancouver": "Canada",
  "Europe/London": "United Kingdom",
  "Europe/Berlin": "Germany",
  "Europe/Paris": "France",
  "Europe/Amsterdam": "Netherlands",
  "Europe/Dublin": "Ireland",
  "Europe/Zurich": "Switzerland",
  "Europe/Stockholm": "Sweden",
  "Europe/Madrid": "Spain",
  "Europe/Rome": "Italy",
  "Asia/Kolkata": "India",
  "Asia/Calcutta": "India",
  "Asia/Dubai": "United Arab Emirates",
  "Asia/Singapore": "Singapore",
  "Asia/Tokyo": "Japan",
  "Australia/Sydney": "Australia",
  "Australia/Melbourne": "Australia",
  "Pacific/Auckland": "New Zealand",
};

const SELECT_CLS =
  "h-10 w-full rounded-[10px] border px-3 text-[14px] transition-colors border-[var(--vv-field-border)] bg-[var(--vv-field-bg)] text-fg-strong focus:border-fg/60 focus:outline-none";
const INPUT_CLS =
  "h-10 w-full rounded-[10px] border border-[var(--vv-field-border)] bg-[var(--vv-field-bg)] px-3 text-[14px] text-fg-strong transition-colors placeholder:text-fg-subtle focus:border-fg/60 focus:outline-none";

function CountryCombobox({
  name = "country",
  placeholder = "Your Country",
  value,
  onPick,
}: {
  name?: string;
  placeholder?: string;
  value: string;
  onPick: (val: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const listId = useId();

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? COUNTRIES.filter((c) =>
          c
            .toLowerCase()
            .split(/[\s-]+/)
            .some((part) => part.startsWith(q))
        )
      : COUNTRIES;
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: Event) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      (listRef.current?.children[highlight] as HTMLElement | undefined)?.scrollIntoView({
        block: "nearest",
      });
    }
  }, [highlight, open]);

  const pick = (c: string) => {
    setQuery("");
    setOpen(false);
    onPick(c);
  };

  return (
    <div ref={wrapRef} className="relative">
      <input type="hidden" name={name} value={value} />
      <input
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        className={`${SELECT_CLS} pr-9 placeholder:text-fg-subtle focus:border-fg/60 focus:outline-none`}
        value={open ? query : value}
        placeholder={(open && value) || placeholder}
        onChange={(e) => {
          setQuery(e.target.value);
          setHighlight(0);
          setOpen(true);
        }}
        onFocus={() => {
          setQuery("");
          setHighlight(0);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!open) return setOpen(true);
            const step = e.key === "ArrowDown" ? 1 : -1;
            setHighlight((i) => (i + step + matches.length) % Math.max(matches.length, 1));
          } else if (e.key === "Enter" && open) {
            e.preventDefault();
            if (matches[highlight]) pick(matches[highlight]);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
      />
      <svg
        aria-hidden={true}
        viewBox="0 0 24 24"
        className={`pointer-events-none absolute top-5 right-[14px] size-4 -translate-y-1/2 text-fg-muted transition-transform ${
          open ? "rotate-180" : ""
        }`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>

      {open ? (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="absolute top-[44px] right-0 left-0 z-20 max-h-[220px] overflow-y-auto rounded-[10px] border border-fg/20 bg-bg py-1 shadow-[var(--vv-pop-shadow)]"
        >
          {matches.length ? (
            matches.map((c, idx) => (
              <li
                key={c}
                role="option"
                aria-selected={c === value}
                onPointerDown={(e) => {
                  e.preventDefault();
                  pick(c);
                }}
                onPointerEnter={() => setHighlight(idx)}
                className={`cursor-pointer px-3 py-2 text-[14px] ${
                  idx === highlight ? "bg-fg/10 text-fg" : "text-fg-strong"
                }`}
              >
                {c}
              </li>
            ))
          ) : (
            <li className="px-3 py-2 text-[14px] text-fg-subtle">No match</li>
          )}
        </ul>
      ) : null}
    </div>
  );
}

const PROJECT_TYPES = [
  "Website Design",
  "Website Redesign",
  "eCommerce",
  "Framer Development",
  "Wix Studio Development",
  "Other",
];
const PAGE_COUNTS = ["1 – 3", "4 – 6", "7 – 10", "10+", "Not sure yet"];
const USD_BUDGETS = ["$350 – $800", "$800 – $1,500", "$1,500 – $3,000", "Above $3,000"];
const INR_BUDGETS = [
  "₹40,000 – ₹75,000",
  "₹75,000 – ₹1,25,000",
  "₹1,25,000 – ₹2,00,000",
  "Above ₹2,00,000",
];
const METHODS = ["Email", "WhatsApp"];

const noopSubscribe = () => () => {};
function detectCountry() {
  try {
    return TZ_COUNTRY[Intl.DateTimeFormat().resolvedOptions().timeZone] ?? "";
  } catch {
    return "";
  }
}

function SelectField({
  name,
  placeholder,
  options,
}: {
  name: string;
  placeholder: string;
  options: string[];
}) {
  return (
    <span className="relative block">
      <select name={name} defaultValue="" className={`${SELECT_CLS} appearance-none pr-9`}>
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((opt) => (
          <option key={opt}>{opt}</option>
        ))}
      </select>
      <svg
        aria-hidden={true}
        viewBox="0 0 24 24"
        className="pointer-events-none absolute top-1/2 right-[14px] size-4 -translate-y-1/2 text-fg-muted"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </span>
  );
}

function ReqMark() {
  return (
    <>
      <span aria-hidden={true} className="text-blue-500">
        {" "}
        *
      </span>
      <span className="sr-only"> (required)</span>
    </>
  );
}

function ErrorMsg({ id, message }: { id?: string; message?: string }) {
  return message ? (
    <span id={id} role="alert" className="text-[13px] leading-[1.4] text-[#ff6a4d]">
      {message}
    </span>
  ) : null;
}

function FieldWrap({
  label,
  required,
  error,
  name,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  name?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[14px] leading-[1.4] text-fg-muted">
        {label}
        {required ? <ReqMark /> : null}
      </span>
      {children}
      <ErrorMsg id={name ? `${name}-error` : undefined} message={error} />
    </label>
  );
}

export default function ContactForm() {
  const [budget, setBudget] = useState("");
  const [pickedCountry, setPickedCountry] = useState("");
  const [method, setMethod] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const router = useRouter();

  const detected = useSyncExternalStore(noopSubscribe, detectCountry, () => "");
  const country = pickedCountry || detected;
  const budgets = country === "India" ? INR_BUDGETS : USD_BUDGETS;

  const clearErr = (key: string) =>
    setErrors((prev) => (prev[key] ? { ...prev, [key]: "" } : prev));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    const get = (k: string) => String(fd.get(k) ?? "").trim();

    const nextErrs: Record<string, string> = {};
    if (!get("name")) nextErrs.name = "Please add your name.";
    const email = get("email");
    if (!email) nextErrs.email = "Please add your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      nextErrs.email = "That email address does not look right.";
    }
    if (!get("country")) nextErrs.country = "Please choose your country.";
    if (!get("budget")) nextErrs.budget = "Please choose a budget range.";
    const resp = get("preferred_response_method");
    if (!resp) nextErrs.preferred_response_method = "Please choose how we should reply.";
    if (resp === "WhatsApp" && !get("phone")) {
      nextErrs.phone = "Add a phone number so we can reach you on WhatsApp.";
    }

    if (Object.keys(nextErrs).length) {
      setErrors(nextErrs);
      setServerError(null);
      const firstKey = Object.keys(nextErrs)[0];
      const el =
        form.querySelector<HTMLElement>(`[name="${firstKey}"]:not([type="hidden"])`) ??
        form
          .querySelector<HTMLElement>(`[name="${firstKey}"]`)
          ?.closest("label")
          ?.querySelector<HTMLElement>(
            'input:not([type="hidden"]), select, textarea, [role="combobox"]'
          ) ??
        null;
      el?.focus();
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }

    setErrors({});
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await fetch("/api/contact", { method: "POST", body: fd });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setSubmitting(false);
        setServerError(data?.error ?? "Your message did not send. Please try again.");
        return;
      }
      router.push("/contact/thank-you");
    } catch {
      setSubmitting(false);
      setServerError(
        "Your message did not send — check your connection, or email contact@visuvate.com."
      );
    }
  }

  return (
    <form className="flex w-full flex-col gap-6 lg:w-[450px]" onSubmit={onSubmit}>
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 opacity-0"
      />

      <div className="grid grid-cols-2 gap-x-3 gap-y-[21px]">
        <FieldWrap label="Name" required name="name" error={errors.name}>
          <input
            name="name"
            autoComplete="name"
            placeholder="Name"
            className={INPUT_CLS}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
            onChange={() => clearErr("name")}
          />
        </FieldWrap>

        <FieldWrap label="Email" required name="email" error={errors.email}>
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Email"
            className={INPUT_CLS}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            onChange={() => clearErr("email")}
          />
        </FieldWrap>

        <FieldWrap label="Country" required name="country" error={errors.country}>
          <CountryCombobox
            value={country}
            onPick={(c) => {
              setPickedCountry(c);
              clearErr("country");
              const list = c === "India" ? INR_BUDGETS : USD_BUDGETS;
              if (budget && !list.includes(budget)) setBudget("");
            }}
          />
        </FieldWrap>

        <FieldWrap
          label="Phone"
          required={method === "WhatsApp"}
          name="phone"
          error={errors.phone}
        >
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="Phone number"
            className={INPUT_CLS}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            onChange={() => clearErr("phone")}
          />
        </FieldWrap>

        <FieldWrap label="Project Type">
          <SelectField
            name="projectType"
            placeholder="Select...."
            options={PROJECT_TYPES}
          />
        </FieldWrap>

        <FieldWrap label="Number of pages">
          <SelectField
            name="pages"
            placeholder="Select...."
            options={PAGE_COUNTS}
          />
        </FieldWrap>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[14px] leading-[1.4] text-fg-muted">
          Budget range
          <ReqMark />
        </legend>
        <div className="grid grid-cols-2 gap-x-3 gap-y-3">
          {budgets.map((b) => (
            <label
              key={b}
              className={`grid h-10 cursor-pointer place-items-center rounded-[10px] border text-[14px] transition-colors ${
                budget === b
                  ? "border-blue-500 bg-blue-500/10 text-fg"
                  : "border-[var(--vv-field-border)] bg-[var(--vv-field-bg)] text-fg-strong"
              }`}
            >
              <input
                type="radio"
                name="budget"
                value={b}
                checked={budget === b}
                onChange={() => {
                  setBudget(b);
                  clearErr("budget");
                }}
                className="sr-only"
              />
              {b}
            </label>
          ))}
        </div>
        <ErrorMsg id="budget-error" message={errors.budget} />
      </fieldset>

      <FieldWrap label="What do you need help with?">
        <textarea
          name="message"
          rows={3}
          placeholder="Tell us what you’re looking to create and what matters most…"
          className="w-full resize-y rounded-[10px] border border-[var(--vv-field-border)] bg-[var(--vv-field-bg)] px-3 py-2.5 text-[14px] leading-[1.6] text-fg-strong transition-colors placeholder:text-fg-subtle focus:border-fg/60 focus:outline-none"
        />
      </FieldWrap>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-[14px] leading-[1.4] text-fg-muted">
          Preferred Response Method
          <ReqMark />
        </legend>
        <div className="flex gap-[155px]">
          {METHODS.map((m) => (
            <label
              key={m}
              className="flex cursor-pointer items-center gap-2 text-[14px] text-fg-strong"
            >
              <input
                type="radio"
                name="preferred_response_method"
                value={m}
                checked={method === m}
                onChange={() => {
                  setMethod(m);
                  clearErr("preferred_response_method");
                  if (m !== "WhatsApp") clearErr("phone");
                }}
                className="sr-only"
              />
              <span
                aria-hidden={true}
                className={`grid size-4 place-items-center rounded-full border transition-colors ${
                  method === m ? "border-blue-500" : "border-fg/35"
                }`}
              >
                {method === m ? (
                  <span className="size-2 rounded-full bg-blue-500" />
                ) : null}
              </span>
              {m}
            </label>
          ))}
        </div>
        <ErrorMsg
          id="preferred_response_method-error"
          message={errors.preferred_response_method}
        />
      </fieldset>

      {serverError ? (
        <p role="alert" className="text-[14px] leading-[1.5] text-[#ff6a4d]">
          {serverError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="h-[39px] w-[142px] rounded-full bg-fg text-[14px] font-medium text-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <RollText text={submitting ? "Sending…" : "Submit"} />
      </button>
    </form>
  );
}

