export default function Skeleton({
  className = '',
  shape = 'rect', // rect, circle
  width,
  height,
  style = {},
}) {
  const shapeClasses = shape === 'circle' ? 'rounded-full' : 'rounded-md';
  
  return (
    <div
      className={`skeleton ${shapeClasses} ${className}`}
      style={{
        width,
        height,
        ...style,
      }}
    />
  );
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          height="1rem"
          width={i === lines - 1 ? '70%' : '100%'}
        />
      ))}
    </div>
  );
}
