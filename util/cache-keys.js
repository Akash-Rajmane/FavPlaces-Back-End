const cacheKeys = {
  followRequests: (userId) => `follow:requests:v1:${userId}`,
  followNetwork: (userId) => `follow:network:v1:${userId}`,
  publicUsers: () => "users:public:v1",
  placeById: (placeId) => `place:v1:${placeId}`,
  placesByUser: (userId) => `places:user:v1:${userId}`,
  geocodeAddress: (address) =>
    `geocode:v1:${address.trim().toLowerCase().replace(/\s+/g, " ")}`,
};

export default cacheKeys;
