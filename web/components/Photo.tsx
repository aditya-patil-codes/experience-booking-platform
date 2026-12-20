import Image, { type ImageProps, type StaticImageData } from "next/image";

// Our own stock photo (an imported file), an uploaded photo (a URL), or a file the host just picked.
export type PhotoSource = StaticImageData | string;

type Props = Omit<ImageProps, "src" | "placeholder" | "fill"> & { src: PhotoSource };

// One place that knows the difference between the three, so pages do not have to.
export function Photo({ src, alt, ...rest }: Props) {
  const uploaded = typeof src === "string";
  return (
    <Image
      src={src}
      alt={alt}
      fill
      placeholder={uploaded ? "empty" : "blur"} // the blurred preview only exists for imported files
      unoptimized={uploaded && src.startsWith("blob:")} // still on the host's computer
      {...rest}
    />
  );
}
