const cacheKeys = {
  followRequests: (userId) => `follow:requests:v1:${userId}`,
  followNetwork: (userId) => `follow:network:v4:${userId}`,
  publicUsers: (page = 1, limit = 50) => `users:public:v4:p${page}:l${limit}`,
  publicUsersPrefix: () => "users:public:v4:",
  placeById: (placeId) => `place:v2:${placeId}`,
  placesByUser: (userId, page = 1, limit = 50) =>
    `places:user:v2:${userId}:p${page}:l${limit}`,
  placesByUserPrefix: (userId) => `places:user:v2:${userId}:`,
  geocodeAddress: (address) =>
    `geocode:v1:${address.trim().toLowerCase().replace(/\s+/g, " ")}`,
};

export default cacheKeys;
