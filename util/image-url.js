const CLOUDINARY_UPLOAD_MARKER = "/image/upload/";

export const AVATAR_TRANSFORM = "w_200,h_200,c_fill,g_north,f_auto,q_auto";
export const USER_CARD_TRANSFORM = "w_400,h_400,c_limit,f_auto,q_auto";
export const PLACE_CARD_TRANSFORM = "w_600,c_limit,f_auto,q_auto";
export const PLACE_DETAIL_TRANSFORM = "w_1200,c_limit,f_auto,q_auto";

/**
 * Inserts a Cloudinary delivery transformation when the URL is an unmodified Cloudinary upload URL.
 */
export const optimizeCloudinaryUrl = (url, transform = PLACE_CARD_TRANSFORM) => {
  if (!url || typeof url !== "string" || !transform) {
    return url;
  }

  if (!/^https?:\/\/res\.cloudinary\.com\//i.test(url)) {
    return url;
  }

  const markerIndex = url.indexOf(CLOUDINARY_UPLOAD_MARKER);
  if (markerIndex === -1) {
    return url;
  }

  const prefix = url.slice(0, markerIndex + CLOUDINARY_UPLOAD_MARKER.length);
  const suffix = url.slice(markerIndex + CLOUDINARY_UPLOAD_MARKER.length);

  // Skip if a delivery transformation segment already precedes the version or public ID
  if (!/^v\d+\//i.test(suffix) && suffix.includes("/")) {
    return url;
  }

  return `${prefix}${transform}/${suffix}`;
};
