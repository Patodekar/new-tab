const landscapes = [
  ['alpine-night', 'Alpine night', 22],
  ['desert-sunset', 'Desert sunset', 21],
  ['basalt-coast', 'Basalt coast', 17],
  ['aurora-peaks', 'Aurora peaks', 17],
  ['misty-pines', 'Misty pines', 13, 85],
  ['moonlit-lake', 'Moonlit lake', 22],
  ['earth-rise', 'Earthrise', 24],
  ['lunar-crater', 'Lunar crater', 18.5, 90],
  ['saturn-horizon', 'Saturn horizon', 24],
  ['martian-valley', 'Martian valley', 23],
  ['eiffel-tower', 'Eiffel Tower', 20],
  ['great-wall', 'Great Wall of China', 22],
  ['burj-khalifa', 'Burj Khalifa', 19],
  ['statue-of-liberty', 'Statue of Liberty', 21],
  ['statue-of-unity', 'Statue of Unity', 21],
];

export const horizonWallpapers = Object.fromEntries(landscapes.map(([id, name, clockTop, clockFade = 20]) => [
  `horizon-${id}`,
  {
    name,
    bg: `images/${id}.jpg`,
    mask: `images/${id}-mask.png`,
    thumb: `images/${id}-preview.jpg`,
    clockTop,
    clockFade,
  },
]));
