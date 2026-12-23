export const clsx = (...classes: (string | false | null | undefined)[]): string => {
  return classes.filter(Boolean).join(' ');
};
