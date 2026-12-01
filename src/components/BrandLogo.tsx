export default function BrandLogo({ size = 'md', showText = true }: { size?: 'sm' | 'md' | 'lg'; showText?: boolean }) {
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  // w-10 h-10 di sidebar/mobile drawer, w-14 h-14 di halaman login, w-8 h-8 jika sm
  const containerSize = isSm ? 'w-8 h-8' : isLg ? 'w-14 h-14' : 'w-10 h-10';

  return (
    <div className="flex items-center gap-3 select-none">
      {/* Squircle Logo Container dengan Cropping Bersih */}
      <div
        className={`${containerSize} rounded-xl overflow-hidden shadow-sm shrink-0 bg-white flex items-center justify-center`}
      >
        <img
          src="/logo.jpeg"
          alt="Digital Balance Logo"
          className="w-full h-full object-cover scale-[1.18]"
        />
      </div>

      {showText && (
        <div className="flex flex-col text-left">
          <span className={`font-bold tracking-tight text-slate-900 leading-tight ${isSm ? 'text-xs' : isLg ? 'text-xl' : 'text-sm'}`}>
            Digital Balance
          </span>
          <span className={`font-semibold text-slate-400 tracking-wider uppercase ${isLg ? 'text-[11px]' : 'text-[10px]'}`}>
            HEALTH & WELLBEING
          </span>
        </div>
      )}
    </div>
  );
}
