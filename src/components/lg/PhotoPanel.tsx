type PhotoPanelProps = {
  src: string;
  alt: string;
  caption: string;
  className?: string;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
};

export function PhotoPanel({
  src,
  alt,
  caption,
  className = "",
  loading = "lazy",
  fetchPriority = "auto",
}: PhotoPanelProps) {
  return (
    <figure className={`lg-photo-panel ${className}`}>
      <img src={src} alt={alt} loading={loading} fetchPriority={fetchPriority} decoding="async" />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
