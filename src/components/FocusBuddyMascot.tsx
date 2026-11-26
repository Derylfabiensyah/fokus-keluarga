import Image from 'next/image';

export function FocusBuddyMascot({
  size = 56,
  darkBg = true,
}: {
  size?: number;
  darkBg?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`rounded-full overflow-hidden shrink-0 ${
        darkBg
          ? 'border-2 border-[#658ABB] bg-[#2E3B3C]'
          : 'border-2 border-[#9BB4D0] bg-white'
      }`}
    >
      <Image
        src="/mascot-kancil.jpg"
        alt="Maskot Focus Buddy Kancil dan Semut"
        width={size}
        height={size}
        unoptimized
        className="w-full h-full object-cover"
      />
    </div>
  );
}
