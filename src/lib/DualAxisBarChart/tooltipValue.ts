/**
 * The text shown for one series in the default hover tooltip. A consumer's
 * `tooltipValueFormatter` is asked first, per series; with none, or when it returns
 * something that is not a string, the axis's own formatter answers, as it always did.
 */
export const formatTooltipValue = (
  seriesName: string,
  value: number,
  axisFormat: (value: number) => string,
  override?: (seriesName: string, value: number, seriesIndex: number) => string,
  seriesIndex = 0
): string => {
  if (typeof override === 'function') {
    const custom = override(seriesName, value, seriesIndex);
    if (typeof custom === 'string') {
      return custom;
    }
  }
  return axisFormat(value);
};
