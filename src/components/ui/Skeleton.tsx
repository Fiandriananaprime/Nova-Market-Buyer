export const Skeleton = ({ cards = 4 }: { cards?: number }) => (
  <div className="grid grid-cols-4 gap-[22px] max-[800px]:grid-cols-2">
    {Array.from({ length: cards }, (_, i) => (
      <div className="min-w-0 bg-white pb-[3px]" key={i}>
        <div className="aspect-[0.94] animate-[shimmer_1.5s_infinite] bg-[linear-gradient(90deg,var(--color-parchment-50)_20%,var(--color-parchment-100)_50%,var(--color-parchment-50)_80%)] bg-[length:220%_100%]" />
        <div className="mx-3 my-4 h-[13px] animate-[shimmer_1.5s_infinite] bg-[linear-gradient(90deg,var(--color-parchment-50)_20%,var(--color-parchment-100)_50%,var(--color-parchment-50)_80%)] bg-[length:220%_100%]" />
        <div className="mx-3 my-4 h-[13px] w-[65%] animate-[shimmer_1.5s_infinite] bg-[linear-gradient(90deg,var(--color-parchment-50)_20%,var(--color-parchment-100)_50%,var(--color-parchment-50)_80%)] bg-[length:220%_100%]" />
        <div className="mx-3 my-4 h-[13px] w-[40%] animate-[shimmer_1.5s_infinite] bg-[linear-gradient(90deg,var(--color-parchment-50)_20%,var(--color-parchment-100)_50%,var(--color-parchment-50)_80%)] bg-[length:220%_100%]" />
      </div>
    ))}
  </div>
);
