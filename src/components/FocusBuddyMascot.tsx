import Image from 'next/image';

/**
 * 2D transparent mascot avatar for Timer & Live Monitor cards (ideal 44px-52px).
 * Uses extra top padding so the ant antennae stay cleanly inside the circular badge.
 */
export function FocusBuddyMascot({
  size = 48,
  darkBg = true,
}: {
  size?: number;
  darkBg?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`rounded-full shrink-0 flex items-center justify-center p-1.5 pt-2 ${
        darkBg
          ? 'bg-slate-800 border border-blue-400/35'
          : 'bg-blue-500/15 border border-slate-200'
      }`}
    >
      <Image
        src="/images/maskot-2d-kancil-semut-transparan.png"
        alt="Maskot 2D Kancil dan Semut"
        width={830}
        height={681}
        className="w-full h-full object-contain select-none"
      />
    </div>
  );
}

/**
 * Frameless 2D transparent brand mark for Navbars & Footers (ideal 32px-36px).
 */
export function BrandMascot2D({
  size = 34,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src="/images/maskot-2d-kancil-semut-transparan.png"
      alt="Logo Kancil dan Semut FokusKeluarga"
      width={size}
      height={Math.round(size * (681 / 830))}
      className={`h-auto shrink-0 object-contain select-none ${className}`}
    />
  );
}

/**
 * 3D transparent mascot illustration for Hero, Login showcase, and Empty States.
 */
export function Mascot3DStage({
  size = 260,
  priority = false,
  darkSurface = true,
  withGlow = false,
  className = '',
}: {
  size?: number;
  priority?: boolean;
  darkSurface?: boolean;
  withGlow?: boolean;
  className?: string;
}) {
  const image = (
    <Image
      src="/images/maskot-3d-kancil-semut-transparan.png"
      alt="Ilustrasi 3D Kancil dan Semut FokusKeluarga"
      width={size}
      height={Math.round(size * (887 / 824))}
      priority={priority}
      className={`h-auto object-contain select-none [mask-image:linear-gradient(to_bottom,black_80%,transparent_100%)] ${
        darkSurface
          ? 'drop-shadow-[0_12px_24px_rgba(0,0,0,0.28)]'
          : 'drop-shadow-[0_8px_16px_rgba(15,23,42,0.10)]'
      } ${className}`}
    />
  );

  if (!withGlow) {
    return image;
  }

  return (
    <div
      className="relative flex items-center justify-center py-3 px-4"
      style={{
        background:
          'radial-gradient(circle at 50% 52%, rgba(37, 99, 235, 0.34) 0%, rgba(245, 158, 11, 0.12) 45%, rgba(22, 34, 43, 0) 72%)',
      }}
    >
      {image}
    </div>
  );
}
