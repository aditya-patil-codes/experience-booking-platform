import Image, { type ImageLoader, type ImageProps, type StaticImageData } from "next/image";

// Our own stock photo (an imported file), an uploaded photo (a URL), or a file the host just picked.
export type PhotoSource = StaticImageData | string;

type Props = Omit<ImageProps, "src" | "placeholder" | "fill"> & { src: PhotoSource };

// Uploaded photos come from our own API, which makes the smaller sizes itself. Next.js only has
// to ask for the right width, so it never fetches the photo a second time.
const apiLoader: ImageLoader = ({ src, width }) => `${src}?w=${width}`;

// One place that knows the difference between the three, so pages do not have to.
export function Photo({ src, alt, ...rest }: Props) {
  const uploaded = typeof src === "string";
  const local = uploaded && src.startsWith("blob:"); // still on the host's computer
  return (
    <Image
      src={src}
      alt={alt}
      fill
      placeholder={uploaded ? "empty" : "blur"} // the blurred preview only exists for imported files
      unoptimized={local}
      loader={uploaded && !local ? apiLoader : undefined}
      {...rest}
    />
  );
}
