// The time where I live. Tunisia is one hour ahead of UTC all year round, so it takes no time zone
// data, which a slow phone needs a tenth of a second to load. (index.html has the same rule.)
export const tunisTime = () => new Date(Date.now() + 3_600_000).toISOString().slice(11, 16);
export const isTunisEvening = () => {
  const hour = Number(tunisTime().slice(0, 2));
  return hour >= 19 || hour < 6;
};
