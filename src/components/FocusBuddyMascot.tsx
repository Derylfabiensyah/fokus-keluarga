export function FocusBuddyMascot({
  size = 56,
  darkBg = true,
}: {
  size?: number;
  darkBg?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="64" cy="64" r="56" fill={darkBg ? '#1E293B' : '#E0F2FE'} />
      <circle cx="24" cy="30" r="5" fill="#FACC15" />
      <circle cx="106" cy="26" r="4" fill="#38BDF8" />
      <circle cx="106" cy="94" r="5" fill="#34D399" fillOpacity="0.8" />
      <rect x="34" y="38" width="60" height="52" rx="22" fill="#38BDF8" />
      <rect x="42" y="48" width="44" height="24" rx="12" fill="#0F172A" />
      <circle cx="54" cy="60" r="4.5" fill="#FACC15" />
      <circle cx="74" cy="60" r="4.5" fill="#FACC15" />
      <path
        d="M58 66C60 69 68 69 70 66"
        stroke="#38BDF8"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M64 38V26"
        stroke="#34D399"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M64 26C64 19 72 16 77 19C77 25 71 28 64 26Z" fill="#34D399" />
      <path d="M64 26C64 20 56 17 51 20C51 26 57 29 64 26Z" fill="#10B981" />
      <rect x="44" y="84" width="40" height="20" rx="5" fill="#F59E0B" />
      <path d="M64 84V104" stroke="#FEF3C7" strokeWidth="2" />
    </svg>
  );
}
