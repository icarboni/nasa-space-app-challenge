const formatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

export const formatNumber = (value: number) => formatter.format(value);

export const formatPeriod = (hours: number) =>
  hours < 48 ? `${formatNumber(hours)} hours` : `${formatNumber(hours / 24)} days`;
