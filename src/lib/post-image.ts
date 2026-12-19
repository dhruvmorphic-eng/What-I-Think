// First raster image in a post (its lead picture), as a site path, or undefined.
export const leadImage = (body = '') => body.match(/\/images\/[\w.-]+\.(?:webp|png|jpe?g)/)?.[0];
